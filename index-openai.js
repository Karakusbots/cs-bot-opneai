// index-openai.js
const express = require('express');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const OpenAI = require('openai');

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const FIRM_NAME = process.env.FIRM_NAME || 'DemoFirma';
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// --- Mock DB ---
const orders = {
  "12345": { order_id: "12345", status: "shipped", shipped_date: "2025-10-10", eta: "2025-10-17", tracking_url: "https://tracking.example/12345" },
  "98765": { order_id: "98765", status: "processing" }
};
const tickets = {};

// --- Routes ---

// OpenAI-powered webhook
app.post('/webhook/message', async (req, res) => {
  const { text, user_id, channel } = req.body || {};
  if (!text) return res.status(400).json({ error: 'text required' });

  try {
    const systemPrompt = `
      Du bist ein freundlicher Kundenservice-Bot für ${FIRM_NAME}.
      Antworte immer auf Deutsch.
      Wenn der Nutzer nach einer Bestellung fragt, prüfe ob eine Bestellnummer vorkommt.
      Falls ja, antworte mit "ACTION: check_order" und der Nummer.
      Wenn er ein Problem beschreibt, antworte mit "ACTION: open_ticket".
      Wenn er menschliche Hilfe will, antworte mit "ACTION: handoff".
      Sei höflich, kurz und klar.
    `;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text }
      ]
    });

    const reply = completion.choices[0].message.content || "Entschuldigung, das habe ich nicht verstanden.";
    let action = "none";
    if (/ACTION: check_order/i.test(reply)) action = "check_order";
    else if (/ACTION: open_ticket/i.test(reply)) action = "open_ticket";
    else if (/ACTION: handoff/i.test(reply)) action = "handoff";

    res.json({
      reply_text: reply.replace(/ACTION:.*/i, "").trim(),
      action
    });

  } catch (err) {
    console.error("OpenAI error:", err);
    res.status(500).json({ error: "AI request failed" });
  }
});

// Orders endpoint
app.post('/orders/status', (req, res) => {
  const { order_id } = req.body || {};
  if (!order_id) return res.status(400).json({ error: 'order_id required' });
  const order = orders[order_id];
  if (!order) return res.status(404).json({ error: 'not_found' });
  return res.json({ order });
});

// Tickets endpoint
app.post('/tickets', (req, res) => {
  const { name, email, order_id, message } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ error: 'name,email,message required' });
  const id = uuidv4();
  tickets[id] = { id, name, email, order_id: order_id || null, message, status: 'open', created_at: new Date().toISOString() };
  return res.json({ ticket_id: id, status: 'created' });
});

// Health
app.get('/', (req, res) => res.send(`${FIRM_NAME} CS Bot (OpenAI) läuft.`));

app.listen(PORT, () => console.log(`CS Bot (OpenAI) läuft auf Port ${PORT}`));
