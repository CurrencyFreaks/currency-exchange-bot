const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
const twilio = require("twilio");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

const API_KEY = process.env.CURRENCYFREAKS_API_KEY;
if (!API_KEY) throw new Error("Set the CURRENCYFREAKS_API_KEY environment variable first");

// Store user sessions in memory
const sessions = {};

app.post("/whatsapp", async (req, res) => {
  const from = req.body.From; // user phone number
  const msg = req.body.Body.trim();
  const twiml = new twilio.twiml.MessagingResponse();

  // Initialize session if new user
  if (!sessions[from]) {
    sessions[from] = { step: 1 }; // Step 1: ask for currency
    twiml.message(
      "👋 Welcome! Which currency do you want to convert from? (e.g., USD)"
    );
    return res.send(twiml.toString());
  }

  const session = sessions[from];

  try {
    if (session.step === 1) {
      // User entered base currency
      session.base = msg.toUpperCase();
      session.step = 2;
      twiml.message(`✅ Base currency set to ${session.base}\nNow enter the amount you want to convert.`);
    } else if (session.step === 2) {
      // User enters amount
      const amount = parseFloat(msg);
      if (isNaN(amount)) {
        twiml.message("❌ Amount must be a number. Please enter the amount.");
        return res.send(twiml.toString());
      }
      session.amount = amount;
      session.step = 3;
      twiml.message("Great! Which currency do you want to convert TO? (e.g., PKR)");
    } else if (session.step === 3) {
      // User enters target currency
      session.target = msg.toUpperCase();
      session.step = 4;
      twiml.message(
        "Do you want to use latest rates or historical rates?\nReply with:\n1️⃣ Latest\n2️⃣ Historical (then provide date in YYYY-MM-DD)"
      );
    } else if (session.step === 4) {
      if (session.awaitingDate) {
        // User entered the historical date
        session.date = msg;
      } else if (msg.startsWith("1")) {
        // Latest rate: nothing more to ask
      } else if (msg.startsWith("2")) {
        // Historical rate
        session.awaitingDate = true;
        twiml.message("Please enter the date (YYYY-MM-DD):");
        return res.send(twiml.toString());
      } else {
        twiml.message("❌ Invalid option. Reply with 1 for latest or 2 for historical.");
        return res.send(twiml.toString());
      }

      // Call API
      const apiUrl = session.date
        ? "https://api.currencyfreaks.com/v2.0/rates/historical"
        : "https://api.currencyfreaks.com/v2.0/rates/latest";

      const response = await axios.get(apiUrl, {
        params: {
          base: session.base,
          symbols: session.target,
          ...(session.date && { date: session.date }),
        },
        headers: { "X-apikey": API_KEY },
      });

      const rate = response.data.rates[session.target];
      const convertedAmount = (session.amount * rate).toFixed(2);

      let reply = `💱 ${session.amount} ${session.base} = ${convertedAmount} ${session.target}`;
      reply += session.date ? `\n📅 Rate Date: ${session.date}` : `\n📅 Latest Rate`;

      twiml.message(reply);

      // Reset session
      delete sessions[from];
    }

    res.send(twiml.toString());
  } catch (error) {
    console.error(error.message);
    delete sessions[from]; // start over, so the user is not stuck
    twiml.message("⚠️ Unable to fetch exchange rate. Send any message to start again.");
    res.send(twiml.toString());
  }
});

app.listen(3000, () => console.log("Bot running on port 3000"));
