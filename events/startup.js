import { ActivityType } from 'discord.js';
import { runShellCommand } from '../lib.js';

export const name = 'startup';

/**
 * @param {import('../types/globals').botClient} bot 
 */
export function register(bot) {
    // Whenever the bot is ready
    bot.on('clientReady', () => {
        if (!bot.isReady()) return;

        bot.logger.info('Connected');
        bot.logger.info('Logged in as: ');
        bot.logger.info(bot.user.username + ' - (' + bot.user.id + ')');

        bot.user.setActivity({
            name: 'Browsing TWHL.info',
            state: 'Browsing TWHL.info',
            type: ActivityType.Custom,
            url: 'https://twhl.info'
        });

        startupMessage(bot);
    });
}

/**
 * @param {import('../types/globals').botClient} bot 
 */
async function startupMessage(bot) {

    // try and get the version, if we can
    let message = 'Hello, world!';
    try {
        const version = await runShellCommand("git log -1 --pretty=format:'`%h` (<t:%ct:R>)'");
        message += ` Version: ${version}`;
    } catch {
        // nothing
    }

    // send a startup message to the bot channel
    bot.guilds.cache.forEach(guild => {
        try {
            const channel = guild.channels.cache.find(ch => ch.name === 'bot-testing-channel');
            if (channel && channel.isSendable()) {
                channel.send(message);
            }
        } catch {
            // nothing
        }
    });
}