const express = require("express");
const nunjucks = require("nunjucks");
const sqlite_pkg = require("sqlite3");
const { encodeHTML } = require("./library.js");
const { validateShoppingList } = require("./validation.js");

const app = express();
const port = 3000;

const sqlite3 = sqlite_pkg.verbose();
const db = new sqlite3.Database("./chinook.db");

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
app.get("/shopping-lists", (req, res) => {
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
app.post("/shopping-lists", (req, res) => {
  let list;

  try {
    list = validateShoppingList(req.body ?? {});
  } catch (err) {
    return res.status(400).render("shopping-lists.html", {
      error: err.message,
      lists: [],
    });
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

// Initialize database and start server
db.run(
  `CREATE TABLE IF NOT EXISTS shopping_lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT ''
  )`,
  (err) => {
    if (err) {
      console.error("Database initialization failed:", err);
      process.exit(1);
    }

    app.listen(port, () => {
      console.log(`Encode HTML: ${encodeHTML(["<script>alert('fooo')</script>"])}`);
      console.log(`Application listening at http://localhost:${port}`);
    });
  }
);
