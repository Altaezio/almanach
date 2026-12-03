const fs = require('node:fs');
const { Message } = require('discord.js');
const { almanachDataFiles } = require('./globalSettings.json');
const schedule = require('node-schedule');
const guildData = require('./guildData.js');

module.exports = {
    async ScheduleAlmanach(client, guildId, settings) {
        const almanachJobName = `almanach:${guildId}`;
        if (schedule.scheduledJobs[almanachJobName]) {
            return false;
        }

        const cron = `0 ${settings.messageScheduleHour},${settings.answerScheduleHour} * * *`;

        schedule.scheduleJob(almanachJobName, cron, async function() {
            const almanachScheduler = require('./almanachScheduler.js');
            await guildData.run(guildId, () => almanachScheduler.SendEphemeris(client, settings));
        });
        return true;
    },

    async SendEphemeris(client, settings, forceNew = false) {
        const runningDataPath = guildData.getFilePath('RunningData.json');
        let runningData;
        if (!fs.existsSync(runningDataPath)) {
            runningData = {
                'state': 'startOfDay',
                'lastMessages': [],
            };
        }
        else {
            runningData = JSON.parse(fs.readFileSync(runningDataPath, 'utf8'));
        }

        let dataChanged = false;

        const startExecTime = new Date();

        console.log(`[${startExecTime.toLocaleString('fr-FR')}]: Current state: ${runningData.state}`);

        if (runningData.state != 'startOfDay' || forceNew) {
            let newDay = false;
            if (runningData.lastMessages.length == 0) {
                newDay = true;
            }
            else {
                const lastMessageDate = new Date(runningData.lastMessages[0].date[0]);
                if (lastMessageDate.getDay() != startExecTime.getDay()) {
                    newDay = true;
                }
            }

            if (newDay || forceNew) {
                runningData.state = 'startOfDay';
                dataChanged = true;
                console.log(`[${new Date().toLocaleString('fr-FR')}]: New day!`);
            }
        }


        if (runningData.state == 'startOfDay') {
            const channel = client.channels.cache.get(settings.channelId);
            if (channel === undefined) {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: No channel found with id ${settings.channelId}`);
                return;
            }

            console.log(`[${new Date().toLocaleString('fr-FR')}]: Sending message`);

            const almanachFile = almanachDataFiles[Math.floor(almanachDataFiles.length * Math.random())];
            const almanachData = require(`./data/${almanachFile}`);
            let chosenDay = almanachData.days[Math.floor(almanachData.days.length * Math.random())];
            let alreadyPicked = true;
            let lastMessageData = undefined;
            while (alreadyPicked) {
                alreadyPicked = false;
                lastMessageData = runningData.lastMessages.find(e => e.dayId == chosenDay.id);
                if (lastMessageData !== undefined) {
                    const timeLastPicked = lastMessageData.date[0];
                    const daysSinceLastPicked = (timeLastPicked - startExecTime.getTime()) / (1000 * 60 * 60 * 24);
                    if (daysSinceLastPicked < settings.daysBeforePickableAgain) {
                        chosenDay = almanachData.days[Math.floor(almanachData.days.length * Math.random())];
                        alreadyPicked = true;
                    }
                }
            }
            if (lastMessageData === undefined) {
                lastMessageData = {
                    'file': almanachFile,
                    'dayId': chosenDay.id,
                    'date': [startExecTime.getTime()],
                };
            }
            else {
                console.assert(lastMessageData.file == almanachFile, 'File changed');
                console.assert(lastMessageData.dayId == chosenDay.id, 'Id changed');
                lastMessageData.date.unshift(startExecTime.getTime());
            }

            if (chosenDay.type == 'citation') {
                const lines = chosenDay.text.split('\n');
                lines.forEach((element, index) => {
                    if (element.length > 0) {
                        lines[index] = `> ${element}`;
                    }
                });
                chosenDay.text = lines.join('\n');
                // The citation text is expected to end with a line break.
                chosenDay.text += chosenDay.author;
            }

            runningData.state = 'messageSending';
            this.SaveRunningData(runningData);

            await channel.send(chosenDay.text)
                .then((message) => {
                    lastMessageData.messageId = message.id;
                });
            dataChanged = true;
            runningData.lastMessages.unshift(lastMessageData);
            runningData.state = 'messageSent';

            console.log(`[${new Date().toLocaleString('fr-FR')}]: Message sent`);

            if (chosenDay.type != 'enigma') {
                runningData.state = 'answerSent';
            }
        }
        else if (runningData.state == 'messageSent') {
            const channel = client.channels.cache.get(settings.channelId);
            if (channel === undefined) {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: No channel found with id ${settings.channelId}`);
                return;
            }
            if (runningData.lastMessages.length <= 0) {
                console.error(`[${new Date().toLocaleString('fr-FR')}]: No last message but wanted an anwser`);
                return;
            }

            console.log(`[${new Date().toLocaleString('fr-FR')}]: Sending answer`);

            const todayData = runningData.lastMessages[0];
            const todate = new Date(todayData.date[0]);
            console.assert(startExecTime.getDay() == todate.getDay(), 'not the same day');
            const almanachData = require(`./data/${todayData.file}`);
            today = almanachData.days.find((e) => e.id == todayData.dayId);
            if (today === undefined) {
                console.error(`today of id ${todayData.dayId} not found`);
                return;
            }
            console.assert(today.type == 'enigma', 'not an enigma');

            runningData.state = 'answerSending';
            this.SaveRunningData(runningData);

            const m = await channel.messages.fetch(todayData.messageId);
            if (m instanceof Message) {

                m.reply(`||${today.answer}||`);
            }
            else if (Array.isArray(m)) {
                const message = m.find(e => e.id == todayData.messageId);
                if (message !== undefined) {
                    message.reply(`||${today.answer}||`);
                }
                else {
                    channel.send(`||${today.answer}||`);
                }
            }
            else {
                channel.send(`||${today.answer}||`);
            }
            runningData.state = 'answerSent';
            dataChanged = true;

            console.log(`[${new Date().toLocaleString('fr-FR')}]: Answer sent`);
        }

        if (dataChanged) {
            this.SaveRunningData(runningData);
        }
    },

    SaveRunningData(dataToSave) {
        const runningDataPath = guildData.getFilePath('RunningData.json');
        const dataJson = JSON.stringify(dataToSave, null, 4);
        fs.writeFileSync(runningDataPath, dataJson);

        console.log(`[${new Date().toLocaleString('fr-FR')}]: Data changed saved it`);
    },
};