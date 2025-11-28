const express = require("express");
const { createLink, getLinks } = require("../controllers/LinkController");

const router = express.Router();

router.post("/", createLink);
router.get("/", getLinks);

module.exports = router;
