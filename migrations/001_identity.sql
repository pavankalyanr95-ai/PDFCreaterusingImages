CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(120) NOT NULL,
  email varchar(320),
  password_hash text,
  email_verified boolean NOT NULL DEFAULT false,
  role text NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (password_hash IS NULL OR email IS NOT NULL)
);
-- OAuth accounts remain keyed by issuer/subject, including accounts sharing an email address.
CREATE UNIQUE INDEX users_password_email ON users(lower(email)) WHERE password_hash IS NOT NULL;
CREATE INDEX users_created ON users(created_at);
CREATE TABLE oauth_accounts (
  provider text NOT NULL CHECK (provider IN ('google','apple')),
  subject text NOT NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (provider, subject),
  UNIQUE (user_id, provider)
);
CREATE TABLE user_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  csrf_token text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_expiry ON user_sessions(expires_at);
CREATE INDEX sessions_user ON user_sessions(user_id);
CREATE TABLE oauth_states (
  state text PRIMARY KEY, provider text NOT NULL, nonce text NOT NULL, code_verifier text NOT NULL,
  return_to text NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX states_expiry ON oauth_states(expires_at);
CREATE TABLE email_verifications (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose text NOT NULL CHECK (purpose IN ('verify','reset')),
  digest text NOT NULL,
  attempts int NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY(user_id,purpose)
);
CREATE INDEX verifications_expiry ON email_verifications(expires_at);
CREATE TABLE signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name varchar(60) NOT NULL, data_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX signatures_owner ON signatures(user_id,created_at DESC);
CREATE TABLE subscriptions (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plan text NOT NULL DEFAULT 'free',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE audit_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_user_time ON audit_logs(user_id,created_at DESC);
CREATE TABLE rate_limits (
  bucket text PRIMARY KEY, hits integer NOT NULL, expires_at timestamptz NOT NULL
);
CREATE INDEX rate_expiry ON rate_limits(expires_at);
