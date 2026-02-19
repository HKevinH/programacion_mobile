import { inject, injectable } from "tsyringe";
import { PushTokenRepository } from "application/ports/PushTokenRepository";

@injectable()
export class UnregisterPushTokenUseCase {
  constructor(
    @inject("PushTokenRepository")
    private readonly pushTokenRepository: PushTokenRepository,
  ) {}

  async execute(userId: string, token: string): Promise<void> {
    const normalizedToken = token.trim();
    if (!normalizedToken) {
      throw new Error("Push token is required");
    }

    await this.pushTokenRepository.removeByToken(userId, normalizedToken);
  }
}
