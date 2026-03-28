const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();
app.use(express.json());

// 👉 DB connect
connectDB();

app.get("/", (req, res) => {
  res.send("User Service Running");
});

app.listen(process.env.PORT, () => {
  console.log(`User Service running on port ${process.env.PORT}`);
});