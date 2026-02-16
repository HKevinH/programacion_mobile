import { ActiveChatDTO } from '../../dto/ActiveChatDTO';
import { MessageRepository } from '../../../domain/repositories/MessageRepository';

export class GetActiveChatsUseCase {
  constructor(private readonly messageRepo: MessageRepository) {}

  async execute(userId: string): Promise<ActiveChatDTO[]> {
    return this.messageRepo.getActiveChats(userId);
  }
}
