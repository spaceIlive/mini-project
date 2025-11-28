const axios = require("axios");
const Link = require("../models/Link");
const { fetchYouTubeMeta } = require("../services/youtube");

exports.createLink = async (req, res) => {
  const { url } = req.body;
  const { poster } = req.body;
  if (!url || !poster) {
    return res.status(400).json({ error: "url and poster required" });
  }

  try {
    const meta = await fetchYouTubeMeta(url);
    const link = new Link({ poster, ...meta });
    await link.save();
    res.status(201).json(link);
  } catch (err) {
    console.error("Error creating link:", err.message);
    res.status(500).json({ error: err.message });
  }
};

exports.getLinks = async (req, res) => {
  const page = parseInt(req.query.page || "0", 10);
  const limit = parseInt(req.query.limit || "5", 10);

  try {
    const links = await Link.find()
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit);
    res.json(links);
  } catch (err) {
    console.error("Error fetching links:", err.message);
    res.status(500).json({ error: err.message });
  }
};
