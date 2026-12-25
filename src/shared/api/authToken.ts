const TOKEN_KEY = 'token';
const REF_TOKEN_KEY = 'refresh_token';

interface Tokens {
  refresh_token: string;
  access_token: string;
}

export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) ?? '';
}

export function setTokenInStorage(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getTokens(): Tokens {
  var r = {
    refresh_token: localStorage.getItem(REF_TOKEN_KEY) ?? '',
    access_token: localStorage.getItem(TOKEN_KEY) ?? '',
  };

  console.log(`${r.access_token}`);
  console.log(`${r.refresh_token}`);

  return r;
}

export function setTokensInStorage(tokens: Tokens | null): void {
  if (tokens) {
    localStorage.setItem(TOKEN_KEY, tokens.access_token);
    localStorage.setItem(REF_TOKEN_KEY, tokens.refresh_token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REF_TOKEN_KEY);
  }
}
