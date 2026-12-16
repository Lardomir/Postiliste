const { Client } = require("pg");
const fs = require("node:fs/promises");
const path = require("node:path");

async function migrateDatabase(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const client = new Client({
    connectionString,
    connectionTimeoutMillis: 10000,
  });

  await client.connect();

  try {
    await client.query("BEGIN");

    // Prevent simultaneous migration processes.
    await client.query("SELECT pg_advisory_xact_lock(324136)");

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const directory = path.join(__dirname, "migrations");

    const files = (await fs.readdir(directory)).filter((file) => /^\d+_.*\.sql$/.test(file)).sort();

    const result = await client.query("SELECT version FROM schema_migrations");

    const appliedMigrations = new Set(result.rows.map((row) => row.version));

    const pendingMigrations = [];

    for (const file of files) {
      if (appliedMigrations.has(file)) {
        console.log(`Skipping already applied migration: ${file}`);
        continue;
      }

      const sql = await fs.readFile(path.join(directory, file), "utf8");

      await client.query(sql);

      await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [file]);

      pendingMigrations.push(file);
    }

    await client.query("COMMIT");

    for (const file of pendingMigrations) {
      console.log(`Successfully applied migration: ${file}`);
    }

    console.log("Database migrations completed.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  migrateDatabase().catch((error) => {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { migrateDatabase };
