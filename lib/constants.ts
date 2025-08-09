export const BASE_URL: string = process.env.NEPSE_BASE_URL || `https://nepalstock.com.np`;
export const TOKEN_TTL_MS: number = parseInt(process.env.TOKEN_TTL_MS || '20000'); // 20 seconds
export const SECURITY_BRIEF_TTL_MS = 60 * 60 * 1000; // 1 hour
export const REQUEST_TIMEOUT_MS = parseInt(process.env.REQUEST_TIMEOUT_MS || '10000'); // 10 seconds
export const MAX_RETRIES = parseInt(process.env.MAX_RETRIES || '3');
export const RETRY_DELAY_MS = parseInt(process.env.RETRY_DELAY_MS || '1000'); // 1 second

// API endpoints
export const API_ENDPOINTS = {
  TOKEN: '/api/authenticate/prove',
  REFRESH: '/api/authenticate/refresh-token',
  NOTS_BASE: '/api/nots'
} as const;

// Headers
export const DEFAULT_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:89.0) Gecko/20100101 Firefox/89.0',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.5',
  'Accept-Encoding': 'gzip, deflate, br',
  'Connection': 'keep-alive',
  'Pragma': 'no-cache',
  'Cache-Control': 'no-cache',
  'TE': 'Trailers',
} as const;

// Nepal timezone offset (UTC+5:45)
export const NEPAL_TIMEZONE_OFFSET_MS = 5.75 * 60 * 60 * 1000;

// Cryptographic constants for payload ID generation (required by NEPSE API)
export const PAYLOAD_CONSTANTS = [
  147, 117, 239, 143, 157, 312, 161, 612, 512, 804,
  411, 527, 170, 511, 421, 667, 764, 621, 301, 106, 133, 793,
  411, 511, 312, 423, 344, 346, 653, 758, 342, 222, 236, 811,
  711, 611, 122, 447, 128, 199, 183, 135, 489, 703, 800, 745,
  152, 863, 134, 211, 142, 564, 375, 793, 212, 153, 138, 153,
  648, 611, 151, 649, 318, 143, 117, 756, 119, 141, 717, 113,
  112, 146, 162, 660, 693, 261, 362, 354, 251, 641, 157, 178,
  631, 192, 734, 445, 192, 883, 187, 122, 591, 731, 852, 384,
  565, 596, 451, 772, 624, 691
] as const;