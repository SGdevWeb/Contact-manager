const express = require("express");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const path = require("path");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const cors = require("cors");

const clientRoutes = require("./routes/clients");
const adminRoutes = require("./routes/admin");
const adminUserRoutes = require("./routes/adminUsers");
const contactRoutes = require("./routes/contact");
const { requireAdmin } = require("./middleware/auth");

dotenv.config();

const app = express();

app.use(bodyParser.json());
app.use(express.static("public"));

const allowedOrigins = process.env.ALLOWED_ORIGINS.split(",");

console.log("ALLOWED_ORIGINS :", allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  }),
);

// Configuration du store MySQL
const sessionStore = new MySQLStore({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  clearExpired: true,
  checkExpirationInterval: 900000, // 15 min
  expiration: 86400000, // 1 jours
});

// Middleware express-session
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 86400000,
    },
  }),
);

// Routes API
app.use("/api/admin", adminRoutes);
app.use("/api/admin/admins", requireAdmin, adminUserRoutes);
app.use("/api/admin/clients", requireAdmin, clientRoutes);
app.use("/api/contact", contactRoutes);

// Routes HTML
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "login.html"));
});
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "adminDashboard.html"));
});

app.get("/", (req, res) => {
  if (req.session && req.session.user) {
    res.redirect("/dashboard");
  } else {
    res.redirect("/login");
  }
});

app.get("/partials/create", requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "views/partials/createClient.html"));
});
app.get("/partials/clients", requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "views/partials/clientsList.html"));
});
app.get("/admin/clients/nouveau", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "adminForm.html"));
});
app.get("/admin/admins", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "adminAdmins.html"));
});

app.listen(process.env.PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${process.env.PORT}`);
});
