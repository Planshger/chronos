import {
  UserModel,
  initialUser,
  Role,
  UserStatus,
  BlockedUserError,
  NotActiveUserError,
  getTokens,
  setTokensInStorage,
} from '../../../shared';
import { authMe, Logout } from '../datasources/authorization_data_source';
import { makeAutoObservable, runInAction } from 'mobx';

type ShowError = (error: unknown) => void;

export default class AuthStore {
  tokens = getTokens();
  user: UserModel = initialUser;

  isAuthChecked = !this.tokens.access_token;
  private requestId = 0;

  constructor(private readonly showError: ShowError) {
    makeAutoObservable<AuthStore, 'showError' | 'requestId'>(this, { showError: false, requestId: false }, { autoBind: true });
  }

  setUser(user: UserModel): void {
    if (!this.tokens.access_token || !this.user.id || user.id !== this.user.id) return;

    this.user = user;
  }

  private resetSession(isAuthChecked: boolean): number {
    ++this.requestId;
    this.tokens = { access_token: '', refresh_token: '' };
    this.user = initialUser;
    this.isAuthChecked = isAuthChecked;
    return this.requestId;
  }

  async logout(): Promise<void> {
    const refreshToken = this.tokens.refresh_token;
    const accessToken = this.tokens.access_token;
    this.resetSession(true);
    setTokensInStorage(null);
    if (refreshToken) {
      await Logout(refreshToken, accessToken);
    }
  }

  handleUnauthorized(token: string): Role | null {
    if (token !== this.tokens.access_token) return null;

    const role = this.user.role;
    this.logout();
    return role;
  }

  async authenticate(tokens = this.tokens, userData?: UserModel): Promise<void> {
    if (!tokens?.access_token) {
      this.logout();
      return;
    }

    const requestId = this.resetSession(false);

    try {
      const user = userData ?? (await authMe(tokens.access_token));
      if (requestId !== this.requestId) return;

      if (!user) {
        this.logout();
        return;
      }

      if (user.status === UserStatus.Blocked) {
        throw new BlockedUserError();
      }

      if (user.status === UserStatus.NotActive) {
        throw new NotActiveUserError();
      }

      setTokensInStorage(tokens);

      runInAction(() => {
        this.tokens = tokens;
        this.user = user;
      });
    } catch (error) {
      if (requestId !== this.requestId) return;

      this.showError(error);
      this.logout();
    } finally {
      runInAction(() => {
        if (requestId === this.requestId) this.isAuthChecked = true;
      });
    }
  }
}
