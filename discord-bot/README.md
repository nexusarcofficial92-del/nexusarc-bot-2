# Discord Moderation Bot

## Requirements
- Node.js v18 or higher → https://nodejs.org

## Quick Start

### Step 1 — Install dependencies
Open a terminal in this folder and run:
```
npm install
```

### Step 2 — Create your .env file
Copy the example file:
```
cp .env.example .env
```
Then open `.env` and fill in your values:
```
DISCORD_TOKEN=paste_your_bot_token_here
DISCORD_CLIENT_ID=paste_your_client_id_here
```
Get these from https://discord.com/developers/applications:
- DISCORD_TOKEN → your app → Bot tab → Reset Token
- DISCORD_CLIENT_ID → your app → General Information → Application ID

### Step 3 — Register slash commands (only needed once)
```
npm run deploy
```

### Step 4 — Start the bot
```
npm start
```
The terminal should print: ✅ Logged in as YourBot#1234

---

## Commands (all require Administrator)

| Command | Description |
|---------|-------------|
| /ban | Ban a user |
| /kick | Kick a user |
| /warn | Warn a user |
| /warnings | View all warnings for a user |
| /mute | Timeout a user (duration in minutes) |
| /unmute | Remove a user's timeout |
| /message | Send a message as the bot |
| /dm | DM a user as the bot |
| /status | Change bot activity (Playing/Watching/etc.) |
| /serverinfo | Show server statistics |
| /giveaway | Start a giveaway (duration in seconds) |
| /purge | Delete 1-100 messages |
| /nuke | Wipe a channel completely |

## Keeping the bot online 24/7
To keep it running after you close the terminal, use PM2:
```
npm install -g pm2
pm2 start "npm start" --name discord-bot
pm2 save
pm2 startup
```
