const db = require("../db");
const { sendContactMail } = require("../mailer/sendContactMail");
// const fetch = require("node-fetch");

const handleContactForm = async (req, res) => {
  const clientId = req.params.clientId;
  const apiKey = req.headers.authorization?.split(" ")[1];
  const { name, email, message, hcaptchaToken } = req.body;

  const [rows] = await db.execute(
    "SELECT email FROM clients WHERE clientId = ? AND apiKey = ?",
    [clientId, apiKey]
  );
  const client = rows[0];

  if (!client) return res.status(401).json({ error: "Client non autorisé" });

  if (!hcaptchaToken)
    return res.status(400).json({ error: "hCaptcha token manquant" });

  try {
    const verifyResponse = await fetch("https://hcaptcha.com/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: process.env.HCAPTCHA_SECRET,
        response: hcaptchaToken,
      }),
    });

    const captchaData = await verifyResponse.json();

    if (!captchaData.success)
      return res.status(400).json({ error: "Vérification hCaptcha échouée" });

    await sendContactMail(client.email, name, email, message);

    res
      .status(200)
      .json({ success: true, message: "Message envoyé avec succès." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur lors de l'envoi du mail." });
  }
};

module.exports = { handleContactForm };
