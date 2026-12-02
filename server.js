
require("dotenv").config();

const express = require("express");
const path = require("path");
const { analyseCRT } = require("./crt");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    mode: "scanner-only",
    brokerConnected: false
  });
});

app.get("/api/sample-signal", (req, res) => {

  const candles = [
    { open: 2000, high: 2010, low: 1990, close: 2005 },
    { open: 2005, high: 2012, low: 1998, close: 2008 },
    { open: 2008, high: 2015, low: 1995, close: 2001 }
  ];

  res.json(analyseCRT(candles));
});

// Real broker execution is not enabled yet.

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Gold CRT Robot running on port ${port}`);
});
