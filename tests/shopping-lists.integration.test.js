const sqlite3 = require("sqlite3").verbose();
const request = require("supertest");
const { createApp, initializeDatabase } = require("../server.js");

describe("Shopping-list integration tests", () => {
  let db;
  let app;

  // Create a real test database before every test
  beforeEach(async () => {
    db = new sqlite3.Database(":memory:");

    await initializeDatabase(db);

    app = createApp(db);
  });

  // Close the test database after every test
  afterEach(async () => {
    await new Promise((resolve, reject) => {
      db.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  });

  // Constructive integration test
  test("stores shopping-list form data in the database", async () => {
    const response = await request(app).post("/shopping-lists").type("form").send({
      title: "Wocheneinkauf",
      description: "Milch und Brot",
    });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/shopping-lists");

    // Read the actual database contents
    const rows = await new Promise((resolve, reject) => {
      db.all("SELECT * FROM shopping_lists", (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });

    // Verify that the data was correctly stored
    expect(rows).toHaveLength(1);

    expect(rows[0]).toEqual({
      id: 1,
      title: "Wocheneinkauf",
      description: "Milch und Brot",
    });

    // Verify that the saved data appears on the frontend
    const overview = await request(app).get("/shopping-lists");

    expect(overview.status).toBe(200);
    expect(overview.text).toContain("Wocheneinkauf");
    expect(overview.text).toContain("Milch und Brot");
  });

  // Destructive integration test
  test("does not store an invalid shopping list", async () => {
    const response = await request(app).post("/shopping-lists").type("form").send({
      title: "",
      description: "Ungültige Einkaufsliste",
    });

    expect(response.status).toBe(400);
    expect(response.text).toContain("Titel ist erforderlich.");

    // Verify that no invalid data was stored
    const result = await new Promise((resolve, reject) => {
      db.get("SELECT COUNT(*) AS count FROM shopping_lists", (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });

    expect(result.count).toBe(0);
  });
});
