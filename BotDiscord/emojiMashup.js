const schedule = require('node-schedule');

module.exports = {
    ScheduleEmojiMashup(client, guildId, settings) {
		const emojiMashupJobName = `emojiMashup:${guildId}`;
		if (schedule.scheduledJobs[emojiMashupJobName])
			return false;

        const cron = `0 ${settings.messageScheduleHour} * * ${settings.messageScheduleDay}`

        schedule.scheduleJob(emojiMashupJobName, cron, async function () {
            const channel = client.channels.cache.get(settings.channelId);
            if (channel === undefined) {
                return;
            }
            const mashup = this.GetEmojiMashup(settings.numberOfEmojis);
            console.log('[' + new Date().toLocaleString('fr-FR') + ']: Sending emoji mashup: ' + mashup);
            await channel.send(mashup);
        });
        return true;
    },
    GetEmojiMashup(numberOfEmojis) {
        const emojiList = require('./data/emojiList.json');
        let mashup = '';
        for (let i = 0; i < numberOfEmojis; i++) {
            mashup += emojiList[Math.floor(Math.random() * emojiList.length)];
        }
        return mashup;
    }
}