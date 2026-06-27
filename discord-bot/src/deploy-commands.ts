import "dotenv/config";
import { REST, Routes, SlashCommandBuilder } from "discord.js";

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;

if (!token || !clientId) {
  console.error("❌ Missing DISCORD_TOKEN or DISCORD_CLIENT_ID in your .env file.");
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a user from the server")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to ban").setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName("reason").setDescription("Reason for the ban").setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a user from the server")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to kick").setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName("reason").setDescription("Reason for the kick").setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a user")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to warn").setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName("reason").setDescription("Reason for the warning").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("Check warnings of a user")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to check").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("mute")
    .setDescription("Mute a user (timeout)")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to mute").setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt.setName("duration").setDescription("Duration in minutes").setRequired(true).setMinValue(1).setMaxValue(40320)
    )
    .addStringOption((opt) =>
      opt.setName("reason").setDescription("Reason for the mute").setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("unmute")
    .setDescription("Unmute a user (remove timeout)")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to unmute").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("message")
    .setDescription("Send a message as the bot in the current channel")
    .addStringOption((opt) =>
      opt.setName("content").setDescription("The message to send").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("dm")
    .setDescription("Send a DM to a user as the bot")
    .addUserOption((opt) =>
      opt.setName("user").setDescription("The user to DM").setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName("content").setDescription("The message to send").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Change the bot's activity status")
    .addStringOption((opt) =>
      opt
        .setName("type")
        .setDescription("Activity type")
        .setRequired(true)
        .addChoices(
          { name: "Playing", value: "Playing" },
          { name: "Watching", value: "Watching" },
          { name: "Listening to", value: "Listening" },
          { name: "Competing in", value: "Competing" }
        )
    )
    .addStringOption((opt) =>
      opt.setName("text").setDescription("The status text").setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("Show information about the server"),

  new SlashCommandBuilder()
    .setName("giveaway")
    .setDescription("Start a giveaway")
    .addStringOption((opt) =>
      opt.setName("prize").setDescription("What is the prize?").setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt.setName("duration").setDescription("Duration in seconds").setRequired(true).setMinValue(1)
    )
    .addIntegerOption((opt) =>
      opt.setName("winners").setDescription("Number of winners").setRequired(true).setMinValue(1).setMaxValue(20)
    ),

  new SlashCommandBuilder()
    .setName("purge")
    .setDescription("Delete a number of messages from this channel")
    .addIntegerOption((opt) =>
      opt
        .setName("amount")
        .setDescription("Number of messages to delete (1-100)")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    )
    .addUserOption((opt) =>
      opt.setName("user").setDescription("Only delete messages from this user (optional)").setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName("nuke")
    .setDescription("Nuke the channel - deletes and recreates it, wiping all messages"),
].map((cmd) => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(token);

(async () => {
  console.log("Registering slash commands globally...");
  await rest.put(Routes.applicationCommands(clientId), { body: commands });
  console.log("✅ Slash commands registered! (may take up to 1 hour to appear in Discord)");
})();
