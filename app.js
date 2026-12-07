const express = require("express");
const nunjucks = require("nunjucks");
const path = require("node:path");
const { createHmac, randomBytes, timingSafeEqual } = require("node:crypto");
const { passwordHash, passwordMatches } = require("./db");
const {
  bounded,
  validateTitle,
  validateDate,
  validateId,
} = require("./validation");

function createApp({ db, sessionSecret, mailer, secureCookies = false }) {
  if (!sessionSecret) throw Error("SESSION_SECRET fehlt.");
  const app = express();
  app.disable("x-powered-by");
  app.use(
    express.urlencoded({ extended: false, limit: "24kb", parameterLimit: 100 }),
  );
  app.use("/static", express.static(path.join(__dirname, "public")));
  const views = path.join(__dirname, "views");
  nunjucks.configure(views, { express: app, autoescape: true });
  app.set("views", views);
  app.set("view engine", "njk");

  function sign(value) {
    return createHmac("sha256", sessionSecret).update(value).digest("hex");
  }
  function equal(a, b) {
    if (typeof a !== "string" || typeof b !== "string") return false;
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
  }
  function session(req) {
    const token = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || "")?.[1];
    if (!token) return;
    const [id, expires, nonce, signature] = token.split(".");
    if (
      !id ||
      !nonce ||
      !/^\d+$/.test(id) ||
      !/^\d+$/.test(expires) ||
      Number(expires) <= Date.now()
    )
      return;
    if (equal(signature, sign([id, expires, nonce].join("."))))
      return { id: Number(id), token };
  }
  function page(res, name, locals = {}) {
    return res.render("postiliste.njk", { page: name, ...locals });
  }
  function formError(res, error) {
    return res
      .status(400)
      .render("postiliste.njk", { page: "error", message: error.message });
  }
  function failed(res, status, message) {
    return res
      .status(status)
      .render("postiliste.njk", { page: "error", message });
  }
  async function subscribers(listId) {
    return db.all(
      "SELECT DISTINCT u.email FROM users u JOIN lists l ON l.id=? LEFT JOIN list_members m ON m.list_id=l.id AND m.user_id=u.id WHERE u.email<>'' AND (u.id=l.owner_id OR u.id=l.responsible_id OR m.user_id IS NOT NULL)",
      [listId],
    );
  }
  async function notify(entries, title, change) {
    if (!mailer) return;
    for (const to of new Set(
      entries.map((item) => item.email).filter(Boolean),
    )) {
      try {
        const message = {
          to,
          subject: "Poschtilischte: " + title,
          text: change,
        };
        if (typeof mailer === "function") await mailer(message);
        else await mailer.sendMail(message);
      } catch (error) {
        console.error(
          "Benachrichtigung fehlgeschlagen:",
          error.code || error.name,
        );
      }
    }
  }

  app.get("/health", async (_req, res) => {
    await db.get("SELECT 1 AS ready");
    res.json({ status: "ok" });
  });
  app.use(async (req, res, next) => {
    const data = session(req);
    if (data) {
      req.user = await db.get(
        "SELECT id, username, role FROM users WHERE id = ?",
        [data.id],
      );
      if (req.user) {
        req.csrf = sign("csrf:" + data.token);
        res.locals.user = req.user;
        res.locals.csrf = req.csrf;
      }
    }
    next();
  });
  app.get("/login", (req, res) =>
    req.user ? res.redirect("/") : page(res, "login"),
  );
  app.post("/login", async (req, res) => {
    if (req.headers.origin) {
      let originHost;
      try {
        originHost = new URL(req.headers.origin).host;
      } catch {
        return failed(res, 403, "Ungültige Herkunft.");
      }
      if (!equal(originHost, req.headers.host))
        return failed(res, 403, "Ungültige Herkunft.");
    }
    const username =
      typeof req.body.username === "string"
        ? req.body.username.trim().toLowerCase()
        : "";
    const candidate = await db.get(
      "SELECT id,password_hash FROM users WHERE username = ?",
      [username],
    );
    if (
      !candidate ||
      !passwordMatches(req.body.password, candidate.password_hash)
    ) {
      return res.status(401).render("postiliste.njk", {
        page: "login",
        message: "Benutzername oder Passwort falsch.",
      });
    }
    const duration = 12 * 60 * 60 * 1000;
    const value = [
      candidate.id,
      Date.now() + duration,
      randomBytes(24).toString("hex"),
    ].join(".");
    res.cookie("sid", value + "." + sign(value), {
      httpOnly: true,
      sameSite: "lax",
      secure: secureCookies,
      maxAge: duration,
      path: "/",
    });
    await db.run("UPDATE users SET last_login=? WHERE id=?", [
      new Date().toISOString(),
      candidate.id,
    ]);
    res.redirect("/");
  });
  app.use((req, res, next) => {
    if (!req.user) return res.redirect("/login");
    if (req.method === "POST" && !equal(req.body?._csrf, req.csrf))
      return failed(res, 403, "Ungültiges Formular. Bitte lade die Seite neu.");
    next();
  });
  app.post("/logout", (_req, res) => {
    res.clearCookie("sid", { path: "/" });
    res.redirect("/login");
  });

  const listRead =
    "SELECT l.*, u.username AS responsible FROM lists l JOIN users u ON u.id=l.responsible_id";
  const membership =
    "(l.owner_id=? OR l.responsible_id=? OR EXISTS (SELECT 1 FROM list_members m WHERE m.list_id=l.id AND m.user_id=?))";
  const memberParams = (req) => [req.user.id, req.user.id, req.user.id];
  async function getList(req, res, next) {
    let id;
    try {
      id = validateId(req.params.id);
    } catch {
      return failed(res, 404, "Liste nicht gefunden.");
    }
    const isAdmin = req.user.role === "admin";
    req.list = await db.get(
      listRead + " WHERE l.id=?" + (isAdmin ? "" : " AND " + membership),
      [id, ...(isAdmin ? [] : memberParams(req))],
    );
    if (!req.list) return failed(res, 404, "Liste nicht gefunden.");
    next();
  }
  async function allUsers() {
    return db.all("SELECT id,username FROM users ORDER BY username");
  }
  async function listInput(req) {
    const fields = req.body;
    const title = validateTitle(fields.title);
    const due = validateDate(fields.dueDate);
    const responsible = validateId(fields.responsibleId || req.user.id);
    const members = [...new Set([fields.members || []].flat().map(validateId))];
    for (const id of new Set([responsible, ...members])) {
      if (!(await db.get("SELECT id FROM users WHERE id=?", [id])))
        throw Error("Eine gewählte Person existiert nicht mehr.");
    }
    return { title, due, responsible, members };
  }
  async function updateMembers(id, selected) {
    await db.run("DELETE FROM list_members WHERE list_id = ?", [id]);
    for (const member of selected)
      await db.run("INSERT INTO list_members(list_id,user_id) VALUES (?,?)", [
        id,
        member,
      ]);
  }
  app.get("/", async (req, res) => {
    const admin = req.user.role === "admin";
    const lists = await db.all(
      listRead +
        (admin ? "" : " WHERE " + membership) +
        " ORDER BY l.done ASC, l.id DESC",
      admin ? [] : memberParams(req),
    );
    page(res, "overview", { lists });
  });
  app.get("/lists/new", async (_req, res) =>
    page(res, "new", { users: await allUsers() }),
  );
  app.post("/lists", async (req, res) => {
    let input;
    try {
      input = await listInput(req);
    } catch (error) {
      return formError(res, error);
    }
    const { title, due, responsible, members } = input;
    const result = await db.get(
      "INSERT INTO lists(title,due_date,created_at,owner_id,responsible_id) VALUES (?,?,?,?,?) RETURNING id",
      [title, due, new Date().toISOString(), req.user.id, responsible],
    );
    await updateMembers(result.id, members);
    await notify(
      await subscribers(result.id),
      title,
      "Du wurdest einer neuen Einkaufsliste zugeordnet.",
    );
    res.redirect("/lists/" + result.id);
  });
  app.get("/lists/:id", getList, async (req, res) => {
    const members = await db.all(
      "SELECT user_id FROM list_members WHERE list_id=?",
      [req.list.id],
    );
    const items = await db.all(
      "SELECT * FROM items WHERE list_id=? ORDER BY id",
      [req.list.id],
    );
    page(res, "detail", {
      list: req.list,
      items,
      users: await allUsers(),
      memberIds: members.map((m) => m.user_id),
    });
  });
  app.post("/lists/:id/edit", getList, async (req, res) => {
    let input;
    try {
      input = await listInput(req);
    } catch (error) {
      return formError(res, error);
    }
    const { title, due, responsible, members } = input;
    const id = req.list.id;
    const before = await subscribers(id);
    await db.run(
      "UPDATE lists SET title=?,due_date=?,responsible_id=? WHERE id=?",
      [title, due, responsible, id],
    );
    await updateMembers(id, members);
    await notify(
      [...before, ...(await subscribers(id))],
      title,
      "Die Einkaufsliste oder ihre Zuweisung wurde geändert.",
    );
    res.redirect("/lists/" + id);
  });
  app.post("/lists/:id/toggle", getList, async (req, res) => {
    await db.run("UPDATE lists SET done=1-done WHERE id=?", [req.list.id]);
    await notify(
      await subscribers(req.list.id),
      req.list.title,
      "Der Status der Liste wurde geändert.",
    );
    res.redirect("/");
  });
  app.post("/lists/:id/delete", getList, async (req, res) => {
    const before = await subscribers(req.list.id);
    await db.run("DELETE FROM lists WHERE id=?", [req.list.id]);
    await notify(before, req.list.title, "Die Einkaufsliste wurde gelöscht.");
    res.redirect("/");
  });
  app.post("/lists/:id/items", getList, async (req, res) => {
    let name, quantity;
    try {
      name = bounded(req.body.name, "Artikelname", 100);
      quantity = bounded(req.body.quantity, "Menge", 50, false);
    } catch (error) {
      return formError(res, error);
    }
    await db.run("INSERT INTO items(list_id,name,quantity) VALUES (?,?,?)", [
      req.list.id,
      name,
      quantity,
    ]);
    await notify(
      await subscribers(req.list.id),
      req.list.title,
      "Artikel hinzugefügt: " + name,
    );
    res.redirect("/lists/" + req.list.id);
  });
  app.post("/lists/:id/items/:item/:action", getList, async (req, res) => {
    const action = req.params.action;
    const sql =
      action === "toggle"
        ? "UPDATE items SET purchased=1-purchased WHERE id=? AND list_id=?"
        : action === "delete"
          ? "DELETE FROM items WHERE id=? AND list_id=?"
          : null;
    let id;
    try {
      id = validateId(req.params.item);
    } catch {
      return failed(res, 404, "Artikel nicht gefunden.");
    }
    if (!sql || !(await db.run(sql, [id, req.list.id])).changes)
      return failed(res, 404, "Artikel nicht gefunden.");
    await notify(
      await subscribers(req.list.id),
      req.list.title,
      "Ein Artikel wurde geändert.",
    );
    res.redirect("/lists/" + req.list.id);
  });

  app.use("/users", (req, res, next) =>
    req.user.role === "admin"
      ? next()
      : failed(res, 403, "Nur Admins dürfen Benutzer verwalten."),
  );
  app.get("/users", async (_req, res) => {
    const users = await db.all(
      "SELECT id,username,email,role,created_at,last_login FROM users ORDER BY username",
    );
    page(res, "users", { users });
  });
  function userFields(body) {
    const username = bounded(body.username, "Benutzername", 64).toLowerCase();
    if (!/^[a-z0-9_.-]+$/.test(username))
      throw Error(
        "Der Benutzername darf nur Buchstaben, Zahlen, Punkt, Bindestrich und Unterstrich enthalten.",
      );
    const email = bounded(body.email, "E-Mail", 254, false);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      throw Error("E-Mail-Adresse ungültig.");
    const role = body.role === "admin" ? "admin" : "user";
    const password = body.password || "";
    if (
      password &&
      (typeof password !== "string" ||
        password.length < 12 ||
        password.length > 256)
    )
      throw Error("Das Passwort muss 12 bis 256 Zeichen enthalten.");
    return { username, email, role, password };
  }
  app.post("/users", async (req, res) => {
    let input;
    try {
      input = userFields(req.body);
      if (!input.password) throw Error("Passwort fehlt.");
      if (
        await db.get("SELECT id FROM users WHERE username=?", [input.username])
      )
        throw Error("Benutzername bereits vorhanden.");
    } catch (error) {
      return formError(res, error);
    }
    await db.run(
      "INSERT INTO users(username,email,role,password_hash,created_at) VALUES (?,?,?,?,?)",
      [
        input.username,
        input.email,
        input.role,
        passwordHash(input.password),
        new Date().toISOString(),
      ],
    );
    res.redirect("/users");
  });
  app.post("/users/:id/edit", async (req, res) => {
    let id, input;
    try {
      id = validateId(req.params.id);
      input = userFields(req.body);
      if (id === req.user.id && input.role !== "admin")
        throw Error("Du kannst deine eigene Adminrolle nicht entfernen.");
      if (
        await db.get("SELECT id FROM users WHERE username=? AND id<>?", [
          input.username,
          id,
        ])
      )
        throw Error("Benutzername bereits vorhanden.");
    } catch (error) {
      return formError(res, error);
    }
    const values = [input.username, input.email, input.role];
    if (input.password) values.push(passwordHash(input.password));
    values.push(id);
    const changed = await db.run(
      "UPDATE users SET username=?,email=?,role=?" +
        (input.password ? ",password_hash=?" : "") +
        " WHERE id=?",
      values,
    );
    if (!changed.changes) return failed(res, 404, "Benutzer nicht gefunden.");
    res.redirect("/users");
  });
  app.post("/users/:id/delete", async (req, res) => {
    let id;
    try {
      id = validateId(req.params.id);
    } catch (error) {
      return formError(res, error);
    }
    if (id === req.user.id)
      return failed(res, 400, "Du kannst dich nicht selbst löschen.");
    if (await db.get("SELECT id FROM lists WHERE responsible_id=?", [id]))
      return failed(
        res,
        409,
        "Bitte zuerst die verantwortliche Person der betroffenen Listen ändern.",
      );
    if (!(await db.run("DELETE FROM users WHERE id=?", [id])).changes)
      return failed(res, 404, "Benutzer nicht gefunden.");
    res.redirect("/users");
  });
  app.use((_req, res) => failed(res, 404, "Seite nicht gefunden."));
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    console.error(error);
    failed(
      res,
      Number.isInteger(error.status) && error.status < 500 ? error.status : 500,
      "Die Anfrage konnte nicht verarbeitet werden.",
    );
  });
  return app;
}
module.exports = { createApp };
