import { MessageModel } from '../../models/message_model';
import { apiRequest } from '../../../../shared';

export interface ChatSocketEvent {
  type: 'message.created' | 'message.ack' | 'telegram.linked' | 'telegram.unlinked' | 'error';
  data?: MessageModel;
  clientMessageId?: string;
  error?: string;
}

interface WebSocketTicketResponse {
  ticket: string;
}

interface TelegramLinkTokenResponse {
  deepLink: string;
  expiresAt: string;
}

export function getMessages(): Promise<MessageModel[]> {
  const params = new URLSearchParams({ limit: '10' });
  return apiRequest<MessageModel[]>(`/messages?${params.toString()}`);
}

export async function createTelegramLink(): Promise<TelegramLinkTokenResponse> {
  return apiRequest<TelegramLinkTokenResponse>('/telegram/link-token', {
    method: 'POST',
  });
}

export function getTelegramLinked(token: string): Promise<boolean> {
  return apiRequest<{ tgLinked: boolean }>('/auth_me', {
    headers: { Authorization: `Bearer ${token}` },
  }).then((user) => user.tgLinked);
}

export function connectChatWebSocket(
  onEvent: (event: ChatSocketEvent) => void,
  onOpen: (socket: WebSocket) => void,
  onError: (error: unknown) => void,
): () => void {
  let socket: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let reconnectAttempt = 0;
  let disposed = false;

  const connect = async () => {
    try {
      const { ticket } = await apiRequest<WebSocketTicketResponse>('/messages/ws-ticket', { method: 'POST' });
      if (disposed) return;

      const baseURL = process.env.REACT_APP_API_BASE_URL;
      if (!baseURL) throw new Error('REACT_APP_API_BASE_URL is not configured');
      const url = new URL(`${baseURL.replace(/\/+$/, '')}/messages/ws`, window.location.href);
      url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
      url.searchParams.set('ticket', ticket);

      const currentSocket = new WebSocket(url);
      socket = currentSocket;
      currentSocket.onopen = () => {
        reconnectAttempt = 0;
        onOpen(currentSocket);
      };
      currentSocket.onmessage = (event) => {
        try {
          onEvent(JSON.parse(String(event.data)) as ChatSocketEvent);
        } catch (error) {
          onError(error);
        }
      };
      currentSocket.onerror = (error) => onError(error);
      currentSocket.onclose = () => {
        if (disposed) return;
        if (socket === currentSocket) socket = null;
        onError(new Error('Соединение с чатом потеряно'));
        const delay = Math.min(1000 * 2 ** reconnectAttempt, 30000);
        reconnectAttempt += 1;
        reconnectTimer = setTimeout(connect, delay);
      };
    } catch (error) {
      if (disposed) return;
      onError(error);
      const delay = Math.min(1000 * 2 ** reconnectAttempt, 30000);
      reconnectAttempt += 1;
      reconnectTimer = setTimeout(connect, delay);
    }
  };

  connect();

  return () => {
    disposed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    socket?.close();
  };
}
