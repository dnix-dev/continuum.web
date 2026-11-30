/**
 * A random id made in the browser, so a new thing can be shown before it is
 * saved. `getRandomValues` also works over plain http, unlike `randomUUID`.
 */
export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
