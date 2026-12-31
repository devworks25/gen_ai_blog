// Shows Okta's own sign-up form inside our page. What people type goes to Okta, never to our backend.

import type { SignUpFormInterface } from '../types/auth.types';
import { sendRequest } from './apiClient';

// Okta's form comes from Okta's own server. The version is fixed, and the browser refuses
// a file that doesn't match its hash. Change the version and both hashes together.
const WIDGET_URL = 'https://global.oktacdn.com/okta-signin-widget/7.55.0';
const SCRIPT_HASH = 'sha384-S9ERoLbqajjF9TYtD91Gz+At6/0UXzkd6Okq8z/rmt4lBT3EmBhVJbDqhbE1xRLQ';
const STYLE_HASH = 'sha384-ekkgCDdqVW5eNmD2WyCjG0YG2wMIfewBqfGEToupXbSM/J3iNnuh6ICv3C6oF8PE';

/** The few parts of Okta's Sign-In Widget that we use. */
interface OktaWidgetInterface {
  showSignInAndRedirect: (options: { el: HTMLElement }) => Promise<void>;
  on: (eventName: 'ready', handler: () => void) => void;
  remove: () => void;
}

declare global {
  interface Window {
    OktaSignIn?: new (options: Record<string, unknown>) => OktaWidgetInterface;
  }
}

let widgetFiles: Promise<void> | null = null;

function addToPage(element: HTMLScriptElement | HTMLLinkElement, hash: string): Promise<void> {
  element.integrity = hash;
  element.crossOrigin = 'anonymous';
  return new Promise((resolve, reject) => {
    element.onload = () => resolve();
    element.onerror = () => {
      element.remove();
      reject(new Error("Okta's form can't be loaded."));
    };
    document.head.append(element);
  });
}

/** Load the form's files once. They are large, so only the sign-up page asks for them. */
function loadWidgetFiles(): Promise<void> {
  if (widgetFiles === null) {
    const script = document.createElement('script');
    script.src = `${WIDGET_URL}/js/okta-sign-in.oie.min.js`;
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = `${WIDGET_URL}/css/okta-sign-in.min.css`;
    widgetFiles = Promise.all([addToPage(script, SCRIPT_HASH), addToPage(style, STYLE_HASH)]).then(
      () => undefined,
    );
    // After a failure, the next visit to the page tries again.
    widgetFiles.catch(() => {
      widgetFiles = null;
    });
  }
  return widgetFiles;
}

/**
 * Show the sign-up form. When the person is done, Okta's form opens the callback page.
 * The returned function removes the form. onError is called when the form can't be used.
 */
export function showSignUpForm(
  container: HTMLElement,
  onReady: () => void,
  onError: () => void,
): () => void {
  let isRemoved = false;
  let widget: OktaWidgetInterface | null = null;

  async function start() {
    await loadWidgetFiles();
    if (isRemoved || !window.OktaSignIn) {
      return;
    }
    // This address has no API_BASE_URL on purpose: its cookie must belong to this website.
    const signUpForm = await sendRequest<SignUpFormInterface>('/auth/user/signup', {
      method: 'POST',
    });
    if (isRemoved) {
      return;
    }
    widget = new window.OktaSignIn({
      issuer: signUpForm.issuer,
      clientId: signUpForm.client_id,
      redirectUri: signUpForm.redirect_uri,
      scopes: signUpForm.scopes,
      state: signUpForm.state,
      nonce: signUpForm.nonce,
      codeChallenge: signUpForm.code_challenge,
      codeChallengeMethod: 'S256',
      flow: 'signup',
      // This file of the widget stops with an error when the option is missing.
      useClassicEngine: false,
      // The accent color from styles/_variables.scss
      colors: { brand: '#0a6b5c' },
    });
    widget.on('ready', onReady);
    await widget.showSignInAndRedirect({ el: container });
  }

  start().catch(() => {
    if (!isRemoved) {
      onError();
    }
  });

  return () => {
    isRemoved = true;
    widget?.remove();
  };
}
