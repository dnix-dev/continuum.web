// Demo accounts are marked by their address, which can't receive mail and
// can't be signed up with.
export const DEMO_DOMAIN = "demo.continuum.invalid";
export const DEMO_HOURS = 24;

export const isDemoEmail = (email: string) =>
  email.toLowerCase().endsWith(`@${DEMO_DOMAIN}`);
