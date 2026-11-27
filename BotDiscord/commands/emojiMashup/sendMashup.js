const { SlashCommandBuilder, MessageFlags } = require('discord.js');

module.exports = {
    category: 'emojiMashup',
    data: new SlashCommandBuilder()
        .setName('sendMashup')
        .setDescription('Gives a new emoji mashup'),
    async execute(interaction) {
        const mashup = emojiMashup.GetEmojiMashup();
        await interaction.reply({ content: mashup });
    },
};