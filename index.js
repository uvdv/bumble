// index.js
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ActivityType
} = require("discord.js");

const sqlite3 = require("sqlite3").verbose();

// ======================
// DATABASE
// ======================

const db = new sqlite3.Database("./database.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS autoresponders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      phrase TEXT,
      response TEXT
    )
  `);
});

// ======================
// CLIENT
// ======================

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

// ======================
// STATUS ANIMATION
// ======================

const statusFrames = [
  "🐝",
  "🐝 - -",
  "🐝 - - - -",
  "🐝 - - - - - B",
  "🐝 - - - B U",
  "🐝 - - B U M",
  "🐝 - B U M B",
  "🐝 B U M B L",
  "🐝 B U M B L E"
];

function startStatusAnimation() {
  let i = 0;

  setInterval(() => {
    client.user.setPresence({
      activities: [
        {
          name: statusFrames[i],
          type: ActivityType.Custom
        }
      ],
      status: "online"
    });

    i = (i + 1) % statusFrames.length;
  }, 3000);
}

// ======================
// EMBED COLORS
// ======================

let yellowToggle = true;

function beeEmbed(title, description) {
  const color = yellowToggle ? "#F7E7A9" : "#111111";

  yellowToggle = !yellowToggle;

  return new EmbedBuilder()
    .setTitle(`🐝 ${title}`)
    .setDescription(description)
    .setColor(color)
    .setFooter({
      text: "Bumble • bee powered"
    });
}

// ======================
// VARIABLES
// ======================

function applyVariables(text, message) {
  const botCount = message.guild.members.cache.filter(
    m => m.user.bot
  ).size;

  return text
    .replaceAll("{servername}", message.guild.name)
    .replaceAll("{user}", `<@${message.author.id}>`)
    .replaceAll("{messageid}", message.id)
    .replaceAll("{userid}", message.author.id)
    .replaceAll("{membercount}", message.guild.memberCount)
    .replaceAll("{botcount}", botCount);
}

// ======================
// WITTY REPLIES
// ======================

const wittyReplies = [
  "the hive has reviewed your message 🐝",
  "bee honest… what was that 🐝",
  "buzz buzz… understood probably 🐝",
  "I converted your message into pollen 🐝",
  "that had concerning energy 🐝",
  "the bees are discussing this intensely 🐝",
  "I asked the queen bee. she sighed 🐝"
];

// ======================
// READY
// ======================

client.once("ready", () => {
  console.log(`🐝 Bumble online as ${client.user.tag}`);

  startStatusAnimation();
});

// ======================
// MESSAGE EVENT
// ======================

client.on("messageCreate", async (message) => {

  if (message.author.bot) return;

  // random witty replies
  if (Math.random() < 0.10) {
    message.reply(
      `🐝 ${
        wittyReplies[
          Math.floor(Math.random() * wittyReplies.length)
        ]
      }`
    ).catch(() => {});
  }

  // ======================
  // AUTORESPONDERS
  // ======================

  db.all(
    "SELECT * FROM autoresponders",
    [],
    async (err, rows) => {

      if (err) return;

      for (const row of rows) {

        if (
          message.content
            .toLowerCase()
            .includes(row.phrase.toLowerCase())
        ) {

          let response = applyVariables(
            row.response,
            message
          );

          // {delete}
          if (response.includes("{delete}")) {

            await message.delete().catch(() => {});

            response = response.replace(
              "{delete}",
              ""
            );
          }

          // {delete:[messageid]}
          const deleteRegex =
            /\{delete:(.*?)\}/;

          const match =
            response.match(deleteRegex);

          if (match) {

            const targetId = match[1];

            try {

              const target =
                await message.channel.messages.fetch(
                  targetId
                );

              await target.delete();

            } catch {}

            response =
              response.replace(match[0], "");
          }

          const embed = beeEmbed(
            "Autoresponder",
            response
          );

          return message.channel.send({
            embeds: [embed]
          });
        }
      }
    }
  );

  // ======================
  // COMMANDS
  // ======================

  if (!message.content.startsWith(">")) return;

  const args =
    message.content
      .slice(1)
      .trim()
      .split(/ +/);

  const command =
    args.shift().toLowerCase();

  const ownerOnly =
    message.author.id === process.env.OWNER_ID;

  // ======================
  // >b-ar
  // ======================

  if (command === "b-ar") {

    if (!ownerOnly) return;

    const phrase = args.shift();

    const response = args.join(" ");

    if (!phrase || !response) {

      return message.channel.send({
        embeds: [
          beeEmbed(
            "Usage",
            "`>b-ar <phrase> <response>`"
          )
        ]
      });
    }

    db.run(
      "INSERT INTO autoresponders (phrase, response) VALUES (?, ?)",
      [phrase, response]
    );

    return message.channel.send({
      embeds: [
        beeEmbed(
          "Autoresponder Added",
          `Trigger: \`${phrase}\`\nSaved successfully 🐝`
        )
      ]
    });
  }

  // ======================
  // >b-edit
  // ======================

  if (command === "b-edit") {

    if (!ownerOnly) return;

    const row =
      new ActionRowBuilder()
        .addComponents(

          new ButtonBuilder()
            .setCustomId("avatar")
            .setLabel("Avatar")
            .setStyle(ButtonStyle.Primary),

          new ButtonBuilder()
            .setCustomId("nickname")
            .setLabel("Nickname")
            .setStyle(ButtonStyle.Secondary)
        );

    return message.channel.send({
      embeds: [
        beeEmbed(
          "Customization",
          "Choose what to edit 🐝"
        )
      ],
      components: [row]
    });
  }

  // ======================
  // >ping
  // ======================

  if (command === "ping") {

    return message.channel.send({
      embeds: [
        beeEmbed(
          "Pong",
          `🏓 ${client.ws.ping}ms`
        )
      ]
    });
  }

});

