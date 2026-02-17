import { ActiveChatDTO } from "../../dto/ActiveChatDTO";
import { MessageRepository } from "../../../domain/repositories/MessageRepository";
import { inject, injectable } from "tsyringe";

@injectable()
export class GetActiveChatsUseCase {
  constructor(
    @inject("MessageRepository")
    private readonly messageRepo: MessageRepository,
  ) {}

  async execute(userId: string): Promise<ActiveChatDTO[]> {
    return this.messageRepo.getActiveChats(userId);
  }
}
