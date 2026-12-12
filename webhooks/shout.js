import { ChannelType } from 'discord.js';
import { getChannelWebhook } from '../lib.js';
import { hydrateShout } from '../types/model.hydrate.js';

export const name = 'shout';

/**
 * 
 * @param {import('../types/model.types').Shout} shout 
 * @param {import('../types/globals').botClient} bot 
 */
export async function execute(request, response, shout, bot) {
    // validate shout content
    if (
        !hydrateShout(shout)
        || !shout.user
    ) {
        throw new Error('Invalid body');
    }

    // get or create the discord webhook
    const channelName = 'shoutbox-live';
    const channel = /** @type {import('discord.js').TextChannel | undefined} */ (
        bot.channels.cache.find(x => x.type === ChannelType.GuildText && x.name === channelName)
    );
    if (!channel) throw new Error(`Channel "${channelName}" not found`);

    const hook = await getChannelWebhook(channel);
    if (!hook) throw new Error('Failed to get or create webhook');

    const avatarUrl = typeof shout.user.avatar_full === 'string' && !!shout.user.avatar_full
        ? shout.user.avatar_full.replaceAll('http://twhl/', 'https://twhl.info/')
        : undefined;

    hook.send({
        username: `${shout.user.name} 🗣️📦 via TWHL Shoutbox`,
        avatarURL: avatarUrl,
        content: shout.content,
        allowedMentions: { parse: [] }
    });
};
