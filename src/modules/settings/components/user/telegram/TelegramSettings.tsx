import { injectMobxStore, useApiError, Loader } from '../../../../../shared';
import { useCallback, useEffect, useState } from 'react';
import { Button, Typography } from '@mui/material';
import { authMe, AuthStore } from '../../../../auth';
import PageWithChat from './PageWithChat';
import PageWithQR from './PageWithQR';
import { TelegramStatusError } from './TelegramSettings.style';

interface TelegramSettingsProps {
  authStore: AuthStore;
}

interface TelegramStatusState {
  token: string;
  linked: boolean | null;
  loadFailed: boolean;
}

function TelegramSettings({ authStore }: TelegramSettingsProps) {
  const token = authStore.tokens.access_token;
  const user = authStore.user;
  const [status, setStatus] = useState<TelegramStatusState>({
    token,
    linked: null,
    loadFailed: false,
  });
  const { showError } = useApiError();
  const tgLinked = status.token === token ? status.linked : null;
  const loadFailed = status.token === token && status.loadFailed;

  const loadTelegramStatus = useCallback(async () => {
    setStatus({ token, linked: null, loadFailed: false });
    try {
      const currentUser = await authMe(token);
      if (authStore.tokens.access_token === token) {
        setStatus({ token, linked: currentUser ? currentUser.tgLinked : false, loadFailed: false });
      }
    } catch (error) {
      if (authStore.tokens.access_token === token) {
        setStatus({ token, linked: null, loadFailed: true });
        showError(error);
      }
    }
  }, [authStore, token, showError]);

  const handleTelegramLinked = useCallback(() => {
    if (authStore.tokens.access_token === token) {
      authStore.setUser({ ...authStore.user, tgLinked: true });
      setStatus({ token, linked: true, loadFailed: false });
    }
  }, [authStore, token]);

  useEffect(() => {
    loadTelegramStatus();
  }, [loadTelegramStatus]);

  if (!user) return null;

  if (loadFailed) {
    return (
      <TelegramStatusError>
        <Typography>Не удалось загрузить статус Telegram. Попробуйте ещё раз.</Typography>
        <Button variant="contained" onClick={loadTelegramStatus}>
          Повторить
        </Button>
      </TelegramStatusError>
    );
  }

  if (tgLinked === null) {
    return <Loader size={80} />;
  }
  return !tgLinked ? <PageWithQR token={token} onLinked={handleTelegramLinked} /> : <PageWithChat key={user.id} />;
}

export default injectMobxStore('authStore', TelegramSettings);
