// Reusable utility functions for normalizing court, city, and sport names.

const VENUE_KEYWORDS = [
  'court', 'courts', 'arena', 'arenas',
  'turf', 'ground', 'grounds', 'club',
  'academy', 'complex', 'stadium', 'centre',
  'center', 'hall', 'park', 'sports',
  'indoor', 'outdoor', 'facility', 'zone',
  'field', 'pitch'
];

/**
 * Normalizes a generic key to lowercase alphanumeric.
 * Used for city, sport, and other query keys.
 */
export function normalizeKey(str: string): string {
  if (!str) return '';
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Normalizes a court name to basic lowercase alphanumeric and generates a Title Case display name.
 */
export function normalizeCourt(name: string): { key: string; displayName: string } {
  const trimmed = name.trim();
  const key = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const displayName = trimmed
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return { key, displayName };
}

/**
 * Strips common venue keywords from a court name.
 */
export function stripVenueKeywords(name: string): string {
  let result = name
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  VENUE_KEYWORDS.forEach((keyword) => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    result = result.replace(regex, '');
  });

  return result
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/**
 * Generates a canonical normalized court identifier for grouping and uniqueness checks.
 */
export function getNormalizedCourtKey(courtName: string): string {
  if (!courtName) return '';
  const stripped = stripVenueKeywords(courtName);
  return stripped.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Normalizes a city name to Title Case for consistent display.
 */
export function formatCityDisplayName(city: string): string {
  const trimmed = city.trim();
  if (!trimmed || trimmed === "—") return "—";
  return trimmed
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Checks if two court names refer to the same location using keyword stripping.
 */
export function isSameCourt(a: string, b: string): boolean {
  const normA = a.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');
  const normB = b.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');

  if (normA === normB) return true;

  const strippedA = stripVenueKeywords(a);
  const strippedB = stripVenueKeywords(b);

  if (strippedA === strippedB && strippedA.length >= 3) return true;

  if (strippedA.length >= 4 && strippedB.length >= 4) {
    if (strippedA.includes(strippedB) || strippedB.includes(strippedA)) {
      return true;
    }
  }

  return false;
}
