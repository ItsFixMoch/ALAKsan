const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to ALAKsan!");
});

app.listen(PORT, () => {
  console.log(`ALAKsan server running at http://localhost:${PORT}`);
});
