import { Component, OnInit } from '@angular/core';
import { ChatState } from '../../state/chat.state';
import { Message } from '../../../domain/entities/message.entity';
import { ToastController } from '@ionic/angular';
import { Friend } from 'src/app/features/friends/domain/entities/friend.entity';
import { MessageRepository } from '../../../domain/repositories/message.repository';

@Component({
    selector: 'app-chats-list',
    templateUrl: './chats-list.page.html',
    styleUrls: ['./chats-list.page.scss'],
    standalone: false,
})
export class ChatsListPage implements OnInit {
    chats: { friend: Friend; lastMessage: Message; unreadCount: number }[] = [];

    constructor(
        private readonly chatState: ChatState,
        private readonly toastController: ToastController,
        private readonly messageRepo: MessageRepository
    ) { }

    ngOnInit(): void {
        this.loadChats();
        this.chatState.messages$.subscribe(messages => {
            // Actualizar chats, indicador de no leído, etc.
            if (messages.length > 0) {
                const lastMsg = messages[messages.length - 1];
                if (!lastMsg.read && lastMsg.receiverId === this.getCurrentUserId()) {
                    this.showNewMessageToast(lastMsg);
                }
                this.loadChats(); // Actualizar chats en vivo
            }
        });
    }

    loadChats(): void {
        this.messageRepo.getActiveChats().subscribe(chats => {
            this.chats = chats.map(chat => ({
                friend: {
                    friendId: chat.friendId,
                    friendName: '', // Replace with actual name if available
                    requestId: '', // Replace with actual requestId if available
                    friendEmail: '', // Replace with actual email if available
                    friendPhotoUrl: '', // Replace with actual photo URL if available
                    isOnline: false, // Replace with actual online status if available
                    friendshipDate: new Date(), // Replace with actual date if available
                },
                lastMessage: chat.lastMessage,
                unreadCount: chat.unreadCount
            }));
        });
    }

    openChat(chat: { friend: Friend; lastMessage: Message; unreadCount: number }) {
        window.location.href = `/chats/chat?friendId=${chat.friend.friendId}&friendName=${chat.friend.friendName}`;
    }

    async showNewMessageToast(msg: Message) {
        const toast = await this.toastController.create({
            message: `Nuevo mensaje de ${msg.senderId}`,
            duration: 2000,
            color: 'primary',
            position: 'top',
        });
        await toast.present();
    }

    getCurrentUserId(): string {
        // TODO: Obtener el ID del usuario actual desde el estado/auth
        return '';
    }
}
