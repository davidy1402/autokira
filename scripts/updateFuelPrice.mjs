#!/usr/bin/env node
/**
 * Refresh the weekly Malaysian pump prices from data.gov.my (dataset: fuelprice).
 *
 * Writes src/data/fuelPrice.json. On any network or validation failure it keeps the existing
 * snapshot and exits 0, so a flaky API never blocks a deploy (the app just shows the older date).
 *
 * Usage: node scripts/updateFuelPrice.mjs [--output path]
 */
import { readFile, writeFile } from 'node:fs/promises';

const API_URL = 'https://api.data.gov.my/data-catalogue/?id=fuelprice&sort=-date&limit=10';
const SOURCE_PAGE = 'https://data.gov.my/data-catalogue/fuelprice';

const outIdx = process.argv.indexOf('--output');
const OUTPUT = outIdx > -1 ? process.argv[outIdx + 1] : 'src/data/fuelPrice.json';

const isPrice = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0.5 && v < 10;

async function main() {
  const res = await fetch(API_URL, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error('Unexpected response shape');

  // The dataset mixes absolute prices ("level") with week-on-week deltas ("change_weekly").
  const latest = rows
    .filter((r) => r && r.series_type === 'level')
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  if (!latest) throw new Error('No "level" rows in response');

  const snapshot = {
    effectiveDate: latest.date,
    fetchedAt: new Date().toISOString(),
    ron95: latest.ron95,
    ron95Budi95: latest.ron95_budi95,
    ron97: latest.ron97,
    diesel: latest.diesel,
    source: 'data.gov.my weekly fuel prices',
    sourceUrl: SOURCE_PAGE,
  };

  for (const key of ['ron95', 'ron95Budi95', 'ron97', 'diesel']) {
    if (!isPrice(snapshot[key])) throw new Error(`Invalid ${key}: ${snapshot[key]}`);
  }

  let previous = null;
  try {
    previous = JSON.parse(await readFile(OUTPUT, 'utf8'));
  } catch {
    // First run: no snapshot yet.
  }
  if (previous && previous.effectiveDate > snapshot.effectiveDate) {
    throw new Error(`API date ${snapshot.effectiveDate} is older than snapshot ${previous.effectiveDate}`);
  }

  await writeFile(OUTPUT, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(
    `Fuel prices for ${snapshot.effectiveDate}: RON95 RM${snapshot.ron95} ` +
      `(BUDI95 RM${snapshot.ron95Budi95}), RON97 RM${snapshot.ron97}, diesel RM${snapshot.diesel}`
  );
}

main().catch((err) => {
  console.warn(`::warning::Fuel price refresh skipped, keeping existing snapshot: ${err.message}`);
});
