const express = require("express");
const nunjucks = require("nunjucks");
const sqlite_pkg = require("sqlite3");
const { encodeHTML } = require("./library.js");
const { validateShoppingList } = require("./validation.js");
const { migrateDatabase } = require("./db/migrate.js");
const { Pool } = require("pg");

const sqlite3 = sqlite_pkg.verbose();

// Initialize the database schema
function initializeDatabase(db) {
  return new Promise((resolve, reject) => {
    db.run(
      `CREATE TABLE IF NOT EXISTS shopping_lists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT ''
      )`,
      (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      }
    );
  });
}

// Create the Express application
function createApp(db, pool = null) {
  const app = express();

  app.use(express.urlencoded({ extended: false }));

  nunjucks.configure("views", {
    express: app,
    autoescape: true,
    noCache: true,
  });

  app.set("view engine", "njk");
  app.set("views", "./views");

  // Existing demo routes
  app.get("/", (req, res) => {
    db.all("SELECT * FROM artists WHERE Name LIKE ? order by Random()", ["A%"], (err, rows) => {
      res.render("hello.html", {
        today: new Date(),
        err: err,
        rows: rows,
      });
    });
  });

  app.get("/json-demo", (req, res) => {
    db.all("SELECT * FROM artists LIMIT 10", (err, rows) => {
      res.json({
        today: new Date(),
        rows: rows,
      });
    });
  });

  // Display shopping lists
  app.get("/shopping-lists", async (req, res) => {
    if (pool) {
      try {
        const result = await pool.query("SELECT * FROM shopping_lists ORDER BY id DESC");

        return res.render("shopping-lists.html", {
          lists: result.rows,
        });
      } catch (err) {
        console.error("PostgreSQL query failed:", err.message);
        return res.status(500).send("Einkaufslisten konnten nicht geladen werden.");
      }
    }

    db.all("SELECT * FROM shopping_lists ORDER BY id DESC", (err, rows) => {
      if (err) {
        return res.status(500).send("Einkaufslisten konnten nicht geladen werden.");
      }

      res.render("shopping-lists.html", {
        lists: rows,
      });
    });
  });

  // Create shopping list
  app.post("/shopping-lists", async (req, res) => {
    let list;

    try {
      list = validateShoppingList(req.body ?? {});
    } catch (err) {
      return res.status(400).render("shopping-lists.html", {
        error: err.message,
        lists: [],
      });
    }

    if (pool) {
      try {
        await pool.query("INSERT INTO shopping_lists (title, description) VALUES ($1, $2)", [
          list.title,
          list.description,
        ]);

        return res.redirect("/shopping-lists");
      } catch (err) {
        console.error("PostgreSQL query failed:", err.message);
        return res.status(500).send("Einkaufsliste konnte nicht gespeichert werden.");
      }
    }

    db.run(
      "INSERT INTO shopping_lists (title, description) VALUES (?, ?)",
      [list.title, list.description],
      (err) => {
        if (err) {
          return res.status(500).send("Einkaufsliste konnte nicht gespeichert werden.");
        }

        res.redirect("/shopping-lists");
      }
    );
  });

  return app;
}

async function prepareDatabase(db) {
  if (process.env.DATABASE_URL) {
    await migrateDatabase();

    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 10000,
    });

    pool.on("error", (err) => {
      console.error("PostgreSQL connection error:", err.message);
    });

    try {
      await pool.query("SELECT 1");
    } catch (err) {
      await pool.end();
      throw err;
    }

    console.log("Connected to PostgreSQL.");

    return pool;
  }

  await initializeDatabase(db);

  console.log("Using local SQLite database.");

  return null;
}

// Start the server only when executed directly
if (require.main === module) {
  const port = 3000;
  const db = new sqlite3.Database("./chinook.db");

  db.on("trace", (sql) => {
    console.log(`DEBUG SQL: ${sql}`);
  });

  prepareDatabase(db)
    .then((pool) => {
      const app = createApp(db, pool);

      app.listen(port, () => {
        console.log(`Encode HTML: ${encodeHTML(["<script>alert('fooo')</script>"])}`);
        console.log(`Application listening at http://localhost:${port}`);
      });
    })
    .catch((err) => {
      console.error("Database initialization failed:", err);
      process.exit(1);
    });
}

// Export functions for integration tests
module.exports = {
  createApp,
  initializeDatabase,
};
