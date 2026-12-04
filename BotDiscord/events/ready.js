const { Events } = require('discord.js');
const guildData = require('../guildData.js');
const { ScheduleAlmanach } = require('../almanachScheduler.js');
const { ScheduleEmojiMashup } = require('../emojiMashup.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log(`[${new Date().toLocaleString('fr-FR')}]: Ready! logged in as ${client.user.tag}`);
        for (const guild of client.guilds.cache.values()) {
            guildData.run(guild.id, () => {
                const settings = guildData.getSettings();

                if (settings.almanach.doSchedule) {
                    try {
                        if (ScheduleAlmanach(client, guild.id, settings.almanach)) {
                            console.log(`[${new Date().toLocaleString('fr-FR')}]: Almanach scheduled.`);
                        }
                        else {
                            console.log(`[${new Date().toLocaleString('fr-FR')}]: Almanach already scheduled.`);
                        }
                    }
                    catch (error) {
                        console.error(`[${new Date().toLocaleString('fr-FR')}]: Almanach not scheduled because of error:\n${error}`);
                    }
                }
                if (settings.mashup.doSchedule) {
                    try {
                        if (ScheduleEmojiMashup(client, guild.id, settings.mashup)) {
                            console.log(`[${new Date().toLocaleString('fr-FR')}]: Emoji Mashup scheduled.`);
                        }
                        else {
                            console.log(`[${new Date().toLocaleString('fr-FR')}]: Emoji Mashup already scheduled.`);
                        }
                    }
                    catch (error) {
                        console.error(`[${new Date().toLocaleString('fr-FR')}]: Emoji Mashup not scheduled because of error:\n${error}`);
                    }
                }
            });
        }

    },
};