CREATE TABLE user_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 180),
  mime_type text NOT NULL CHECK (mime_type IN ('application/pdf','image/png','image/jpeg','text/plain')),
  content bytea NOT NULL,
  size_bytes integer GENERATED ALWAYS AS (octet_length(content)) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(content) BETWEEN 1 AND 16777216)
);
CREATE INDEX user_files_owner ON user_files(user_id, created_at DESC);

CREATE TABLE conversion_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  input_file_id uuid REFERENCES user_files(id) ON DELETE SET NULL,
  input_name text NOT NULL,
  output_file_id uuid REFERENCES user_files(id) ON DELETE SET NULL,
  kind text NOT NULL CHECK (kind IN ('pdf-text','image-pdf','image-png','ocr-text')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','completed','failed','cancelled')),
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 3),
  lease_token uuid,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX conversion_jobs_owner ON conversion_jobs(user_id,created_at DESC);
CREATE INDEX conversion_jobs_queue ON conversion_jobs(created_at) WHERE status='queued';
CREATE INDEX conversion_jobs_running ON conversion_jobs(updated_at) WHERE status='running';
CREATE INDEX conversion_jobs_input ON conversion_jobs(input_file_id);
CREATE INDEX conversion_jobs_output ON conversion_jobs(output_file_id);

CREATE TABLE usage_statistics (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  files_uploaded bigint NOT NULL DEFAULT 0,
  bytes_uploaded bigint NOT NULL DEFAULT 0,
  jobs_completed bigint NOT NULL DEFAULT 0,
  bytes_generated bigint NOT NULL DEFAULT 0
);
