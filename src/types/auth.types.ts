/** The logins of the blog. A post moderator is called "admin" in the backend. */
export type LoginRoleType = 'user' | 'agent' | 'admin';

/** The backend's answer after a successful sign-in. */
export interface SignInResponseInterface {
  access_token: string;
  /** Seconds until the token stops working. */
  expires_in: number;
}

/** The signed-in person, as we remember them in the browser. */
export interface SessionInterface {
  role: LoginRoleType;
  accessToken: string;
  /** Time in milliseconds, comparable with Date.now(). */
  expiresAt: number;
}

/** What Okta's sign-up form needs, from the backend. None of it is secret. */
export interface SignUpFormInterface {
  issuer: string;
  client_id: string;
  redirect_uri: string;
  scopes: string[];
  state: string;
  nonce: string;
  code_challenge: string;
}
