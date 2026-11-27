const { emojiMashupChannelId } = require('./config.json');
const schedule = require('node-schedule');
const { mashupSettings } = require('./settings.json');

module.exports = {
    ScheduleEmojiMashup() {
        schedule.scheduleJob('0 10 * * 6', async function () {
            const channel = client.channels.cache.get(emojiMashupChannelId);
            if (channel === undefined) {
                return;
            }
            const mashup = this.GetEmojiMashup();
            console.log('[' + new Date().toLocaleString('fr-FR') + ']: Sending emoji mashup: ' + mashup);
            await channel.send(mashup);
        });
    },
    GetEmojiMashup() {
        const emojiList = require('./data/emojiList.json');
        let mashup = '';
        for (let i = 0; i < mashupSettings.numberOfEmojis; i++) {
            mashup += emojiList[Math.floor(Math.random() * emojiList.length)];
        }
        return mashup;
    }
}