const express = require("express");
const router = express.Router();
const {
  createClient,
  getAllClients,
  deleteClient,
} = require("../controllers/clientsController");

router.post("/", createClient);
router.get("/", getAllClients);
router.delete("/:clientId", deleteClient);

module.exports = router;
