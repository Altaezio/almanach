const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const emojiMashup = require('../../emojiMashup.js');

module.exports = {
    category: 'emojiMashup',
    data: new SlashCommandBuilder()
        .setName('send-mashup')
        .setDescription('Gives a new emoji mashup')
        .addIntegerOption((option) => option
            .setName('number')
            .setDescription('Number of emojis to mashup')
            .setMinValue(1)
            .setMaxValue(5)),
    async execute(interaction) {

        const number = interaction.options.getInteger('number') ?? 2;

        const mashup = emojiMashup.GetEmojiMashup(number);
        await interaction.reply({ content: mashup });
    },
};