const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { SendEphemeris } = require('../../almanachScheduler');
const guildData = require('../../guildData');

module.exports = {
    category: 'almanach',
    data: new SlashCommandBuilder()
        .setName('send-ephemeris')
        .setDescription('NOT WORKING'),
    async execute(interaction) {
        // await guildData.run(guildData.getGuildId(), () => SendEphemeris(interaction.client, guildData.getSettings()));
        // await interaction.reply({ content: "Ephemeris should be sent, execute again to get answer", flags: MessageFlags.Ephemeral });
        await interaction.reply({ content: "Read the description", flags: MessageFlags.Ephemeral })
    },
};