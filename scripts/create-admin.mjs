// Usage: npm run admin:create -- <email> <password> [--secret]
// Prints one ADMIN_USERS entry. ADMIN_USERS is a comma-separated list, so to add an admin
// append ",<entry>" to the existing value in .env.local (dev) or your host's env (prod).
// --secret also prints a fresh ADMIN_SESSION_SECRET (only needed the first time).
import { randomBytes, scryptSync } from "node:crypto";

const args = process.argv.slice(2);
const wantSecret = args.includes("--secret");
const [email, password] = args.filter((a) => a !== "--secret");
if (!email || !password) {
  console.error("Usage: npm run admin:create -- <email> <password> [--secret]");
  process.exit(1);
}
if (password.length < 12) {
  console.error("Use a password of at least 12 characters.");
  process.exit(1);
}
if (/[,=]/.test(email)) {
  console.error("Email can't contain ',' or '='.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");

console.log(`ADMIN_USERS entry (comma-separate multiple):`);
console.log(`${email.trim().toLowerCase()}=scrypt:${salt}:${hash}`);
if (wantSecret) console.log(`
ADMIN_SESSION_SECRET=${randomBytes(32).toString("hex")}`);
