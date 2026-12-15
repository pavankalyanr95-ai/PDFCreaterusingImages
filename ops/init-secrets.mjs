import { randomBytes } from "node:crypto";
import { chmodSync, lstatSync, mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const directory = path.resolve(process.env.KAI_SECRETS_DIR || path.join(os.homedir(), ".config/kai-studio/secrets"));
const project = path.resolve(import.meta.dirname, "..");
if (directory === project || directory.startsWith(project + path.sep)) {
  throw new Error("Choose a private secrets directory outside the project.");
}
mkdirSync(directory, { recursive: true, mode: 0o700 });
if (!lstatSync(directory).isDirectory()) throw new Error("Expected a private directory.");
chmodSync(directory, 0o700);
for (const name of ["postgres_password", "app_password", "otp_secret", "google_client_secret",
  "apple_private_key", "smtp_url", "tunnel_token", "docproc_token", "onlyoffice_jwt_secret"]) {
  const required = ["postgres_password", "app_password", "otp_secret", "docproc_token", "onlyoffice_jwt_secret"].includes(name);
  try {
    // Compose bind mounts keep the source mode. Only the host owner can traverse the parent.
    writeFileSync(path.join(directory, name), required ? randomBytes(36).toString("hex") + "\n" : "",
      { mode: 0o444, flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}
console.log("Secret files ready in", directory);
