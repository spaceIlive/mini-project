const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    poster: { type: String, required: true },
    title: { type: String, required: true },
    thumbnailUrl: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Link", linkSchema);
