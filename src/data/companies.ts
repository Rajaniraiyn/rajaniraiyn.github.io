/** The companies with a milestones page, in the order the home page lists them. */
export const COMPANIES = ["abacus", "portal", "santa"] as const;

export type Company = (typeof COMPANIES)[number];
