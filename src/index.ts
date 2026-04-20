import { scrapeFideProfile } from './scraper';

async function main(): Promise<void> {
  const fideId = process.argv[2];

  if (!fideId) {
    console.error('Usage: pnpm start <FIDE_ID>');
    console.error('Example: pnpm start 1503014');
    process.exit(1);
  }

  if (!/^\d+$/.test(fideId)) {
    console.log(
      JSON.stringify(
        { success: false, error: 'FIDE ID must be a numeric value', fideId },
        null,
        2,
      ),
    );
    process.exit(1);
  }

  const result = await scrapeFideProfile(fideId);
  console.log(JSON.stringify(result, null, 2));

  if (!result.success) {
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  console.error(
    JSON.stringify({ success: false, error: String(err) }, null, 2),
  );
  process.exit(1);
});
