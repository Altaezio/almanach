const { Events, MessageFlags } = require('discord.js');

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isChatInputCommand()) {
            return;
        }

        const guildData = require('../guildData.js');
        if (!interaction.guildId) {
            if (interaction.isRepliable()) {
                await interaction.reply({ content: 'This command can only be used in a Discord server.', flags: MessageFlags.Ephemeral });
            }
            return;
        }

        return guildData.run(interaction.guildId, async () => {
            const command = interaction.client.commands.get(interaction.commandName);

            if (!command) {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: No command matching ${interaction.commandName} was found.`);
                return;
            }

            try {
                await command.execute(interaction);
            }
            catch (error) {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: Error while executing command:\n${error}`);
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral });
                }
                else {
                    await interaction.reply({ content: 'There was an error while executing this command!', flags: MessageFlags.Ephemeral });
                }
            }
        });
    },
};
