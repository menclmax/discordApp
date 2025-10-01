# Discord Webhook Setup

To make the embed message sender work, you need to set up a Discord webhook in your server.

## Step 1: Create a Discord Webhook

1. **Go to your Discord server**
2. **Right-click on the channel** where you want messages to be sent
3. **Select "Edit Channel"**
4. **Go to "Integrations" tab**
5. **Click "Create Webhook"**
6. **Copy the webhook URL**

## Step 2: Add Webhook URL to Environment Variables

Add this to your `.env.local` file:

```env
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN
```

## Step 3: Test the Message Sender

1. **Go to your dashboard**
2. **Select a server** from the dropdown
3. **Fill in the embed message form** (title, description, footer)
4. **Click "Send Message"**
5. **Check your Discord channel** - the message should appear!

## Alternative: Bot Integration (Advanced)

If you want more control, you can set up a Discord bot instead:

1. **Go to Discord Developer Portal**
2. **Create a new application**
3. **Go to "Bot" section**
4. **Create a bot and copy the token**
5. **Add bot to your server with proper permissions**
6. **Update the API route to use bot token instead of webhook**

## Troubleshooting

- **"Discord webhook not configured"** - Make sure you added `DISCORD_WEBHOOK_URL` to `.env.local`
- **"Failed to send message"** - Check that the webhook URL is correct and the channel still exists
- **No message appears** - Verify the webhook is active and has permission to send messages

