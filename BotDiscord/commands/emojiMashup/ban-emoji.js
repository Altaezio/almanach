const path = require('node:path');
const fs = require('node:fs');
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    category: 'emojiMashup',
    data: new SlashCommandBuilder()
        .setName('ban-mashup')
        .setDescription('Ban an emoji from the list')
        .addStringOption((option) => option
            .setName('emoji-to-ban')
            .setDescription('The emoji to ban')
            .setRequired(true)),
    async execute(interaction) {
        const listPath = path.join(__dirname, '..', '..', 'data', 'emojiList.json');
        const emojiList = require(listPath);

        const emojiToBan = interaction.options.getString('emoji-to-ban');

        const isAvailable = emojiList.available.includes(emojiToBan);

        if (isAvailable) {
            emojiList.available = emojiList.available.filter(emoji => emoji !== emojiToBan);
            emojiList.removed.push(emojiToBan);


            const dataJson = JSON.stringify(emojiList, null, 4);
            fs.writeFileSync(listPath, dataJson);

            await interaction.reply({ content: `Emoji ${emojiToBan} banned` });
        }
        else {
            await interaction.reply({ content: `Unable to ban emoji ${emojiToBan}` });
        }
    },
};