const db = require("../db");
const { sendContactMail } = require("../mailer/sendContactMail");
// const fetch = require("node-fetch");

const handleContactForm = async (req, res) => {
  const clientId = req.params.clientId;
  const apiKey = req.headers.authorization?.split(" ")[1];
  const { name, email, message, hcaptchaToken, honeypot, formElapsed } =
    req.body;

  const [rows] = await db.execute(
    "SELECT email FROM clients WHERE clientId = ? AND apiKey = ?",
    [clientId, apiKey]
  );
  const client = rows[0];

  if (!client) return res.status(401).json({ error: "Client non autorisé" });

  // Protection antispam : ancien chemin hCaptcha (clients existants),
  // nouveau chemin léger honeypot + délai minimum de saisie.
  if (hcaptchaToken) {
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
    } catch (err) {
      console.error(err);
      return res
        .status(500)
        .json({ error: "Erreur lors de la vérification du captcha." });
    }
  } else {
    // Champ piège rempli par les robots
    if (honeypot)
      return res.status(400).json({ error: "Requête rejetée" });
    // Saisie trop rapide (< 3 s après le chargement du formulaire)
    const elapsed = Number(formElapsed);
    if (!Number.isFinite(elapsed) || elapsed < 3000)
      return res
        .status(400)
        .json({ error: "Envoi trop rapide, merci de réessayer" });
  }

  try {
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
