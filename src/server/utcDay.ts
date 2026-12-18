/** Midnight UTC of the day `now` falls in, `back` days earlier. */
export const utcDay = (now: number, back = 0) => {
  const date = new Date(now - back * 86_400_000);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};
