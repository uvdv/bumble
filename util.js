const {
  EmbedBuilder
} = require("discord.js");

// alternating embed colors
let yellowToggle = true;

// ======================
// EMBED SYSTEM
// ======================

function beeEmbed(title, description) {

  const color =
    yellowToggle
      ? "#F7E7A9"
      : "#111111";

  yellowToggle = !yellowToggle;

  return new EmbedBuilder()
    .setTitle(`🐝 ${title}`)
    .setDescription(description)
    .setColor(color)
    .setFooter({
      text: "Bumble • bee powered"
    })
    .setTimestamp();
}

// ======================
// VARIABLES
// ======================

function applyVariables(text, message) {

  const botCount =
    message.guild.members.cache.filter(
      m => m.user.bot
    ).size;

  return text

    .replaceAll(
      "{servername}",
      message.guild.name
    )

    .replaceAll(
      "{user}",
      `<@${message.author.id}>`
    )

    .replaceAll(
      "{messageid}",
      message.id
    )

    .replaceAll(
      "{userid}",
      message.author.id
    )

    .replaceAll(
      "{membercount}",
      message.guild.memberCount
    )

    .replaceAll(
      "{botcount}",
      botCount
    );
}

// ======================
// WITTY RESPONSES
// ======================

const wittyReplies = [

  "the hive has reviewed your message 🐝",

  "bee honest… what was that 🐝",

  "buzz buzz… understood probably 🐝",

  "I converted your message into pollen 🐝",

  "that had concerning energy 🐝",

  "the bees are discussing this intensely 🐝",

  "I asked the queen bee. she sighed 🐝",

  "this message was certified hive-grade 🐝",

  "bzzzt… dramatic but acceptable 🐝",

  "the pollen archives will remember this 🐝"

];

function randomBeeReply() {

  return wittyReplies[
    Math.floor(
      Math.random() *
      wittyReplies.length
    )
  ];
}

// ======================
// STATUS FRAMES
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

module.exports = {
  beeEmbed,
  applyVariables,
  randomBeeReply,
  statusFrames
};