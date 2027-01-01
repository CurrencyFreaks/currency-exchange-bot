# WhatsApp currency exchange bot

A WhatsApp bot that converts an amount between two currencies, with the latest rate or the rate of a past date. It uses Node.js, Express, Twilio and the [CurrencyFreaks API](https://currencyfreaks.com/documentation).

## Run it

You need Node.js 20 or later, a Twilio account and a CurrencyFreaks API key ([sign up](https://currencyfreaks.com/signup)). Choosing a base currency and historical rates need the Starter plan or above.

```bash
npm install
export CURRENCYFREAKS_API_KEY=your_api_key
npm start
```

The bot listens on port 3000. Expose it with a tunnel such as ngrok, then set `https://your-address/whatsapp` as the message webhook in the Twilio WhatsApp Sandbox.

Conversations are kept in memory, so they reset when the bot restarts.

Step-by-step guide: [Build a currency exchange bot for WhatsApp](https://currencyfreaks.com/blog/Building-a-Currency-Exchange-Bot-For-Whatsapp)

More runnable examples, in more languages: [currencyfreaks-examples](https://github.com/CurrencyFreaks/currencyfreaks-examples)
