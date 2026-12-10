import type {
  Location,
  GeocodingResponse,
} from '../types/weather';

const GEOCODING_API_URL: string =
  'https://geocoding-api.open-meteo.com/v1/search';

// Searches for locations by city name.
export const searchLocations = async (
  city: string
): Promise<Location[]> => {
  const trimmedCity: string = city.trim();

  if (trimmedCity.length === 0) {
    return [];
  }

  const url: string =
    `${GEOCODING_API_URL}?name=${encodeURIComponent(trimmedCity)}&count=5&language=en&format=json`;

  const response: Response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch locations.');
  }

  const data: GeocodingResponse = await response.json();

  return data.results ?? [];
};
