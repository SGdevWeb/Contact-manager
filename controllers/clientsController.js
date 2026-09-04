const { v4: uuidv4 } = require("uuid");
const crypto = require("crypto");
const db = require("../db");
const sendApiKeyByEmail = require("../mailer/sendApiKey");

const createClient = async (req, res) => {
  const { name, email, quotaMax = 1000 } = req.body;
  if (!name || !email)
    return res.status(400).json({ error: "Champs requis manquants" });

  const clientId = uuidv4();
  const apiKey = crypto.randomBytes(32).toString("hex");

  try {
    await db.execute(
      "INSERT INTO clients (clientId, apiKey, email, name, quotaMax, messagesSent) VALUES (?,?,?,?,?,0)",
      [clientId, apiKey, email, name, quotaMax]
    );

    const newClient = { clientId, apiKey, email, name };
    await sendApiKeyByEmail(newClient);

    res.status(201).json({ success: true, client: newClient });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Erreur lors de la création du client",
    });
  }
};

const getAllClients = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM clients");
    res.json({ clients: rows });
  } catch (err) {
    console.error(err);
    res
      .status(500)
      .json({ error: "Erreur lors de la récupération des clients" });
  }
};

const deleteClient = async (req, res) => {
  const { clientId } = req.params;

  try {
    const [rows] = await db.execute("SELECT id FROM clients WHERE clientId = ?", [clientId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Client introuvable" });
    }

    await db.execute("DELETE FROM clients WHERE clientId = ?", [clientId]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de la suppression du client" });
  }
};

module.exports = { createClient, getAllClients, deleteClient };
