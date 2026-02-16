import { Request, Response } from 'express';
import { GetActiveChatsUseCase } from '../use-cases/message/GetActiveChatsUseCase';
import { container } from 'tsyringe';

export class MessageController {
  static async getActiveChats(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const useCase = container.resolve(GetActiveChatsUseCase);
      const chats = await useCase.execute(userId);
      res.status(200).json({ data: { chats } });
    } catch (error) {
      res.status(500).json({ error: 'Error al obtener chats activos', details: error.message });
    }
  }
}
