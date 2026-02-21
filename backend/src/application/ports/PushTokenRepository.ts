export interface PushDeviceToken {
  token: string;
  userId: string;
  platform: "ios" | "android" | "web" | "unknown";
  deviceId?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastSeenAt: Date;
}

export interface RegisterPushTokenInput {
  userId: string;
  token: string;
  platform?: "ios" | "android" | "web" | "unknown";
  deviceId?: string;
}

export interface PushTokenRepository {
  upsert(input: RegisterPushTokenInput): Promise<void>;
  removeByToken(userId: string, token: string): Promise<void>;
  removeManyByToken(userId: string, tokens: string[]): Promise<void>;
  findEnabledByUserId(userId: string): Promise<PushDeviceToken[]>;
}
