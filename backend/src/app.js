const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const linkRoutes = require("./routes/LinkRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Routes
app.use("/api/links", linkRoutes);

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

module.exports = app;
