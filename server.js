const express = require("express");
const crypto = require("crypto");
const path = require("path");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error("ERRO: configure ADMIN_PASSWORD nas variáveis de ambiente antes de iniciar.");
  process.exit(1);
}

// Armazenamento temporário: os dados são perdidos quando o servidor reinicia.
// Depois podemos trocar por um banco de dados persistente.
const invites = new Map();
const events = [];

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) {
    res.set("WWW-Authenticate", 'Basic realm="Remote Control ADM"');
    return res.status(401).send("Acesso administrativo necessário.");
  }
  let decoded = "";
  try { decoded = Buffer.from(encoded, "base64").toString("utf8"); } catch {}
  const splitAt = decoded.indexOf(":");
  const user = decoded.slice(0, splitAt);
  const pass = decoded.slice(splitAt + 1);
  const userOK = user === ADMIN_USER;
  const passOK = pass === ADMIN_PASSWORD;
  if (!userOK || !passOK) return res.status(403).send("Credenciais incorretas.");
  next();
}

app.use("/admin", requireAdmin, express.static(path.join(__dirname, "public", "admin")));
app.use("/assets", express.static(path.join(__dirname, "public", "assets")));

app.post("/api/admin/invites", requireAdmin, (req, res) => {
  let code;
  do {
    code = crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 6);
  } while (invites.has(code));
  const createdAt = new Date().toISOString();
  invites.set(code, { code, createdAt, opened: false });
  res.status(201).json({ code, url: `${req.protocol}://${req.get("host")}/convite/${code}` });
});

app.get("/api/admin/events", requireAdmin, (req, res) => {
  const since = Number(req.query.since || 0);
  res.json({ events: events.filter(item => item.id > since), latestId: events.length });
});

app.get("/convite/:code", (req, res) => {
  const code = String(req.params.code || "").toUpperCase();
  const invite = invites.get(code);
  if (!invite) return res.status(404).send("Convite inválido ou expirado.");
  invite.opened = true;
  const event = {
    id: events.length + 1,
    code,
    openedAt: new Date().toISOString(),
    event: "invite_opened"
  };
  events.push(event);
  // Mantém apenas os 500 eventos mais recentes em memória.
  if (events.length > 500) events.shift();
  res.sendFile(path.join(__dirname, "public", "consentimento.html"));
});

app.get("/health", (req, res) => res.json({ ok: true, service: "remote-control" }));

app.listen(PORT, () => {
  console.log(`Remote Control rodando na porta ${PORT}`);
});
