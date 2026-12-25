import { Box, CircularProgress, Divider, IconButton, Stack, TextField, Typography } from '@mui/material';
import { connectChatWebSocket, getMessages } from '../../../data/datasources/messages_data_source';
import { ComponentProps, useCallback, useEffect, useRef, useState } from 'react';
import { injectMobxStore, useApiError } from '../../../../../shared';
import { MessageModel } from '../../../models/message_model';
import SendIcon from '@mui/icons-material/Send';
import { AuthStore } from '../../../../auth';
import TelegramIcon from '../TelegramIcon';
import { ChatMessageBubble, ChatMessageTime, ChatMessagesViewport, ChatPageContent, ChatPanel } from './style/PageWithChat.style';

const MAX_MESSAGES = 10;

interface PendingMessage {
  clientMessageId: string;
  text: string;
}

interface PageWithChatProps {
  authStore: AuthStore;
}

function PageWithChat({ authStore }: PageWithChatProps) {
  const user = authStore.user;
  const [messages, setMessages] = useState<MessageModel[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const loadFailureReported = useRef(false);
  const socketFailureReported = useRef(false);
  const socketRef = useRef<WebSocket | null>(null);
  const pendingMessageRef = useRef<PendingMessage | null>(null);
  const { showError } = useApiError();

  const mergeMessages = useCallback((incoming: MessageModel[]) => {
    setMessages((current) => {
      const byId = new Map(current.map((message) => [message.id, message]));
      incoming.forEach((message) => byId.set(message.id, message));
      return [...byId.values()].sort((left, right) => left.id - right.id).slice(-MAX_MESSAGES);
    });
  }, []);

  const loadMessages = useCallback(async () => {
    try {
      const data = await getMessages();
      mergeMessages(data);
      loadFailureReported.current = false;
    } catch (err) {
      if (!loadFailureReported.current) {
        showError(err);
        loadFailureReported.current = true;
      }
    } finally {
      setLoading(false);
    }
  }, [mergeMessages, showError]);

  const sendPendingMessage = useCallback((socket: WebSocket, message: PendingMessage) => {
    if (socket.readyState !== WebSocket.OPEN) return;
    socket.send(
      JSON.stringify({
        type: 'message.send',
        clientMessageId: message.clientMessageId,
        text: message.text,
      }),
    );
  }, []);

  const handleSend = () => {
    const text = input.trim();
    const socket = socketRef.current;
    if (!text || !user?.id || sending || !socket || socket.readyState !== WebSocket.OPEN) return;

    setSending(true);
    const pendingMessage = { clientMessageId: crypto.randomUUID(), text };
    pendingMessageRef.current = pendingMessage;
    sendPendingMessage(socket, pendingMessage);
  };

  const handleKeyDown: ComponentProps<typeof TextField>['onKeyDown'] = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (!user?.id) return undefined;
    let active = true;
    loadMessages();
    const disconnect = connectChatWebSocket(
      (event) => {
        if (event.type === 'message.created' && event.data) {
          mergeMessages([event.data]);
        } else if (event.type === 'message.ack' && event.data) {
          mergeMessages([event.data]);
          if (event.clientMessageId === pendingMessageRef.current?.clientMessageId) {
            pendingMessageRef.current = null;
            setInput('');
            setSending(false);
          }
        } else if (event.type === 'error') {
          if (event.clientMessageId === pendingMessageRef.current?.clientMessageId) {
            pendingMessageRef.current = null;
            setSending(false);
          }
          showError(new Error(event.error || 'Ошибка чата'));
        }
      },
      (socket) => {
        socketFailureReported.current = false;
        setConnected(true);
        socketRef.current = socket;
        if (pendingMessageRef.current) {
          sendPendingMessage(socket, pendingMessageRef.current);
        }
        loadMessages();
      },
      (error) => {
        if (!active || socketFailureReported.current) return;
        socketFailureReported.current = true;
        setConnected(false);
        showError(error);
      },
    );
    return () => {
      active = false;
      socketRef.current?.close();
      socketRef.current = null;
      disconnect();
    };
  }, [user?.id, loadMessages, mergeMessages, sendPendingMessage, showError]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!user) return null;

  return (
    <ChatPageContent>
      <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: 'center' }}>
        <TelegramIcon />

        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Чат с ботом
        </Typography>
      </Stack>

      <ChatPanel variant="outlined">
        <ChatMessagesViewport>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <CircularProgress size={24} />
            </Box>
          )}

          {messages.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 6, textAlign: 'center' }}>
              Пока сообщений нет. Напишите боту в Telegram или отправьте первое сообщение ниже.
            </Typography>
          )}

          <Stack spacing={1}>
            {messages.map((m) => {
              const isUser = m.source === 'web' || m.source === 'telegram';
              return (
                <Box key={m.id} sx={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                  <ChatMessageBubble elevation={0} isUser={isUser}>
                    <Typography variant="caption" sx={{ opacity: 0.7, display: 'block', mb: 0.25 }}>
                      {isUser ? 'Вы' : 'Бот'}
                    </Typography>

                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                      {m.text}
                    </Typography>

                    <ChatMessageTime variant="caption" isUser={isUser}>
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </ChatMessageTime>
                  </ChatMessageBubble>
                </Box>
              );
            })}

            <div ref={bottomRef} />
          </Stack>
        </ChatMessagesViewport>

        <Divider />

        <Box sx={{ p: 1.5, bgcolor: 'background.paper' }}>
          <Stack direction="row" spacing={1}>
            <TextField
              fullWidth
              size="small"
              multiline
              maxRows={3}
              placeholder="Напишите сообщение..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending || !connected}
              helperText={!connected ? 'Подключение к чату...' : undefined}
            />

            <IconButton
              color="primary"
              onClick={handleSend}
              disabled={!input.trim() || sending || !connected}
              sx={{ alignSelf: 'flex-end' }}
            >
              {sending ? <CircularProgress size={20} /> : <SendIcon />}
            </IconButton>
          </Stack>
        </Box>
      </ChatPanel>
    </ChatPageContent>
  );
}

export default injectMobxStore('authStore', PageWithChat);
