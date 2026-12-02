const { AsyncLocalStorage } = require('node:async_hooks');
const fs = require('node:fs');
const path = require('node:path');

const guildContext = new AsyncLocalStorage();
const dataRoot = path.join(__dirname, 'data');
const guildsRoot = path.join(dataRoot, 'guilds');
const defaultSettings = require('./defaultSettings.json');

function getGuildId() {
    const context = guildContext.getStore();
    const guildId = context && typeof context === 'object' ? context.guildId : context;
    if (!guildId) {
        throw new Error('Guild data accessed outside a Discord guild context');
    }
    return guildId;
}

function getGuildDirectory(guildId = getGuildId()) {
    if (!/^\d+$/.test(guildId)) {
        throw new Error(`Invalid Discord guild ID: ${guildId}`);
    }
    const context = guildContext.getStore();
    if (context && typeof context === 'object' && context.guildId === guildId) {
        return context.directory;
    }
    return path.join(guildsRoot, guildId);
}

function ensureGuildData(guildId = getGuildId(), guildDirectory = getGuildDirectory(guildId)) {
    if (!/^\d+$/.test(guildId)) {
        throw new Error(`Invalid Discord guild ID: ${guildId}`);
    }
    fs.mkdirSync(guildDirectory, { recursive: true });

    const settingsPath = path.join(guildDirectory, 'settings.json');
    if (!fs.existsSync(settingsPath)) {
        const settings = structuredClone(defaultSettings);
        fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 4));
    }

    return guildDirectory;
}

module.exports = {
    run(guildId, callback) {
        if (!guildId) {
            throw new Error('This command can only be used in a Discord server');
        }
        const currentContext = guildContext.getStore();
        const directory = currentContext && typeof currentContext === 'object' &&
            currentContext.guildId === guildId
            ? currentContext.directory
            : path.join(guildsRoot, guildId);
        ensureGuildData(guildId, directory);
        return guildContext.run({ guildId, directory }, callback);
    },

    getGuildId,

    getDataContextKey() {
        return getGuildDirectory();
    },

    getFilePath(filename) {
        return path.join(ensureGuildData(), filename);
    },

    getSettings() {
        const guildSettingsPath = this.getFilePath('settings.json');
        return JSON.parse(fs.readFileSync(guildSettingsPath, 'utf8'));
    },
};
