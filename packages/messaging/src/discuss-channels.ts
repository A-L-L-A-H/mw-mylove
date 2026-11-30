export interface DiscussChannel {
  readonly id: string;
  readonly name: string;
  readonly memberIds: readonly string[];
}

export class DiscussChannelRegistry {
  private readonly channels = new Map<string, DiscussChannel>();

  create(channel: DiscussChannel): DiscussChannel {
    this.channels.set(channel.id, channel);
    return channel;
  }

  addMember(channelId: string, userId: string): DiscussChannel {
    const channel = this.channels.get(channelId);
    if (!channel) {
      throw new Error(`Channel '${channelId}' not found`);
    }
    if (channel.memberIds.includes(userId)) {
      return channel;
    }
    const updated: DiscussChannel = {
      ...channel,
      memberIds: [...channel.memberIds, userId],
    };
    this.channels.set(channelId, updated);
    return updated;
  }

  listForUser(userId: string): readonly DiscussChannel[] {
    return [...this.channels.values()].filter((c) =>
      c.memberIds.includes(userId),
    );
  }
}
