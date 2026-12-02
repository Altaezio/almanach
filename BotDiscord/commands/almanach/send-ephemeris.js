const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const almanachScheduler = require('../../almanachScheduler');
const guildData = require('../../guildData');

module.exports = {
    category: 'almanach',
    data: new SlashCommandBuilder()
        .setName('send-ephemeris')
        .setDescription('Send an ephemeris or its answer. ⚠ Does interfere with current schedule')
        .addBooleanOption((option) => option
            .setName('force-new')
            .setDescription('Forces to get a new one')),
    async execute(interaction) {
        const forced = interaction.options.getBoolean('force-new') ?? false;
        await guildData.run(guildData.getGuildId(), () => almanachScheduler.SendEphemeris(interaction.client, guildData.getSettings().almanach, forced));
        await interaction.reply({ content: "Ephemeris should be sent, execute again to get answer", flags: MessageFlags.Ephemeral });
    },
};