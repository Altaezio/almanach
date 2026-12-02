const { Events } = require('discord.js');
const guildData = require('../guildData.js');
const { ScheduleAlmanach } = require('../almanachScheduler.js');
const { ScheduleEmojiMashup } = require('../emojiMashup.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log(`Ready! logged in as ${client.user.tag}`);
        for (const guild of client.guilds.cache.values()) {
            guildData.run(guild.id, () => {
                const settings = guildData.getSettings();

                if (settings.almanach.doSchedule) {
                    try {
                        if (ScheduleAlmanach(client, guild.id, settings.almanach)) {
                            console.log('Almanach scheduled.');
                        }
                        else {
                            console.log('Almanach already scheduled.');
                        }
                    }
                    catch (error) {
                        console.log(`Almanach not scheduled because of error:\n${error}`);
                    }
                }
                if (settings.mashup.doSchedule) {
                    try {
                        if (ScheduleEmojiMashup(client, guild.id, settings.mashup)) {
                            console.log('Emoji Mashup scheduled.');
                        }
                        else {
                            console.log('Emoji Mashup already scheduled.');
                        }
                    }
                    catch (error) {
                        console.log(`Emoji Mashup not scheduled because of error:\n${error}`);
                    }
                }
            });
        }

    },
};