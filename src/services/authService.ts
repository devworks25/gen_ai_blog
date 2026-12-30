// Both logins of the blog. The backend talks to Okta; we only start it and receive the token.
// The login addresses have no API_BASE_URL on purpose: see the proxy in vite.config.ts.

import type {
  LoginRoleType,
  SessionInterface,
  SignInResponseInterface,
  SignUpInputInterface,
} from '../types/auth.types';
import { API_BASE_URL, sendRequest } from './apiClient';

const SESSION_KEY = 'blog-session';
const RETURN_PATH_KEY = 'blog-return-path';

/** Create a user account in Okta, through the backend. It doesn't sign the person in yet. */
export async function createAccount(signUpInput: SignUpInputInterface): Promise<void> {
  await sendRequest(`${API_BASE_URL}/auth/user/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(signUpInput),
  });
}

/** Leave the app and open the Okta sign-in page. */
export function startSignIn(role: LoginRoleType): void {
  // Remember the current page, so that we can come back to it afterwards.
  sessionStorage.setItem(RETURN_PATH_KEY, window.location.pathname);
  // Without "redirect", the backend answers with JSON instead of sending the browser to Okta.
  window.location.assign(`/auth/${role}/login?redirect=true`);
}

/** Exchange the one-time code that Okta put in the address for an access token. */
export async function finishSignIn(
  role: LoginRoleType,
  callbackQuery: string,
): Promise<SessionInterface> {
  const signInResponse = await sendRequest<SignInResponseInterface>(
    `/auth/${role}/callback${callbackQuery}`,
    { headers: { Accept: 'application/json' } },
  );
  return {
    role,
    accessToken: signInResponse.access_token,
    expiresAt: Date.now() + signInResponse.expires_in * 1000,
  };
}

/** The page to open after signing in. */
export function takeReturnPath(): string {
  const returnPath = sessionStorage.getItem(RETURN_PATH_KEY) ?? '/';
  sessionStorage.removeItem(RETURN_PATH_KEY);
  return returnPath;
}

// sessionStorage survives a page reload, but is emptied when the tab is closed.
export function saveSession(session: SessionInterface): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

/** Read the saved session. An expired one is worthless, so it counts as signed out. */
export function loadSession(): SessionInterface | null {
  const savedSession = sessionStorage.getItem(SESSION_KEY);
  if (savedSession === null) {
    return null;
  }
  const session: SessionInterface = JSON.parse(savedSession);
  return session.expiresAt > Date.now() ? session : null;
}
