const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("User Service Running");
});

app.listen(process.env.PORT, () => {
  console.log(`User Service running on port ${process.env.PORT}`);
});