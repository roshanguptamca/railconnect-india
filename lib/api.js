const DEFAULT_ENDPOINT = 'https://api.guidewisy.com/tainserrhc';

export async function searchTrains(src, dst, date) {
  const url = new URL(process.env.RAIL_API_URL || DEFAULT_ENDPOINT);
  if (url.protocol !== 'https:') throw new Error('HTTPS required');
  url.searchParams.set('sourceStationCode', src);
  url.searchParams.set('destinationStationCode', dst);
  url.searchParams.set('dateOfJourney', date.split('-').reverse().join('-'));
  const headers = { Accept: 'application/json' };
  if (process.env.RAIL_API_TOKEN) headers.Authorization = 'Bearer ' + process.env.RAIL_API_TOKEN;
  const response = await fetch(url, { method: 'GET', headers, redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Railway provider HTTP ' + response.status);
  const payload = await response.json();
  if (!Array.isArray(payload.data?.trainList)) throw new Error('Invalid railway provider response');
  return payload.data.trainList;
}
