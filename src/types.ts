export interface PlayerTitle {
  title: string;        // e.g. "Grandmaster (GM)"
  abbreviation: string; // e.g. "GM"
  year: string;         // e.g. "2004"
}

export interface PlayerProfile {
  fideId: string;
  name: string;
  federation: string;
  activeTitleDisplay: string | null;
  titles: PlayerTitle[];
}

export type ScrapeResponse =
  | { success: true; data: PlayerProfile }
  | { success: false; error: string; fideId: string };
