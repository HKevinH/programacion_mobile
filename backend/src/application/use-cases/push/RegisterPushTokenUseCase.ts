import { inject, injectable } from "tsyringe";
import {
  PushTokenRepository,
  RegisterPushTokenInput,
} from "application/ports/PushTokenRepository";

@injectable()
export class RegisterPushTokenUseCase {
  constructor(
    @inject("PushTokenRepository")
    private readonly pushTokenRepository: PushTokenRepository,
  ) {}

  async execute(input: RegisterPushTokenInput): Promise<void> {
    const normalizedToken = input.token.trim();
    if (!normalizedToken) {
      throw new Error("Push token is required");
    }

    await this.pushTokenRepository.upsert({
      ...input,
      token: normalizedToken,
    });
  }
}
