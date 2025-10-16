# CS Bot Starter mit OpenAI

Dies ist die erweiterte Version deines Kundenservice-Bots mit OpenAI-Integration.

## Features
- OpenAI (GPT-4o-mini) für Textverständnis und Antworten.
- Endpunkte für Bestellungen und Tickets.
- Automatische Erkennung von Aktionen (check_order, open_ticket, handoff).

## Installation
1. Node.js >=16 installieren.
2. `npm install express body-parser uuid openai`
3. `.env` Datei erstellen:
```
PORT=3000
OPENAI_API_KEY=dein_api_key_here
FIRM_NAME=MeineFirma
```
4. Starten mit:
```
node index-openai.js
```

## Testen
Beispiel:
```
curl -X POST http://localhost:3000/webhook/message -H "Content-Type: application/json" -d '{"user_id":"1","text":"Wo ist meine Bestellung 12345?"}'
```
