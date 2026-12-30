import type { SignUpInputInterface } from '../types/auth.types';

/** One optional message per form field. An empty object means that everything is fine. */
export type SignUpErrorsType = Partial<Record<keyof SignUpInputInterface, string>>;

/** Check the sign-up form before sending it. The limits are the same as in the backend. */
export function validateSignUp(signUpInput: SignUpInputInterface): SignUpErrorsType {
  const errors: SignUpErrorsType = {};
  if (signUpInput.first_name === '') {
    errors.first_name = 'Enter your first name.';
  }
  if (signUpInput.last_name === '') {
    errors.last_name = 'Enter your last name.';
  }
  // The same pattern as in the backend. It only catches typing mistakes; Okta checks again.
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(signUpInput.email)) {
    errors.email = 'Enter an email address, such as anna@example.com.';
  }
  if (signUpInput.password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }
  if (signUpInput.confirm_password !== signUpInput.password) {
    errors.confirm_password = 'The passwords don’t match.';
  }
  return errors;
}
