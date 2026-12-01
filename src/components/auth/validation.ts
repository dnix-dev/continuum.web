export const MIN_PASSWORD = 8;

export type Errors = Partial<
  Record<"name" | "email" | "current" | "password" | "confirm", string>
>;

export const validateEmail = (email: string) =>
  /^\S+@\S+\.\S+$/.test(email) ? undefined : "Enter a valid email address.";

export const validatePassword = (password: string) =>
  password.length >= MIN_PASSWORD
    ? undefined
    : `Use at least ${MIN_PASSWORD} characters.`;

export const hasErrors = (errors: Errors) =>
  Object.values(errors).some(Boolean);
