import { hashPassword } from "../src/lib/auth/password";

async function main() {
  const password = process.argv[2];
  if (!password || password.length < 8) {
    console.error("Usage: npm run hash-password -- \"YourStrongPassword (min 8 chars)\"");
    process.exit(1);
  }
  const hash = await hashPassword(password);
  console.log("\nAdd this to your server environment variables (NEVER expose to frontend):\n");
  console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

