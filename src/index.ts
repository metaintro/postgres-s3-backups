import { CronJob } from "cron";
import { backup } from "./backup.js";
import { env } from "./env.js";
import { enforceTls13 } from "./tls.js";

enforceTls13();

console.log("NodeJS Version: " + process.version);
console.log("OpenSSL: " + process.versions.openssl);

const sslmode = env.BACKUP_DATABASE_URL.match(/[?&]sslmode=([^&]+)/i)?.[1]?.toLowerCase();
if (sslmode !== "require" && sslmode !== "verify-ca" && sslmode !== "verify-full") {
  console.warn(
    "BACKUP_DATABASE_URL does not set sslmode=require|verify-ca|verify-full; libpq may use plaintext or unverified TLS."
  );
}

const tryBackup = async () => {
  try {
    await backup();
  } catch (error) {
    console.error("Error while running backup: ", error);
    process.exit(1);
  }
}

if (env.RUN_ON_STARTUP || env.SINGLE_SHOT_MODE) {
  console.log("Running on start backup...");

  await tryBackup();

  if (env.SINGLE_SHOT_MODE) {
    console.log("Database backup complete, exiting...");
    process.exit(0);
  }
}

const job = new CronJob(env.BACKUP_CRON_SCHEDULE, async () => {
  await tryBackup();
});

job.start();

console.log("Backup cron scheduled...");