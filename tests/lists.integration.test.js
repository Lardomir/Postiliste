const { randomUUID } = require("node:crypto");
const { once } = require("node:events");
const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { createApp } = require("../app.js");
const { openDatabase, seedAdmin } = require("../db.js");

const password = "Test-only password!324";
const variants = ["SQLite"];
if (process.env.TEST_DATABASE_URL) variants.push("PostgreSQL");

function csrfFrom(html) {
  const inputs = html.match(/<input\b[^>]*>/gi) || [];
  const field = inputs.find((input) =>
    /\bname\s*=\s*["']_csrf["']/i.test(input),
  );
  return field?.match(/\bvalue\s*=\s*["']([^"']+)["']/i)?.[1];
}

describe.each(variants)("shopping-list HTTP forms with real %s", (variant) => {
  let db;
  let server;
  let tempDir;
  let pgClient;
  let pgSchema;
  let baseUrl;
  let databaseConfig;
  const cookies = new Map();
  const notifications = [];

  async function request(path, form, cookieJar = cookies) {
    const headers = {};
    if (cookieJar.size) headers.Cookie = [...cookieJar.values()].join("; ");
    const response = await fetch(`${baseUrl}${path}`, {
      headers,
      redirect: "manual",
      ...(form && { method: "POST", body: new URLSearchParams(form) }),
    });
    for (const header of response.headers.getSetCookie()) {
      const pair = header.split(";", 1)[0];
      cookieJar.set(pair.slice(0, pair.indexOf("=")), pair);
    }
    return response;
  }

  async function expectRedirect(response, location) {
    const html = await response.text();
    if (![302, 303].includes(response.status))
      throw new Error(
        `${response.status} ${response.url}: ${html.slice(-1200)}`,
      );
    if (location) expect(response.headers.get("location")).toBe(location);
  }

  async function signIn(username, credential, cookieJar) {
    const loginForm = await request("/login", undefined, cookieJar);
    expect(loginForm.ok).toBe(true);
    const token = csrfFrom(await loginForm.text());
    const login = await request(
      "/login",
      {
        username,
        password: credential,
        ...(token && { _csrf: token }),
      },
      cookieJar,
    );
    await expectRedirect(login, "/");
    expect(cookieJar.get("sid")).toMatch(/^sid=.+/);
  }

  async function listFormToken() {
    // The create form can be on the index or on its own page.
    for (const path of ["/lists/new", "/"]) {
      const response = await request(path);
      const html = await response.text();
      const token = csrfFrom(html);
      if (response.ok && token && /\bname\s*=\s*["']title["']/i.test(html))
        return token;
    }
    throw new Error(
      "The signed-in pages did not expose a list form CSRF token",
    );
  }

  beforeAll(async () => {
    if (variant === "PostgreSQL") {
      const { Client } = require("pg");
      const url = new URL(process.env.TEST_DATABASE_URL);
      pgClient = new Client({ connectionString: url.href });
      await pgClient.connect();
      // A fresh schema is disposable and never alters existing tables.
      const schema = `m324_test_${randomUUID().replaceAll("-", "")}`;
      await pgClient.query(`CREATE SCHEMA "${schema}"`);
      pgSchema = schema;
      url.searchParams.set("options", `-c search_path=${pgSchema}`);
      databaseConfig = { databaseUrl: url.href };
    } else {
      tempDir = await mkdtemp(join(tmpdir(), "poschtilischte-"));
      databaseConfig = { sqlitePath: join(tempDir, "test.sqlite") };
    }
    db = await openDatabase(databaseConfig);
    await seedAdmin(db, { username: "integration-admin", password });
    const app = await createApp({
      db,
      sessionSecret: "integration-only-secret-324-never-use-in-production",
      mailer: (message) => notifications.push(message),
    });
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    baseUrl = `http://127.0.0.1:${server.address().port}`;

    await signIn("integration-admin", password, cookies);
  }, 15000);

  afterAll(async () => {
    try {
      if (server?.listening) {
        await new Promise((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
      }
    } finally {
      try {
        await db?.close();
      } finally {
        try {
          if (pgSchema)
            await pgClient.query(`DROP SCHEMA "${pgSchema}" CASCADE`);
        } finally {
          if (pgClient) await pgClient.end();
          if (tempDir) await rm(tempDir, { recursive: true, force: true });
        }
      }
    }
  }, 15000);

  test("stores the submitted form title in the database", async () => {
    const title = "Weekend shopping";
    const responsible = await db.get(
      "SELECT id FROM users WHERE username = ?",
      ["integration-admin"],
    );
    const response = await request("/lists", {
      _csrf: await listFormToken(),
      title: `  ${title}  `,
      responsibleId: String(responsible.id),
    });
    expect([302, 303]).toContain(response.status);
    await response.text();
    expect(
      await db.get("SELECT title, responsible_id FROM lists WHERE title = ?", [
        title,
      ]),
    ).toEqual({ title, responsible_id: responsible.id });
  });

  test("rejects invalid input without inserting a database record", async () => {
    const title = "x".repeat(101);
    const before = await db.all("SELECT title FROM lists");
    const response = await request("/lists", {
      _csrf: await listFormToken(),
      title,
    });
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(response.status).toBeLessThan(500);
    await response.text();
    expect(await db.all("SELECT title FROM lists")).toEqual(before);
  });

  test("admin, assigned shopper and outsider see the right records; item changes send notifications", async () => {
    const title = "Shared smoke-test groceries";
    const privateTitle = "Admin-only smoke-test groceries";
    const assigneeEmail = "shopper-updated@example.test";
    const updatedPassword = "Updated test-only password!324";
    const adminPage = await request("/users");
    expect(adminPage.status).toBe(200);
    const csrf = csrfFrom(await adminPage.text());
    expect(csrf).toBeTruthy();
    await expectRedirect(
      await request("/lists", { _csrf: csrf, title: privateTitle }),
    );

    for (const username of ["shopper", "outsider"]) {
      await expectRedirect(
        await request("/users", {
          _csrf: csrf,
          username,
          email: `${username}@example.test`,
          role: "user",
          password,
        }),
        "/users",
      );
    }
    const shopper = await db.get("SELECT id FROM users WHERE username=?", [
      "shopper",
    ]);
    const outsider = await db.get("SELECT id FROM users WHERE username=?", [
      "outsider",
    ]);
    await expectRedirect(
      await request(`/users/${shopper.id}/edit`, {
        _csrf: csrf,
        username: "shopper-updated",
        email: assigneeEmail,
        role: "user",
        password: updatedPassword,
      }),
      "/users",
    );
    expect(await (await request("/users")).text()).toContain(assigneeEmail);

    const shopperCookies = new Map();
    const outsiderCookies = new Map();
    await signIn("shopper-updated", updatedPassword, shopperCookies);
    await signIn("outsider", password, outsiderCookies);
    const forbidden = await request("/users", undefined, shopperCookies);
    expect(forbidden.status).toBe(403);
    await forbidden.text();

    await expectRedirect(
      await request("/lists", {
        _csrf: csrf,
        title,
        dueDate: "2030-01-10",
        members: String(shopper.id),
      }),
    );
    const list = await db.get("SELECT id FROM lists WHERE title=?", [title]);
    const listPath = `/lists/${list.id}`;
    expect(notifications).toContainEqual(
      expect.objectContaining({
        to: assigneeEmail,
        subject: expect.stringContaining(title),
      }),
    );

    const adminOverview = await request("/");
    expect(adminOverview.status).toBe(200);
    expect(await adminOverview.text()).toContain(title);
    const shopperOverview = await request("/", undefined, shopperCookies);
    expect(shopperOverview.status).toBe(200);
    const shopperHtml = await shopperOverview.text();
    expect(shopperHtml).toContain(title);
    expect(shopperHtml).not.toContain(privateTitle);
    const outsiderOverview = await request("/", undefined, outsiderCookies);
    expect(outsiderOverview.status).toBe(200);
    expect(await outsiderOverview.text()).not.toContain(title);
    const outsiderDetail = await request(listPath, undefined, outsiderCookies);
    expect(outsiderDetail.status).toBe(404);
    await outsiderDetail.text();
    const anonymous = await request(listPath, undefined, new Map());
    await expectRedirect(anonymous, "/login");

    const updatedTitle = title + " (edited)";
    await expectRedirect(
      await request(listPath + "/edit", {
        _csrf: csrf,
        title: updatedTitle,
        dueDate: "2030-01-11",
        responsibleId: String(shopper.id),
        members: String(outsider.id),
      }),
      listPath,
    );
    expect(
      await db.get(
        "SELECT title, due_date, responsible_id FROM lists WHERE id=?",
        [list.id],
      ),
    ).toMatchObject({
      title: updatedTitle,
      due_date: "2030-01-11",
      responsible_id: shopper.id,
    });
    const newlyAssigned = await request(listPath, undefined, outsiderCookies);
    expect(newlyAssigned.status).toBe(200);
    expect(await newlyAssigned.text()).toContain(updatedTitle);
    await expectRedirect(
      await request(listPath + "/toggle", { _csrf: csrf }),
      "/",
    );
    expect(
      await db.get("SELECT done FROM lists WHERE id=?", [list.id]),
    ).toEqual({ done: 1 });

    const shopperDetail = await request(listPath, undefined, shopperCookies);
    expect(shopperDetail.status).toBe(200);
    const detailHtml = await shopperDetail.text();
    expect(detailHtml).toContain(title);
    const shopperCsrf = csrfFrom(detailHtml);
    expect(shopperCsrf).toBeTruthy();
    const mailCountBeforeItem = notifications.length;
    await expectRedirect(
      await request(
        `${listPath}/items`,
        {
          _csrf: shopperCsrf,
          name: "Milk",
          quantity: "2 litres",
        },
        shopperCookies,
      ),
      listPath,
    );
    const item = await db.get(
      "SELECT id,name,quantity,purchased FROM items WHERE list_id=?",
      [list.id],
    );
    expect(item).toMatchObject({
      name: "Milk",
      quantity: "2 litres",
      purchased: 0,
    });
    expect(notifications.slice(mailCountBeforeItem)).toContainEqual(
      expect.objectContaining({
        to: assigneeEmail,
        text: expect.stringContaining("Milk"),
      }),
    );
    const showItem = await request(listPath);
    expect(showItem.status).toBe(200);
    expect(await showItem.text()).toContain("2 litres");
    await expectRedirect(
      await request(
        `${listPath}/items/${item.id}/toggle`,
        { _csrf: shopperCsrf },
        shopperCookies,
      ),
      listPath,
    );
    expect(
      await db.get("SELECT purchased FROM items WHERE id=?", [item.id]),
    ).toEqual({ purchased: 1 });
    await expectRedirect(
      await request(
        `${listPath}/items/${item.id}/delete`,
        { _csrf: shopperCsrf },
        shopperCookies,
      ),
      listPath,
    );
    expect(
      await db.get("SELECT id FROM items WHERE id=?", [item.id]),
    ).toBeUndefined();

    await expectRedirect(
      await request(`${listPath}/delete`, { _csrf: csrf }),
      "/",
    );
    expect(
      await db.get("SELECT id FROM lists WHERE id=?", [list.id]),
    ).toBeUndefined();
    for (const user of [shopper, outsider]) {
      await expectRedirect(
        await request(`/users/${user.id}/delete`, { _csrf: csrf }),
        "/users",
      );
      expect(
        await db.get("SELECT id FROM users WHERE id=?", [user.id]),
      ).toBeUndefined();
    }
  }, 15000);

  test("upgrades a version 1 test database on reopen without losing an existing list", async () => {
    const title = "Created before the migration";
    await expectRedirect(
      await request("/lists", { _csrf: await listFormToken(), title }),
    );
    const existing = await db.get("SELECT id, title FROM lists WHERE title=?", [
      title,
    ]);
    // Re-create the exact v1 schema in this disposable database; v2 adds these two indexes.
    await db.run("DROP INDEX IF EXISTS items_list_idx");
    await db.run("DROP INDEX IF EXISTS list_members_user_idx");
    await db.run("DELETE FROM schema_migrations WHERE version=?", [2]);
    expect(
      await db.all("SELECT version FROM schema_migrations ORDER BY version"),
    ).toEqual([{ version: 1 }]);

    const upgraded = await openDatabase(databaseConfig);
    try {
      expect(upgraded.appliedMigrations).toEqual([2]);
      expect(
        await upgraded.get("SELECT id, title FROM lists WHERE id=?", [
          existing.id,
        ]),
      ).toEqual(existing);
      if (variant === "SQLite") {
        expect(
          await upgraded.get(
            "SELECT name FROM sqlite_master WHERE type='index' AND name=?",
            ["items_list_idx"],
          ),
        ).toEqual({ name: "items_list_idx" });
      } else {
        expect(
          await upgraded.get(
            "SELECT indexname FROM pg_indexes WHERE schemaname=current_schema() AND indexname=?",
            ["items_list_idx"],
          ),
        ).toEqual({ indexname: "items_list_idx" });
      }
    } finally {
      await upgraded.close();
    }
    const restarted = await openDatabase(databaseConfig);
    try {
      expect(restarted.appliedMigrations || []).toEqual([]);
      expect(
        await restarted.get("SELECT id, title FROM lists WHERE id=?", [
          existing.id,
        ]),
      ).toEqual(existing);
    } finally {
      await restarted.close();
    }
  });
});
