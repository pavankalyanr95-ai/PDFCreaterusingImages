import {spawn} from 'node:child_process';
import {mkdtemp, mkdir, readFile, writeFile, readdir, rm, lstat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createInterface} from 'node:readline';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {pool, transaction, audit} from './db.mjs';
import {conversions, insertFile, lockAccount, MAX_FILE_BYTES} from './processing.mjs';

const converter = fileURLToPath(new URL('./converter.py', import.meta.url));
const root = path.resolve(process.env.WORKER_TEMP_DIR || path.join(tmpdir(), 'kai-studio-jobs'));
function positiveNumber(value, fallback, name) {
  const number = Number(value || fallback);
  if (!Number.isFinite(number) || number <= 0) throw new Error(`Invalid ${name}.`);
  return number;
}
const timeout = positiveNumber(process.env.JOB_TIMEOUT_SECONDS, 300, 'JOB_TIMEOUT_SECONDS') * 1000;
const retention = positiveNumber(process.env.TEMP_TTL_HOURS, 24, 'TEMP_TTL_HOURS') * 3600000;

async function expireLeases() {
  // Lease loss releases crashed work. A unique token fences the previous process out of all writes.
  await pool.query(`UPDATE conversion_jobs SET
    status=CASE WHEN attempts<3 THEN 'queued' ELSE 'failed' END,
    error=CASE WHEN attempts<3 THEN NULL ELSE 'The worker was interrupted repeatedly.' END,
    progress=0,lease_token=NULL,updated_at=now()
    WHERE status='running' AND updated_at<now()-interval '60 seconds'`);
}

export async function claim() {
  const {rows} = await pool.query(`UPDATE conversion_jobs SET status='running', lease_token=gen_random_uuid(),
    attempts=attempts+1, progress=1, updated_at=now()
    WHERE id=(SELECT id FROM conversion_jobs WHERE status='queued' ORDER BY created_at,id
      LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *`);
  return rows[0];
}

export async function cleanScratch() {
  await mkdir(root, {recursive:true,mode:0o700});
  const minimumAge = Math.max(retention, timeout + 60000);
  const entries = await readdir(root, {withFileTypes:true});
  for (const entry of entries) {
    if (!entry.isDirectory() || !/^attempt-[a-zA-Z0-9]{6}$/.test(entry.name)) continue;
    const dir = path.join(root,entry.name);
    const attributes = await lstat(dir).catch(e => { if (e.code !== 'ENOENT') throw e; });
    if (attributes && Date.now() - attributes.mtimeMs > minimumAge) {
      await rm(dir, {recursive:true,force:true});
    }
  }
}

export function runConverter(kind, mime, dir, onProgress, signal) {
  signal.throwIfAborted();
  const child = spawn('python3', [converter,kind,mime,path.join(dir,'input'),path.join(dir,'output')], {
    cwd:dir, detached:true,
    env:{PATH:process.env.PATH, HOME:dir, TMPDIR:dir, OMP_THREAD_LIMIT:'1', OPENBLAS_NUM_THREADS:'1', PYTHONDONTWRITEBYTECODE:'1'},
    stdio:['ignore','pipe','pipe']
  });
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr = (stderr + chunk).slice(-2048); });
  createInterface({input:child.stdout}).on('line', line => {
    if (/^\d{1,2}$/.test(line)) onProgress(Number(line));
  });
  const stop = () => {
    if (!child.pid) return;
    try { process.kill(-child.pid, 'SIGKILL'); } catch (e) { if (e.code !== 'ESRCH') throw e; }
  };
  signal.addEventListener('abort', stop, {once:true});
  return new Promise((resolve, reject) => {
    child.on('error', () => reject(new Error('The Python conversion engine is unavailable.')));
    child.once('close', code => {
      signal.removeEventListener('abort', stop);
      if (signal.aborted) reject(signal.reason);
      else if (code === 0) resolve();
      else {
        // Never expose document parser stderr, paths or tracebacks.
        const allowed = [
          'No readable text was found.', 'Image exceeds the 25 megapixel limit.',
          'PDF must contain between 1 and 100 pages.', 'A required conversion tool is unavailable.',
          'Conversion failed. Check the file format, size and encryption.', 'Output exceeds the 16 MiB limit.'
        ];
        reject(new Error(allowed.includes(stderr.trim()) ? stderr.trim() : 'Conversion failed. Check the file and conversion settings.'));
      }
    });
  });
}

