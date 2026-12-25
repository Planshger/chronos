import { Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useApiError } from '../../../../../shared';
import { connectChatWebSocket, createTelegramLink, getTelegramLinked } from '../../../data/datasources/messages_data_source';
import TelegramIcon from '../TelegramIcon';
import { QRCodeSVG } from 'qrcode.react';
import { QRCodePanel, QRPageContent } from './style/PageWithQR.style';

interface PageWithQRProps {
  token: string;
  onLinked: () => void;
}

function PageWithQR({ token, onLinked }: PageWithQRProps) {
  const [deepLink, setDeepLink] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const reportedConnectionFailure = useRef(false);
  const { showError } = useApiError();

  const refreshLink = useCallback(async () => {
    setLoading(true);
    try {
      const link = await createTelegramLink();
      setDeepLink(link.deepLink);
      setExpiresAt(link.expiresAt);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    let active = true;
    refreshLink();
    const disconnect = connectChatWebSocket(
      (event) => {
        if (!active) return;
        if (event.type === 'telegram.linked') onLinked();
      },
      () => {
        setConnected(true);
        reportedConnectionFailure.current = false;
        getTelegramLinked(token)
          .then((linked) => {
            if (active && linked) onLinked();
          })
          .catch((error) => {
            if (active) showError(error);
          });
      },
      (error) => {
        if (!active || reportedConnectionFailure.current) return;
        reportedConnectionFailure.current = true;
        setConnected(false);
        showError(error);
      },
    );
    return () => {
      active = false;
      disconnect();
    };
  }, [onLinked, refreshLink, showError, token]);

  return (
    <QRPageContent>
      <Typography variant="h5" sx={{ fontWeight: 600 }} gutterBottom>
        Связать с Telegram
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Отсканируйте QR-код или перейдите по ссылке, чтобы связать аккаунт и переписываться с ботом в приложении.
      </Typography>

      {loading && !deepLink && <CircularProgress size={32} />}
      {deepLink && (
        <>
          <QRCodePanel elevation={0}>
            <QRCodeSVG value={deepLink} size={220} />
          </QRCodePanel>

          <Stack spacing={1} sx={{ mt: 3, alignItems: 'center' }}>
            <Button
              component="a"
              href={deepLink}
              target="_blank"
              rel="noopener noreferrer"
              startIcon={<TelegramIcon />}
              variant="outlined"
              sx={{ textTransform: 'none' }}
            >
              Открыть в Telegram
            </Button>
            <Typography variant="caption" color="text.secondary">
              Ссылка действует до {new Date(expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Stack>
        </>
      )}
      {!connected && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
          Подключаемся для обновления статуса привязки...
        </Typography>
      )}
      <Button onClick={refreshLink} disabled={loading} sx={{ mt: 1, textTransform: 'none' }}>
        Обновить ссылку
      </Button>
    </QRPageContent>
  );
}

export default PageWithQR;
