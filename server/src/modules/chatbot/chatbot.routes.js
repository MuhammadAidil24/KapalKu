const router = require("express").Router();
const c = require("./chatbot.controller");

// Publik: pengunjung boleh bertanya sebelum login. Hanya membaca data jadwal
router.post("/", c.batasi, c.tanya);

module.exports = router;
