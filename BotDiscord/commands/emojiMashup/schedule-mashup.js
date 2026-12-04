const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const emojiMashup = require('../../emojiMashup.js');
const guildData = require('../../guildData.js');

module.exports = {
    category: 'emojiMashup',
    data: new SlashCommandBuilder()
        .setName('schedule-mashup')
        .setDescription('Schedule the emoji mashup'),
    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        try {
            if (emojiMashup.ScheduleEmojiMashup(interaction.client, guildData.getGuildId(), guildData.getSettings().mashup)) {
                await interaction.editReply({ content: 'Emoji Mashup scheduled.' });
            }
            else {
                await interaction.editReply({ content: 'Emoji Mashup already scheduled.' });
            }
        }
        catch (error) {
            console.error(`[${new Date().toLocaleString('fr-FR')}]: Mashup not scheduled because of error:\n${error}`);
            await interaction.editReply({ content: `Emoji Mashup not scheduled because of error:\n${error}` });
        }
    },
};