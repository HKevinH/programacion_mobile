export const CHAT_SOCKET_EVENTS = {
  MESSAGE_SEND: 'message:send',
  MESSAGE_MARK_READ: 'message:mark-read',
  MESSAGE_CREATED: 'message:created',
  MESSAGE_DELIVERED: 'message:delivered',
  MESSAGE_READ: 'message:read',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  CONVERSATION_JOIN: 'conversation:join',
  CONVERSATION_LEAVE: 'conversation:leave',
} as const;
