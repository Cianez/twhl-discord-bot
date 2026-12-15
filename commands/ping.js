import { chooseBiased, delay, logError } from '../lib.js';

const cooldown = 1000 * 60 * 10; // 10 minutes
let lastRun = 0;
let annoyanceLevel = -2;

export const name = 'ping';
export const description = 'Ping!';

/**
 * @param {import('discord.js').Message} message 
 * @param {Array<string>} args 
 * @param {import('../types/globals').botClient} bot
 */
export function execute(message, args, bot) {
    if (bot.silenced === true) return;
    if (!message.channel.isSendable()) return;

    const now = +new Date();
    const nextAllowedRun = lastRun + cooldown;
    if (nextAllowedRun > now) {
        annoyanceLevel++;
        if (annoyanceLevel >= 0 && message.member) {
            const seconds = timeoutSeconds(annoyanceLevel);
            timeoutMember(bot, message, seconds);
        } else if (annoyanceLevel == -1) {
            message.channel.send(`Do not spam the ping command. Final warning.`);
        }
        message.delete();
        return;
    }
    lastRun = now;
    annoyanceLevel = -2;

    const pong = chooseBiased(pongs);
    pong.call(null, message, args, bot);
}

/** @type {Array<(message : import('discord.js').Message, args? : Array<string>, bot? : import('../types/globals').botClient) => void>} */
const pongs = [
    /** @param {import('discord.js').Message} message */
    message => {
        if (message.channel.isSendable()) message.channel.send('Pong!');
    },
    /** @param {import('discord.js').Message} message */
    message => {
        if (message.channel.isSendable()) message.channel.send('Stop pinging me!');
    },
    /** @param {import('discord.js').Message} message */
    async (message) => {
        if (!message.channel.isSendable()) return;

        const progress = ['🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴'];
        const msg = await message.channel.send('Analysing.');
        await delay(1000);
        await msg.edit('Analysing..');
        await delay(1000);
        await msg.edit('Analysing...');
        await delay(1000);
        for (let i = 0; i <= 10; i++) {
            if (i < 10) progress[i] = '🟡';
            const bar = progress.join('');
            const txt = `Ping abuse detected! Banning <@${message.author.id}>: ${bar} ${i * 10}% complete`;
            await msg.edit(txt);
            await delay(2000);
            progress[i] = '🟢';
        }
        await msg.edit('Ban failed. Reverting to default behaviour.');
        await delay(2000);
        await msg.delete();
        await message.channel.send('Pong!');
    }
];

/**
 * 0  => 00:03:00
 * 1  => 00:09:00
 * 2  => 00:27:00
 * 3  => 01:21:00
 * 4  => 04:03:00
 * 5+ => 12:09:00
 * 
 * @param {number} level
 */
function timeoutSeconds(level) {
    return Math.round(3 * 60 * Math.pow(3, Math.min(level, 5)));
}

/**
 * @param {import('../types/globals').botClient} bot
 * @param {import('discord.js').Message} message
 * @param {number} seconds
 */
async function timeoutMember(bot, message, seconds) {
    if (!message.member) return;
    try {
        await message.member.timeout(seconds * 1000, 'Bot abuse');
        if (message.channel.isSendable()) message.channel.send(`Ping spam detected. ${message.member} has been timed out for ${seconds} seconds.`);
    } catch (e) {
        logError(bot, 'user timeout', e);
    }
}