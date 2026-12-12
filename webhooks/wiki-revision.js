import { Attachment, AttachmentBuilder, ChannelType, EmbedBuilder } from 'discord.js';
import { getChannelWebhook, truncateText } from '../lib.js';
import { hydrateWikiRevision } from '../types/model.hydrate.js';

export const name = 'wiki-revision';

const WIKI_TYPE_PAGE = 1;
const WIKI_TYPE_UPLOAD = 2;
const WIKI_TYPE_CATEGORY = 3;

/**
 * 
 * @param {import('../types/model.types').WikiRevision} revision
 * @param {import('../types/globals').botClient} bot 
 */
export async function execute(request, response, revision, bot) {
    if (
        !hydrateWikiRevision(revision)
        || !revision.user
        || !revision.wiki_object
    ) {
        throw new Error('Invalid body');
    }

    const channelName = 'shoutbox-live';
    const channel = /** @type {import('discord.js').TextChannel | undefined} */ (
        bot.channels.cache.find(x => x.type === ChannelType.GuildText && x.name === channelName)
    );
    if (!channel) throw new Error(`Channel "${channelName}" not found`);

    const avatarUrl = typeof revision.user.avatar_full === 'string' && !!revision.user.avatar_full
        ? revision.user.avatar_full.replaceAll('http://twhl/', 'https://twhl.info/')
        : undefined;

    const text = revision.content_plain.trim();
    const description = truncateText(text, 300);

    let title;
    if (revision.wiki_object.type_id === WIKI_TYPE_UPLOAD) title = `Upload: ${revision.title}`;
    else if (revision.wiki_object.type_id === WIKI_TYPE_CATEGORY) title = `Category: ${revision.title.substring('category:'.length)}`;
    else title = revision.title;

    const embed = new EmbedBuilder()
        .setColor('#e68a27')
        .setTitle(truncateText(title, 128))
        .setURL(`https://twhl.info/wiki/page/${encodeURIComponent(revision.slug)}`)
        .setDescription(description)
        .addFields({ name: 'Edit message', value: revision.message || '*no message*' })
        .setAuthor({ name: `${revision.user.name} @ twhl.info`, iconURL: avatarUrl, url: `https://twhl.info/user/view/${revision.user.id}` })
        .setFooter({ text: `if it's spam please ping the moderators` });

    const lastPostTime = revision.created_at;
    if (!Number.isNaN(lastPostTime)) embed.setTimestamp(lastPostTime);

    channel.send({
        content: `📖 New wiki revision for **${title}**!`,
        embeds: [embed],
        allowedMentions: { parse: [] }
    });
};
