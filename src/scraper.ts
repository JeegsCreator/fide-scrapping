import axios from 'axios';
import * as cheerio from 'cheerio';
import type { PlayerProfile, PlayerTitle, ScrapeResponse } from './types';

const FIDE_BASE_URL = 'https://ratings.fide.com/profile';

function extractAbbreviation(fullTitle: string): string {
  const match = fullTitle.match(/\(([A-Z]+)\)/);
  if (match) return match[1];
  return fullTitle.trim();
}

export async function scrapeFideProfile(fideId: string): Promise<ScrapeResponse> {
  const url = `${FIDE_BASE_URL}/${fideId}`;

  let html: string;
  try {
    const response = await axios.get<string>(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: 10000,
    });
    html = response.data;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { success: false, error: `Network error: ${message}`, fideId };
  }

  const $ = cheerio.load(html);

  // Server always returns HTTP 200 — detect not-found by absent profile section
  if ($('.profile-section').length === 0) {
    return {
      success: false,
      error: `Player not found for FIDE ID: ${fideId}`,
      fideId,
    };
  }

  const name = $('h1.player-title').text().trim();
  if (!name) {
    return {
      success: false,
      error: `Could not parse player name for FIDE ID: ${fideId}`,
      fideId,
    };
  }

  const federation = $('.profile-info-country').text().trim();

  const activeTitleRaw = $('.profile-info-title p').text().trim();
  const elo = $('.profile-info-elo p').text().trim();
  const activeTitleDisplay = activeTitleRaw || null;

  // Extract full title history from the "Titles" table
  const titles: PlayerTitle[] = [];
  $('th.profile-titles').each((_, thEl) => {
    const headerText = $(thEl).find('h4').text().trim();
    if (headerText !== 'Titles') return;

    $(thEl).closest('table').find('tbody tr').each((_, tr) => {
      const cells = $(tr).find('td');
      if (cells.length < 2) return;

      const fullTitle = $(cells[0]).text().trim();
      const year = $(cells[1]).find('b').text().trim();

      if (fullTitle && year) {
        titles.push({
          title: fullTitle,
          abbreviation: extractAbbreviation(fullTitle),
          year,
        });
      }
    });
  });

  const profile: PlayerProfile = {
    fideId,
    name,
    federation,
    activeTitleDisplay,
    titles,
  };

  return { success: true, data: profile };
}
