// Server and config only. This computer's addresses on the local network, so a
// phone on the same Wi-Fi can use the development server whatever IP it has.
import { networkInterfaces } from "node:os";

// Home and office ranges only; never a public address.
const PRIVATE = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

export const lanAddresses = () =>
  Object.values(networkInterfaces())
    .flatMap((entries) => entries ?? [])
    .filter((entry) => entry.family === "IPv4" && PRIVATE.test(entry.address))
    .map((entry) => entry.address);
