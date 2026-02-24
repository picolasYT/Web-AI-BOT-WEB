import express from "express";
import fs from "fs-extra";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const DB_FILE = "./db.json";

// Crear db si no existe
if (!fs.existsSync(DB_FILE)) {
  fs.writeJsonSync(DB_FILE, {});
}

// ========================
// HOME
// ========================

app.get("/", (req, res) => {
  res.send(`
    <h1>Web-IA-BOT Server</h1>
    <p>Servidor activo.</p>
  `);
});

// ========================
// CREAR WEB (API)
// ========================

app.post("/api/crear", async (req, res) => {
  try {
    const { usuario, html } = req.body;

    if (!usuario || !html) {
      return res.status(400).json({ error: "Faltan datos" });
    }

    const db = fs.readJsonSync(DB_FILE);

    db[usuario] = {
      html,
      fecha: new Date().toISOString()
    };

    fs.writeJsonSync(DB_FILE, db, { spaces: 2 });

    res.json({
      ok: true,
      url: `https://${req.headers.host}/${usuario}`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  }
});

// ========================
// VER WEB POR USUARIO
// ========================

app.get("/:usuario", (req, res) => {
  const usuario = req.params.usuario;
  const db = fs.readJsonSync(DB_FILE);

  if (!db[usuario]) {
    return res.status(404).send("Web no encontrada.");
  }

  res.send(db[usuario].html);
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor activo en puerto ${PORT}`);
});
