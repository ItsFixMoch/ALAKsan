const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("<h1>ALAKsan Liquor Marketplace</h1><p>Welcome! Browse, buy, and sell alcoholic beverages responsibly.</p>");
});

app.listen(PORT, () => {
  console.log("Shop at http://localhost:" + PORT);
});