async function finish(job, bytes) {
  const format = conversions[job.kind];
  const base = [...job.input_name.replace(/\.[^.]+$/, '')].slice(0, 170).join('') || 'document';
  await transaction(async client => {
    await lockAccount(client,job.user_id);
    const match = await client.query("SELECT id FROM conversion_jobs WHERE id=$1 AND lease_token=$2 AND status='running' FOR UPDATE", [job.id,job.lease_token]);
    if (!match.rowCount) return;
    const output = await insertFile(client,job.user_id,`${base}.${format.extension}`,format.type,bytes);
    await client.query(`UPDATE conversion_jobs SET status='completed',progress=100,output_file_id=$2,lease_token=NULL,updated_at=now()
      WHERE id=$1`, [job.id,output.id]);
    await client.query(`INSERT INTO usage_statistics(user_id,jobs_completed,bytes_generated) VALUES($1,1,$2)
      ON CONFLICT(user_id) DO UPDATE SET jobs_completed=usage_statistics.jobs_completed+1,
      bytes_generated=usage_statistics.bytes_generated+excluded.bytes_generated`, [job.user_id,bytes.length]);
    await audit(client,job.user_id,'job.complete');
  });
}

export async function processJob(job, shutdownSignal = new AbortController().signal) {
  const deadline = AbortSignal.timeout(timeout);
  const lease = new AbortController();
  const signal = AbortSignal.any([deadline,lease.signal,shutdownSignal]);
  let progress = 1;
  let failure = 'Conversion could not complete. Retry the job.';
  let dir;
  let heartbeat;
  let tick;
  try {
    heartbeat = setInterval(() => {
      if (tick) return;
      tick = pool.query(`UPDATE conversion_jobs SET updated_at=now(),progress=GREATEST(progress,$3)
        WHERE id=$1 AND lease_token=$2 AND status='running'`, [job.id,job.lease_token,progress])
        .then(result => { if (!result.rowCount) lease.abort(); })
        .catch(() => lease.abort())
        .finally(() => { tick = undefined; });
    }, 800);
    const {rows} = await pool.query('SELECT mime_type,content FROM user_files WHERE id=$1 AND user_id=$2', [job.input_file_id,job.user_id]);
    if (!rows.length) throw new Error('Input file unavailable.');
    await mkdir(root, {recursive:true,mode:0o700});
    dir = await mkdtemp(path.join(root,'attempt-'));
    await writeFile(path.join(dir,'input'),rows[0].content,{mode:0o600});
    await runConverter(job.kind,rows[0].mime_type,dir,p => {progress = Math.max(progress,p);},signal)
      .catch(error => { if (!signal.aborted) failure=error.message; throw error; });
    signal.throwIfAborted();
    const output = path.join(dir,'output');
    if ((await lstat(output)).size > MAX_FILE_BYTES) throw new Error('Output too large.');
    await finish(job,await readFile(output));
  } catch (error) {
    if (shutdownSignal.aborted || lease.signal.aborted) return; // Recovered via lease expiry, or cancelled by user.
    if (deadline.aborted) failure = 'The conversion time limit was reached.';
    if (error.status === 409) failure = 'Account storage limit reached.';
    await transaction(async client => {
      await lockAccount(client,job.user_id);
      const result = await client.query(`UPDATE conversion_jobs SET status='failed',error=$3,lease_token=NULL,updated_at=now()
        WHERE id=$1 AND lease_token=$2 AND status='running'`, [job.id,job.lease_token,failure]);
      if (result.rowCount) await audit(client,job.user_id,'job.fail');
    });
  } finally {
    clearInterval(heartbeat);
    await tick;
    if (dir) await rm(dir,{recursive:true,force:true});
  }
}

async function main() {
  const shutdown = new AbortController();
  for (const event of ['SIGINT','SIGTERM']) process.once(event,() => shutdown.abort());
  let lastCleanup = 0;
  let lastRecovery = 0;
  while (!shutdown.signal.aborted) {
    try {
      if (Date.now() - lastCleanup > 60000) {
        await cleanScratch();
        lastCleanup = Date.now();
      }
      if (Date.now() - lastRecovery > 10000) {
        await expireLeases();
        lastRecovery = Date.now();
      }
      const job = await claim();
      if (job) await processJob(job,shutdown.signal);
      else await delay(500);
    } catch {
      console.error('Worker iteration failed; reconnecting in two seconds.');
      await delay(2000);
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { await main(); } finally { await pool.end(); }
}
