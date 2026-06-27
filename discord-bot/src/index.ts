import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  Partials,
  Events,
  ChatInputCommandInteraction,
  GuildMember,
  EmbedBuilder,
  ActivityType,
  ButtonBuilder,
  ButtonStyle,
  ActionRowBuilder,
  ComponentType,
  TextChannel,
  MessageFlags,
} from "discord.js";
import { addWarning, getWarnings } from "./warnings-store.js";
import { giveaways, type GiveawayEntry } from "./giveaway-store.js";

if (!process.env.DISCORD_TOKEN) {
  console.error("❌ Missing DISCORD_TOKEN in your .env file.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
  ],
  partials: [Partials.GuildMember],
});

function isAdmin(member: GuildMember): boolean {
  return member.permissions.has("Administrator");
}

function adminOnly(interaction: ChatInputCommandInteraction): boolean {
  if (!isAdmin(interaction.member as GuildMember)) {
    interaction.reply({
      content: "❌ You need **Administrator** permission to use this command.",
      flags: MessageFlags.Ephemeral,
    });
    return false;
  }
  return true;
}

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Logged in as ${c.user.tag}`);
  c.user.setActivity("your server", { type: ActivityType.Watching });
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const { commandName } = interaction;

  if (!adminOnly(interaction as ChatInputCommandInteraction)) return;

  const i = interaction as ChatInputCommandInteraction;

  // ---------- /ban ----------
  if (commandName === "ban") {
    const user = i.options.getUser("user", true);
    const reason = i.options.getString("reason") ?? "No reason provided";
    try {
      await i.guild!.members.ban(user, { reason });
      await i.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xe74c3c)
            .setTitle("🔨 User Banned")
            .addFields(
              { name: "User", value: `${user.tag} (${user.id})`, inline: true },
              { name: "Reason", value: reason, inline: true }
            )
            .setTimestamp(),
        ],
      });
    } catch {
      await i.reply({ content: `❌ Could not ban ${user.tag}.`, flags: MessageFlags.Ephemeral });
    }
  }

  // ---------- /kick ----------
  else if (commandName === "kick") {
    const user = i.options.getUser("user", true);
    const reason = i.options.getString("reason") ?? "No reason provided";
    const member = i.guild!.members.cache.get(user.id);
    if (!member) {
      await i.reply({ content: "❌ User not found in this server.", flags: MessageFlags.Ephemeral });
      return;
    }
    try {
      await member.kick(reason);
      await i.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xe67e22)
            .setTitle("👢 User Kicked")
            .addFields(
              { name: "User", value: `${user.tag} (${user.id})`, inline: true },
              { name: "Reason", value: reason, inline: true }
            )
            .setTimestamp(),
        ],
      });
    } catch {
      await i.reply({ content: `❌ Could not kick ${user.tag}.`, flags: MessageFlags.Ephemeral });
    }
  }

  // ---------- /warn ----------
  else if (commandName === "warn") {
    const user = i.options.getUser("user", true);
    const reason = i.options.getString("reason", true);
    addWarning(user.id, reason);
    const total = getWarnings(user.id).length;
    await i.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xf1c40f)
          .setTitle("⚠️ User Warned")
          .addFields(
            { name: "User", value: `${user.tag} (${user.id})`, inline: true },
            { name: "Reason", value: reason, inline: true },
            { name: "Total Warnings", value: `${total}`, inline: true }
          )
          .setTimestamp(),
      ],
    });
  }

  // ---------- /warnings ----------
  else if (commandName === "warnings") {
    const user = i.options.getUser("user", true);
    const warns = getWarnings(user.id);
    if (warns.length === 0) {
      await i.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x2ecc71)
            .setTitle(`📋 Warnings for ${user.tag}`)
            .setDescription("This user has no warnings.")
            .setTimestamp(),
        ],
      });
      return;
    }
    const list = warns
      .map((w, idx) => `**${idx + 1}.** ${w.reason} — <t:${Math.floor(w.timestamp / 1000)}:R>`)
      .join("\n");
    await i.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xf39c12)
          .setTitle(`📋 Warnings for ${user.tag}`)
          .setDescription(list)
          .setFooter({ text: `Total: ${warns.length} warning(s)` })
          .setTimestamp(),
      ],
    });
  }

  // ---------- /mute ----------
  else if (commandName === "mute") {
    const user = i.options.getUser("user", true);
    const duration = i.options.getInteger("duration", true);
    const reason = i.options.getString("reason") ?? "No reason provided";
    const member = i.guild!.members.cache.get(user.id);
    if (!member) {
      await i.reply({ content: "❌ User not found in this server.", flags: MessageFlags.Ephemeral });
      return;
    }
    try {
      await member.timeout(duration * 60 * 1000, reason);
      await i.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x9b59b6)
            .setTitle("🔇 User Muted")
            .addFields(
              { name: "User", value: `${user.tag} (${user.id})`, inline: true },
              { name: "Duration", value: `${duration} minute(s)`, inline: true },
              { name: "Reason", value: reason, inline: true }
            )
            .setTimestamp(),
        ],
      });
    } catch {
      await i.reply({ content: `❌ Could not mute ${user.tag}.`, flags: MessageFlags.Ephemeral });
    }
  }

  // ---------- /unmute ----------
  else if (commandName === "unmute") {
    const user = i.options.getUser("user", true);
    const member = i.guild!.members.cache.get(user.id);
    if (!member) {
      await i.reply({ content: "❌ User not found in this server.", flags: MessageFlags.Ephemeral });
      return;
    }
    try {
      await member.timeout(null);
      await i.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x2ecc71)
            .setTitle("🔊 User Unmuted")
            .setDescription(`${user.tag} has been unmuted.`)
            .setTimestamp(),
        ],
      });
    } catch {
      await i.reply({ content: `❌ Could not unmute ${user.tag}.`, flags: MessageFlags.Ephemeral });
    }
  }

  // ---------- /message ----------
  else if (commandName === "message") {
    const content = i.options.getString("content", true);
    try {
      await (i.channel as TextChannel).send(content);
      await i.reply({ content: "✅ Message sent!", flags: MessageFlags.Ephemeral });
    } catch {
      await i.reply({ content: "❌ Could not send the message.", flags: MessageFlags.Ephemeral });
    }
  }

  // ---------- /dm ----------
  else if (commandName === "dm") {
    const user = i.options.getUser("user", true);
    const content = i.options.getString("content", true);
    try {
      await user.send(content);
      await i.reply({ content: `✅ DM sent to ${user.tag}!`, flags: MessageFlags.Ephemeral });
    } catch {
      await i.reply({
        content: `❌ Could not DM ${user.tag}. They may have DMs disabled.`,
        flags: MessageFlags.Ephemeral,
      });
    }
  }

  // ---------- /status ----------
  else if (commandName === "status") {
    const type = i.options.getString("type", true);
    const text = i.options.getString("text", true);
    const activityMap: Record<string, ActivityType> = {
      Playing: ActivityType.Playing,
      Watching: ActivityType.Watching,
      Listening: ActivityType.Listening,
      Competing: ActivityType.Competing,
    };
    client.user!.setActivity(text, { type: activityMap[type] ?? ActivityType.Playing });
    await i.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x3498db)
          .setTitle("🎮 Status Updated")
          .setDescription(`Bot is now **${type}** ${text}`)
          .setTimestamp(),
      ],
    });
  }

  // ---------- /serverinfo ----------
  else if (commandName === "serverinfo") {
    const guild = i.guild!;
    await guild.members.fetch();
    const owner = await guild.fetchOwner();
    const channels = guild.channels.cache;
    const textCount = channels.filter((c) => c.type === 0).size;
    const voiceCount = channels.filter((c) => c.type === 2).size;
    await i.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x5865f2)
          .setTitle(`📊 ${guild.name}`)
          .setThumbnail(guild.iconURL())
          .addFields(
            { name: "Owner", value: `${owner.user.tag}`, inline: true },
            { name: "Members", value: `${guild.memberCount}`, inline: true },
            { name: "Roles", value: `${guild.roles.cache.size}`, inline: true },
            { name: "Text Channels", value: `${textCount}`, inline: true },
            { name: "Voice Channels", value: `${voiceCount}`, inline: true },
            { name: "Boosts", value: `${guild.premiumSubscriptionCount ?? 0}`, inline: true },
            { name: "Created", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
            { name: "Server ID", value: guild.id, inline: true }
          )
          .setFooter({ text: `Requested by ${i.user.tag}` })
          .setTimestamp(),
      ],
    });
  }

  // ---------- /giveaway ----------
  else if (commandName === "giveaway") {
    const prize = i.options.getString("prize", true);
    const durationSecs = i.options.getInteger("duration", true);
    const winnerCount = i.options.getInteger("winners", true);
    const endsAt = Date.now() + durationSecs * 1000;

    const joinBtn = new ButtonBuilder()
      .setCustomId("giveaway_join")
      .setLabel("🎉 Enter Giveaway")
      .setStyle(ButtonStyle.Primary);

    const row = new ActionRowBuilder<ButtonBuilder>().addComponents(joinBtn);

    const embed = new EmbedBuilder()
      .setColor(0xf1c40f)
      .setTitle("🎉 GIVEAWAY!")
      .addFields(
        { name: "Prize", value: `**${prize}**`, inline: true },
        { name: "Winners", value: `${winnerCount}`, inline: true },
        { name: "Ends", value: `<t:${Math.floor(endsAt / 1000)}:R>`, inline: true }
      )
      .setFooter({ text: "Click the button to enter!" })
      .setTimestamp(endsAt);

    const msg = await i.reply({ embeds: [embed], components: [row], fetchReply: true });

    const entry: GiveawayEntry = {
      messageId: msg.id,
      channelId: i.channelId,
      guildId: i.guildId!,
      prize,
      winnerCount,
      endsAt,
      participants: new Set(),
      ended: false,
    };
    giveaways.set(msg.id, entry);

    const collector = msg.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: durationSecs * 1000,
    });

    collector.on("collect", async (btn) => {
      if (btn.customId !== "giveaway_join") return;
      if (entry.participants.has(btn.user.id)) {
        await btn.reply({ content: "You're already entered!", flags: MessageFlags.Ephemeral });
      } else {
        entry.participants.add(btn.user.id);
        await btn.reply({
          content: `✅ You've entered the giveaway for **${prize}**! Good luck!`,
          flags: MessageFlags.Ephemeral,
        });
      }
    });

    collector.on("end", async () => {
      entry.ended = true;
      const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder()
          .setCustomId("giveaway_join")
          .setLabel("🎉 Giveaway Ended")
          .setStyle(ButtonStyle.Secondary)
          .setDisabled(true)
      );

      if (entry.participants.size === 0) {
        await msg.edit({
          embeds: [
            new EmbedBuilder()
              .setColor(0x95a5a6)
              .setTitle("🎉 GIVEAWAY ENDED")
              .setDescription("No one entered the giveaway.")
              .addFields({ name: "Prize", value: prize })
              .setTimestamp(),
          ],
          components: [disabledRow],
        });
        return;
      }

      const participants = Array.from(entry.participants);
      const shuffled = participants.sort(() => Math.random() - 0.5);
      const winners = shuffled.slice(0, Math.min(winnerCount, participants.size));
      const winnerMentions = winners.map((id) => `<@${id}>`).join(", ");

      await msg.edit({
        embeds: [
          new EmbedBuilder()
            .setColor(0x2ecc71)
            .setTitle("🎉 GIVEAWAY ENDED!")
            .addFields(
              { name: "Prize", value: `**${prize}**`, inline: true },
              { name: "Winner(s)", value: winnerMentions, inline: true }
            )
            .setTimestamp(),
        ],
        components: [disabledRow],
      });

      await (i.channel as TextChannel).send(
        `🎉 Congratulations ${winnerMentions}! You won **${prize}**!`
      );
    });
  }

  // ---------- /purge ----------
  else if (commandName === "purge") {
    const amount = i.options.getInteger("amount", true);
    const targetUser = i.options.getUser("user");
    const channel = i.channel as TextChannel;

    await i.deferReply({ flags: MessageFlags.Ephemeral });

    try {
      let messages = await channel.messages.fetch({ limit: 100 });
      if (targetUser) {
        messages = messages.filter((m) => m.author.id === targetUser.id);
      }
      const toDelete = messages.first(amount);
      const deleted = await channel.bulkDelete(toDelete, true);
      await i.editReply({
        content: `🗑️ Deleted **${deleted.size}** message(s)${targetUser ? ` from ${targetUser.tag}` : ""}.`,
      });
    } catch {
      await i.editReply({
        content: "❌ Failed to delete messages. Messages older than 14 days cannot be bulk-deleted.",
      });
    }
  }

  // ---------- /nuke ----------
  else if (commandName === "nuke") {
    const channel = i.channel as TextChannel;

    await i.deferReply({ flags: MessageFlags.Ephemeral });

    try {
      const position = channel.position;
      const cloned = await channel.clone({ reason: `Channel nuked by ${i.user.tag}` });
      await cloned.setPosition(position);
      await channel.delete(`Nuked by ${i.user.tag}`);
      await cloned.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0xe74c3c)
            .setTitle("💥 Channel Nuked")
            .setDescription("This channel has been nuked by an administrator.")
            .setTimestamp(),
        ],
      });
    } catch {
      await i.editReply({ content: "❌ Failed to nuke the channel. Check my permissions." });
    }
  }
});

client.on(Events.Error, (err) => console.error("Discord client error:", err));

client.login(process.env.DISCORD_TOKEN);
