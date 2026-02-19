import {
  PushDeviceToken,
  PushTokenRepository,
  RegisterPushTokenInput,
} from "application/ports/PushTokenRepository";

export class InMemoryPushTokenRepository implements PushTokenRepository {
  private readonly tokens = new Map<string, PushDeviceToken[]>();

  async upsert(input: RegisterPushTokenInput): Promise<void> {
    const userTokens = this.tokens.get(input.userId) ?? [];
    const now = new Date();
    const existingIndex = userTokens.findIndex((item) => item.token === input.token);

    if (existingIndex >= 0) {
      userTokens[existingIndex] = {
        ...userTokens[existingIndex],
        platform: input.platform ?? "unknown",
        deviceId: input.deviceId,
        enabled: true,
        updatedAt: now,
        lastSeenAt: now,
      };
    } else {
      userTokens.push({
        token: input.token,
        userId: input.userId,
        platform: input.platform ?? "unknown",
        deviceId: input.deviceId,
        enabled: true,
        createdAt: now,
        updatedAt: now,
        lastSeenAt: now,
      });
    }

    this.tokens.set(input.userId, userTokens);
  }

  async removeByToken(userId: string, token: string): Promise<void> {
    const userTokens = this.tokens.get(userId) ?? [];
    this.tokens.set(
      userId,
      userTokens.filter((item) => item.token !== token),
    );
  }

  async removeManyByToken(userId: string, tokens: string[]): Promise<void> {
    const toRemove = new Set(tokens);
    const userTokens = this.tokens.get(userId) ?? [];
    this.tokens.set(
      userId,
      userTokens.filter((item) => !toRemove.has(item.token)),
    );
  }

  async findEnabledByUserId(userId: string): Promise<PushDeviceToken[]> {
    return (this.tokens.get(userId) ?? []).filter((item) => item.enabled);
  }
}
