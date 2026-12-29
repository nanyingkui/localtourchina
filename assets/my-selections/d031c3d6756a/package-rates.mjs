// Public Classic estimates in KRW per guest by hotel nights and full-fare party size.
export const CLASSIC_RATES = {
  3: {2: 950000, 3: 890000, 4: 790000, 5: 810000, 6: 760000, 8: 740000, 10: 720000},
  4: {2: 1190000, 3: 1110000, 4: 890000, 5: 930000, 6: 890000, 8: 860000, 10: 830000},
  5: {2: 1460000, 3: 1340000, 4: 1050000, 5: 1110000, 6: 1060000, 8: 1030000, 10: 990000},
};
export const FURONG_ADDON_KRW = 100000;

// Never add to the archived Furong total. The main price picker covers regular
// late flights for 2–10 guests. Other cases use the matching mountain itinerary.
export function furongPackageRate(regular, season, scenario, size) {
  if (regular?.archived || regular?.pricing?.requires_manual_review) return null;
  const band = size === 7 || size === 9 ? size - 1 : size;
  const base = season === 'regular' && scenario === 'late_night' && size <= 10
    ? CLASSIC_RATES[4][band]
    : regular?.pricing?.scenario_rates?.[season]?.[scenario]?.[size];
  return Number.isSafeInteger(base) && base > 0 ? base + FURONG_ADDON_KRW : null;
}
