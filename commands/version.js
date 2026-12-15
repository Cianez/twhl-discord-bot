import { memberHasAllRoles, runShellCommand } from '../lib.js';

export const name = 'version';
export const description = 'Get the bot\'s current version (git commit)';
export const hidden = true;

/**
 * @param {import('discord.js').Message} message
 * @param {Array<string>} _args
 */
export async function execute(message, _args) {
    const channel = message.channel;
    if (!channel.isSendable() || channel.isDMBased()) return;
    if (channel.name !== 'bot-testing-channel') return;
    if (!message.member || !memberHasAllRoles(message.member, ['Admins'])) return;
    if (message.member.id !== '130279066451312640') return; // Go away everyone else

    // try and get the version, if we can
    let version;
    try {
        version = await runShellCommand('git log -1 --pretty=format:"`%h` (<t:%ct:R>) - *%s*"');
    } catch (e) {
        version = e + '';
    }
    await channel.send(`Version: ${version}`);
}