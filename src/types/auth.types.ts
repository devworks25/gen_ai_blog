/** The two logins of the blog. A post moderator is called "admin" in the backend. */
export type LoginRoleType = 'user' | 'admin';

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

/** What a new user sends to create an account. The names match the backend's JSON. */
export interface SignUpInputInterface {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirm_password: string;
}