// ======================
// BUTTONS
// ======================

client.on(
  "interactionCreate",
  async (interaction) => {

    if (!interaction.isButton()) return;

    if (
      interaction.user.id !==
      process.env.OWNER_ID
    ) {

      return interaction.reply({
        content:
          "🐝 owner only",
        ephemeral: true
      });
    }

    // ======================
    // AVATAR
    // ======================

    if (
      interaction.customId ===
      "avatar"
    ) {

      await interaction.reply({
        content:
          "send an image within 60 seconds 🐝",
        ephemeral: true
      });

      const filter = m =>
        m.author.id ===
          interaction.user.id &&
        m.attachments.size > 0;

      const collected =
        await interaction.channel.awaitMessages({
          filter,
          max: 1,
          time: 60000
        });

      if (!collected.size) return;

      const attachment =
        collected.first()
          .attachments.first();

      await client.user.setAvatar(
        attachment.url
      );

      return interaction.channel.send({
        embeds: [
          beeEmbed(
            "Avatar Updated",
            "new bee look applied 🐝"
          )
        ]
      });
    }

    // ======================
    // NICKNAME
    // ======================

    if (
      interaction.customId ===
      "nickname"
    ) {

      await interaction.reply({
        content:
          "send the new nickname 🐝",
        ephemeral: true
      });

      const filter = m =>
        m.author.id ===
        interaction.user.id;

      const collected =
        await interaction.channel.awaitMessages({
          filter,
          max: 1,
          time: 60000
        });

      if (!collected.size) return;

      const nickname =
        collected.first().content;

      for (const guild of client.guilds.cache.values()) {

        try {

          await guild.members.me.setNickname(
            nickname
          );

        } catch {}
      }

      return interaction.channel.send({
        embeds: [
          beeEmbed(
            "Nickname Updated",
            `new nickname: \`${nickname}\` 🐝`
          )
        ]
      });
    }
  }
);

// ======================
// LOGIN
// ======================

client.login(process.env.TOKEN);