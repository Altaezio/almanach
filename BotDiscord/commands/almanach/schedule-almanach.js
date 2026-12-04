const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const almanachScheduler = require('../../almanachScheduler.js');
const guildData = require('../../guildData.js');

module.exports = {
    category: 'almanach',
    data: new SlashCommandBuilder()
        .setName('schedule-almanach')
        .setDescription('Schedule the almanach'),
    async execute(interaction) {
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        try {
            if (almanachScheduler.ScheduleAlmanach(interaction.client, guildData.getGuildId(), guildData.getSettings().almanach)) {
                await interaction.editReply({ content: 'Almanach scheduled.' });
            }
            else {
                await interaction.editReply({ content: 'Almanach already scheduled.' });
            }
        }
        catch (error) {
            console.error(`[${new Date().toLocaleString('fr-FR')}]: Almanach not scheduled because of error:\n${error}`);
            await interaction.editReply({ content: `Almanach not scheduled because of error:\n${error}` });
        }
    },
};