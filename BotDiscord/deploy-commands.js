const { REST, Routes } = require('discord.js');
const { clientId, guildId, token } = require('./config.json');
const fs = require('node:fs');
const path = require('node:path');

const deploymentMode = process.argv[2];
if (!['--guild', '--global'].includes(deploymentMode) || process.argv.length !== 3) {
    console.error('Usage: node deploy-commands.js --guild | --global');
    process.exitCode = 1;
    return;
}

const commands = [];
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            commands.push(command.data.toJSON());
        }
        else {
            console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
        }
    }
}

const rest = new REST().setToken(token);

(async () => {
    try {
        if (deploymentMode === '--guild') {
            const data = await rest.put(
                Routes.applicationGuildCommands(clientId, guildId),
                { body: commands },
            );
            console.log(`Registered ${data.length} command(s) in the test guild ${guildId}.`);

            await rest.put(Routes.applicationCommands(clientId), { body: [] });
            console.log('Cleared global commands to avoid duplicates in the test guild.');
        }
        else {
            const data = await rest.put(
                Routes.applicationCommands(clientId),
                { body: commands },
            );
            console.log(`Registered ${data.length} global command(s).`);
        }
    }
    catch (error) {
        console.error(`Failed to deploy ${deploymentMode} commands:`, error);
        process.exitCode = 1;
    }
})();
