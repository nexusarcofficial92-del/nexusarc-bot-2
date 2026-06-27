export interface GiveawayEntry {
  messageId: string;
  channelId: string;
  guildId: string;
  prize: string;
  winnerCount: number;
  endsAt: number;
  participants: Set<string>;
  ended: boolean;
}

export const giveaways = new Map<string, GiveawayEntry>();
