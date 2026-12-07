const { createApp } = require("./app");
const { openDatabase, seedAdmin } = require("./db");

async function start() {
  try {
    process.loadEnvFile();
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret || sessionSecret.length < 32)
    throw Error("SESSION_SECRET muss mindestens 32 Zeichen enthalten.");
  const db = await openDatabase({
    sqlitePath: process.env.SQLITE_PATH,
    databaseUrl: process.env.DATABASE_URL,
  });
  try {
    if (db.appliedMigrations?.length)
      console.log(
        "Datenbankmigrationen angewendet:",
        db.appliedMigrations.join(", "),
      );
    await seedAdmin(db, {
      username: process.env.ADMIN_USERNAME,
      password: process.env.ADMIN_PASSWORD,
    });
    let mailer;
    if (process.env.SMTP_HOST) {
      const transport = require("nodemailer").createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 25),
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 5000,
      });
      mailer = (message) =>
        transport.sendMail({
          from: process.env.SMTP_FROM || "postiliste@example.invalid",
          ...message,
        });
    }
    const app = createApp({
      db,
      sessionSecret,
      mailer,
      secureCookies: process.env.COOKIE_SECURE === "true",
    });
    const server = app.listen(Number(process.env.PORT || 3000), "0.0.0.0", () =>
      console.log("Poschtilischte läuft auf Port", server.address().port),
    );
    server.once("error", (error) => {
      console.error(error);
      process.exitCode = 1;
      void db.close();
    });
    function shutdown() {
      server.close(() => void db.close());
    }
    process.once("SIGTERM", shutdown);
    process.once("SIGINT", shutdown);
  } catch (error) {
    await db.close();
    throw error;
  }
}
start().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
