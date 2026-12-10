const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    message: "Component Library API is running"
  });
});

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running");
});