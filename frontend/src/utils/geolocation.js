const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';

/**
 * Pure parser converting an OpenStreetMap Nominatim reverse-geocode payload
 * into MONVE's shipping address fields.
 */
export function parseReverseGeocodeAddress(payload) {
  const addr = payload?.address || {};
  const streetParts = [
    addr.house_number,
    addr.road || addr.pedestrian || addr.residential || addr.footway,
    addr.neighbourhood || addr.suburb || addr.quarter,
  ]
    .map((part) => String(part || '').trim())
    .filter(Boolean);

  const city = String(
    addr.city || addr.town || addr.village || addr.municipality || addr.county || ''
  ).trim();
  const state = String(addr.state || addr.region || '').trim();
  const postalCode = String(addr.postcode || '').trim();

  let street = streetParts.join(', ');
  if (!street && typeof payload?.display_name === 'string') {
    street = payload.display_name
      .split(',')
      .slice(0, 2)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
  }

  return {
    address: street,
    city,
    state,
    postalCode,
  };
}

export function getGeolocationErrorMessage(error) {
  if (!error) return 'Unable to detect your location. Enter your address manually.';
  if (error.code === 1) {
    return 'Location permission denied. Allow location access or enter your address manually.';
  }
  if (error.code === 2) {
    return 'Location is unavailable right now. Check GPS or network settings.';
  }
  if (error.code === 3) {
    return 'Location request timed out. Try again or enter your address manually.';
  }
  return error.message || 'Unable to detect your location. Enter your address manually.';
}

/**
 * Requests browser GPS coordinates and reverse-geocodes them via OpenStreetMap
 * Nominatim (no API key required).
 */
export async function detectAddressFromGps({
  timeoutMs = 10_000,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('GPS location is not supported in this browser.');
  }

  const coords = await new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position.coords),
      (err) => reject(new Error(getGeolocationErrorMessage(err))),
      {
        enableHighAccuracy: true,
        timeout: timeoutMs,
        maximumAge: 60_000,
      }
    );
  });

  const url = `${NOMINATIM_REVERSE_URL}?format=jsonv2&lat=${encodeURIComponent(
    coords.latitude
  )}&lon=${encodeURIComponent(coords.longitude)}&addressdetails=1`;

  let response;
  try {
    response = await fetchImpl(url, {
      headers: {
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Error('Could not look up the street address for your GPS coordinates.');
  }

  if (!response?.ok) {
    throw new Error('Address lookup service is unavailable. Enter your address manually.');
  }

  const data = await response.json();
  const parsed = parseReverseGeocodeAddress(data);
  if (!parsed.address && !parsed.city && !parsed.postalCode) {
    throw new Error('No street address found at your location. Enter it manually.');
  }

  return {
    ...parsed,
    latitude: coords.latitude,
    longitude: coords.longitude,
  };
}
