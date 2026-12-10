import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, writeFile, rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import express from 'express';
import pg from 'pg';

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAN0lEQVR4nO3QQREAMAgDQYolLCCurstUBZ+Ngcvsqb4vFpebcQcIECBAgAABAgQIECBAgACBLzAvjwI+/LYTiQAAAABJRU5ErkJggg==', 'base64');
const pgUrl = process.env.TEST_DATABASE_URL;
const schema = 'kai_processing_' + randomUUID().replaceAll('-', '');
if (pgUrl) {
  const url = new URL(pgUrl);
  url.searchParams.set('options', '-csearch_path=' + schema);
  process.env.DATABASE_URL = url.href;
}
const {validateUpload, mountProcessing} = await import('../backend/processing.mjs');
const {claim, processJob, runConverter} = await import('../backend/worker.mjs');
const hasPillow = spawnSync('python3', ['-c','from PIL import Image']).status === 0;
const hasOcr = hasPillow && ['tesseract','pdftotext','pdfinfo','pdftoppm']
  .every(bin => !spawnSync(bin, ['-v']).error);

function textPdf() {
  const stream = 'BT /F1 36 Tf 50 680 Td (KAI Studio) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  ];
  let doc = '%PDF-1.4\n';
  const offsets = objects.map((object,i) => {
    const offset = doc.length;
    doc += `${i+1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const xref = doc.length;
  doc += 'xref\n0 6\n0000000000 65535 f \n' + offsets.map(n=>String(n).padStart(10, '0')+' 00000 n \n').join('');
  return Buffer.from(doc + `trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n${xref}\n%%EOF\n`);
}

test('upload validates content type, Unicode filenames and size before storage', () => {
  assert.equal(validateUpload('r%C3%A9sum%C3%A9.png','image/png',png), 'résumé.png');
  for (const name of ['..', 'a%2Fb.png', 'a%00.png', 'x%5Cy', '%zz']) {
    assert.throws(() => validateUpload(name,'image/png',png), {status:400});
  }
  assert.throws(() => validateUpload('a.png','image/jpeg',png), {status:415});
});

test('real image converter generates a PDF and standard PNG', {skip: !hasPillow && 'requires Python Pillow'}, async t => {
  const dir = await mkdtemp(path.join(tmpdir(),'kai-conversion-test-'));
  t.after(() => rm(dir,{recursive:true,force:true}));
  await writeFile(path.join(dir,'input'),png);
  for (const kind of ['image-pdf','image-png']) {
    const stages = [];
    await runConverter(kind,'image/png',dir,p => stages.push(p),AbortSignal.timeout(20000));
    const bytes = await readFile(path.join(dir,'output'));
    if (kind==='image-pdf') assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
    else assert.deepEqual(bytes.subarray(0,8),png.subarray(0,8));
    assert.deepEqual(stages,[5,35,95]);
  }
});

test('real PDF extraction and English OCR return text', {skip: !hasOcr && 'requires Poppler, Pillow and Tesseract'}, async t => {
  const dir = await mkdtemp(path.join(tmpdir(),'kai-ocr-test-'));
  t.after(() => rm(dir,{recursive:true,force:true}));
  await writeFile(path.join(dir,'input'),textPdf());
  for (const kind of ['pdf-text','ocr-text']) {
    await runConverter(kind, 'application/pdf', dir, () => {}, AbortSignal.timeout(30000));
    assert.match(await readFile(path.join(dir,'output'),'utf8'), /studio/i);
  }
});

test('job API and worker enforce ownership, lifecycle, quota and usage in PostgreSQL',
  {skip: !pgUrl && 'requires TEST_DATABASE_URL'}, async t => {
    assert.ok(hasPillow, 'install Pillow for the worker integration test');
    const admin = new pg.Pool({connectionString:pgUrl});
    await admin.query('CREATE SCHEMA ' + schema);
    const {pool} = await import('../backend/db.mjs');
    t.after(async () => {
      await pool.end();
      await admin.query('DROP SCHEMA ' + schema + ' CASCADE');
      await admin.end();
    });
    const {migrate} = await import('../backend/migrate.mjs');
    await migrate();
    const {rows:users} = await pool.query("INSERT INTO users(name) VALUES ('First'),('Second') RETURNING id");
    const app = express();
    app.use(express.json());
    const pass = (_req,_res,next) => next();
    mountProcessing(app, {pool,requireSession:(req,_res,next) => {
      req.accountSession = {id:req.get('x-test-owner')}; next();
    },requireSameOrigin:pass,requireCsrf:pass,
    asyncRoute:fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next)});
    app.use((err,_req,res,_next) => res.status(err.status || 500).json({message:err.message}));
    const server = await new Promise(resolve => { const s = app.listen(0,'127.0.0.1',()=>resolve(s)); });
    t.after(() => new Promise(resolve=>server.close(resolve)));
    function req(route,{user=0,method='GET',json,data,headers={}}={}) {
      return fetch(`http://127.0.0.1:${server.address().port}/api${route}`,{
        method,headers:{'x-test-owner':users[user].id,...(json && {'content-type':'application/json'}),...headers},
        body:json ? JSON.stringify(json) : data
      });
    }
    const upload = await req('/files',{method:'POST',data:png,headers:{'content-type':'image/png','x-file-name':'logo.png'}});
    assert.equal(upload.status,201);
    const {file} = await upload.json();
    const result = await req('/jobs',{method:'POST',json:{fileId:file.id,kind:'image-pdf'}});
    assert.equal(result.status,202);
    const {job} = await result.json();
    assert.equal(job.progress,0);
    assert.equal((await req('/files/'+file.id,{method:'DELETE'})).status,409);
    assert.equal((await req('/jobs',{user:1,method:'POST',json:{fileId:file.id,kind:'image-pdf'}})).status,404);
    assert.equal((await req('/files/'+file.id+'/download',{user:1})).status,404);
    assert.equal((await req('/jobs/'+job.id+'/cancel',{method:'POST',user:1})).status,404);
    const stale = await claim();
    assert.equal(stale.id,job.id);
    await req('/jobs/'+job.id+'/cancel',{method:'POST'});
    const retry = await req('/jobs/'+job.id+'/retry',{method:'POST'});
    assert.equal((await retry.json()).job.status,'queued');
    const claims = await Promise.all([claim(),claim()]);
    assert.equal(claims.filter(Boolean).length,1);
    await processJob(stale);
    assert.equal((await (await req('/files')).json()).files.length,1);
    await processJob(claims.find(Boolean));
    const {job:done} = await (await req('/jobs/'+job.id)).json();
    assert.equal(done.status,'completed');
    assert.equal(done.progress,100);
    const output = await req('/files/'+done.outputFileId+'/download');
    assert.match(output.headers.get('content-disposition'),/^attachment/);
    assert.equal(Buffer.from(await output.arrayBuffer()).subarray(0,5).toString(),'%PDF-');
    assert.equal((await req('/files/'+done.outputFileId+'/download',{user:1})).status,404);
    assert.equal((await req('/files/'+file.id,{method:'DELETE'})).status,204);
    const stat = (await pool.query('SELECT * FROM usage_statistics WHERE user_id=$1',[users[0].id])).rows[0];
    assert.equal(Number(stat.jobs_completed),1);
    assert.equal(Number(stat.files_uploaded),1);
    process.env.MAX_STORAGE_MB = String(1 / 1024); // 1 KiB, below the stored PDF size.
    try {
      const denied = await req('/files',{method:'POST',data:png,headers:{'content-type':'image/png','x-file-name':'another.png'}});
      assert.equal(denied.status,409);
    } finally { delete process.env.MAX_STORAGE_MB; }
  });
