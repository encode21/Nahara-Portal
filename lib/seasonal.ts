/** One-off campaign. Times explicitly use WIB, independent of the server timezone. */
export const YEAR_END_THEME = {
  enabled: true,
  startsAt: "2026-12-14T00:00:00+07:00",
  endsAt: "2027-01-06T00:00:00+07:00",
  greeting: "Selamat Natal 2026 & Tahun Baru 2027",
  themeColor: "#f1e9de",
} as const;

export function isYearEndActive(now: number, enabled: boolean = YEAR_END_THEME.enabled): boolean {
  return enabled && now >= Date.parse(YEAR_END_THEME.startsAt) && now < Date.parse(YEAR_END_THEME.endsAt);
}

export function nextSeasonalBoundary(now: number): number | undefined {
  return [YEAR_END_THEME.startsAt, YEAR_END_THEME.endsAt]
    .map((date) => Date.parse(date))
    .find((time) => time > now);
}
