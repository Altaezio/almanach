const schedule = require('node-schedule');

module.exports = {
    ScheduleEmojiMashup(client, guildId, settings) {
        const emojiMashupJobName = `emojiMashup:${guildId}`;
        if (schedule.scheduledJobs[emojiMashupJobName]) {
            return false;
        }

        const cron = `0 ${settings.messageScheduleHour} * * ${settings.messageScheduleDay}`;

        schedule.scheduleJob(emojiMashupJobName, cron, async function() {
            const channel = client.channels.cache.get(settings.channelId);
            if (channel === undefined) {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: No channel found with id ${settings.channelId}`);
                return;
            }
            const mashupScheduler = require('./emojiMashup.js');
            const mashup = mashupScheduler.GetEmojiMashup(settings.numberOfEmojis);
            console.log(`[${new Date().toLocaleString('fr-FR')}]: Sending emoji mashup: ${mashup}`);

            const role = channel.guild?.roles?.cache?.find(r =>
                typeof r.name === 'string' && r.name.toLowerCase() === 'esthète',
            );
            if (role) {
                await channel.send(`<@&${role.id}> New mashup!!`);
            }
            else {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: No role found`);
            }

            await channel.send(mashup);
        });
        return true;
    },
    GetEmojiMashup(numberOfEmojis) {
        const emojiList = require('./data/emojiList.json');
        let mashup = '';
        for (let i = 0; i < numberOfEmojis; i++) {
            mashup += emojiList.available[Math.floor(Math.random() * emojiList.available.length)];
        }
        return mashup;
    },
};