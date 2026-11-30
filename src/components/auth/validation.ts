export const MIN_PASSWORD = 8;

export type Errors = Partial<
  Record<"name" | "username" | "email" | "password" | "confirm", string>
>;

export const validateEmail = (email: string) =>
  /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter a valid email address.";

const USERNAME = /^[a-zA-Z0-9_.]{3,30}$/;

/** Optional at sign-up; checked again by the server. */
export const validateUsername = (username: string) =>
  !username || USERNAME.test(username)
    ? undefined
    : "Use 3 to 30 letters, numbers, dots or underscores.";

/** Sign-in takes either; an "@" means an email was meant. */
export const validateIdentifier = (value: string) => {
  if (!value) return "Enter your email or username.";
  return value.includes("@") ? validateEmail(value) : undefined;
};

export const validatePassword = (password: string) =>
  password.length >= MIN_PASSWORD
    ? undefined
    : `Use at least ${MIN_PASSWORD} characters.`;

export const hasErrors = (errors: Errors) =>
  Object.values(errors).some(Boolean);
