
const express = require("express");
const crypto = require("crypto");
const path = require("path");

const app = express();

app.set("trust proxy", 1);
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_USER || !ADMIN_PASSWORD) {
  console.error("Configure ADMIN_USER e ADMIN_PASSWORD.");
  process.exit(1);
}

const invites = new Map();
let events = [];
let nextEventId = 1;

function adminAuth(req, res, next) {
  const auth = req.headers.authorization;

  if (!auth || !auth.startsWith("Basic ")) {
    res.set("WWW-Authenticate", 'Basic realm="Remote Control Admin"');
    return res.status(401).send("Autenticação necessária.");
  }

  let credentials;

  try {
    credentials = Buffer.from(auth.slice(6), "base64").toString();
  } catch {
    return res.status(401).send("Acesso negado.");
  }

  const separator = credentials.indexOf(":");

  if (separator < 0) {
    return res.status(401).send("Acesso negado.");
  }

  const username = credentials.slice(0, separator);
  const password = credentials.slice(separator + 1);

  if (
    username !== ADMIN_USER ||
    password !== ADMIN_PASSWORD
  ) {
    return res.status(401).send("Acesso negado.");
  }

  next();
}

app.use("/admin", adminAuth);
app.use("/api/admin", adminAuth);

app.get("/health", (req, res) => {
  res.json({ status: "online" });
});

app.post("/api/admin/invites", (req, res) => {
  const code = crypto.randomBytes(4)
    .toString("hex")
    .slice(0, 6)
    .toUpperCase();

  const url = `${req.protocol}://${req.get("host")}/convite/${code}`;

  invites.set(code, {
    code,
    createdAt: new Date().toISOString()
  });

  res.json({ code, url });
});

app.get("/api/admin/events", (req, res) => {
  const since = Number(req.query.since) || 0;

  res.json(events.filter(event => event.id > since));
});

app.get("/convite/:code", (req, res) => {
  const code = req.params.code.toUpperCase();

  if (!invites.has(code)) {
    return res.status(404).send("Convite inválido ou expirado.");
  }

  events.push({
    id: nextEventId++,
    type: "invite_opened",
    code,
    message: `O convite ${code} foi aberto.`,
    createdAt: new Date().toISOString()
  });

  if (events.length > 500) {
    events = events.slice(-500);
  }

  res.sendFile(
    path.join(__dirname, "public", "consentimento.html")
  );
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/admin", (req, res) => {
  res.sendFile(
    path.join(__dirname, "public", "admin", "index.html")
  );
});

app.listen(PORT, () => {
  console.log(`Remote Control ativo na porta ${PORT}`);
});
