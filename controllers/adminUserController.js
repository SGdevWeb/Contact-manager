const bcrypt = require("bcrypt");
const db = require("../db");

const createAdmin = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Nom d'utilisateur et mot de passe requis" });
  }

  try {
    const [existing] = await db.execute(
      "SELECT id FROM admins WHERE username = ?",
      [username]
    );
    if (existing.length > 0) {
      return res
        .status(409)
        .json({ error: "Ce nom d'utilisateur existe déjà" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      "INSERT INTO admins (username, passwordHash) VALUES (?, ?)",
      [username, passwordHash]
    );

    res.status(201).json({
      success: true,
      admin: { id: result.insertId, username },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la création de l'admin" });
  }
};

const getAllAdmins = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, username, createdAt FROM admins ORDER BY createdAt DESC"
    );
    res.json({ admins: rows });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération des admins" });
  }
};

const deleteAdmin = async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (!id || Number.isNaN(id)) {
    return res.status(400).json({ error: "Identifiant invalide" });
  }

  try {
    const [rows] = await db.execute("SELECT username FROM admins WHERE id = ?", [
      id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Admin introuvable" });
    }

    const target = rows[0];

    const [countRows] = await db.execute("SELECT COUNT(*) AS total FROM admins");
    const total = countRows[0].total;

    if (total <= 1) {
      return res
        .status(400)
        .json({ error: "Impossible de supprimer le dernier admin" });
    }

    if (target.username === req.session.adminUsername) {
      return res
        .status(400)
        .json({ error: "Impossible de supprimer votre propre compte" });
    }

    await db.execute("DELETE FROM admins WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la suppression de l'admin" });
  }
};

module.exports = { createAdmin, getAllAdmins, deleteAdmin };
