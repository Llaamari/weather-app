import type {
  Location,
  CurrentWeather,
  WeatherData,
} from '../types/weather';

import {
  isGeocodingResponse,
  isWeatherResponse,
} from '../utils/weatherValidators';

const GEOCODING_API_URL: string =
  'https://geocoding-api.open-meteo.com/v1/search';

const WEATHER_API_URL: string =
  'https://api.open-meteo.com/v1/forecast';

const REQUEST_TIMEOUT_MS: number = 10000;

// Fetches JSON with timeout and network error handling.
const fetchJson = async (
  url: string
): Promise<unknown> => {
  const controller: AbortController =
    new AbortController();

  const timeoutId: ReturnType<typeof setTimeout> =
    setTimeout((): void => {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

  try {
    let response: Response;

    try {
      response = await fetch(url, {
        signal: controller.signal,
      });
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        throw new Error(
          'The request timed out. Please try again.'
        );
      }

      throw new Error(
        'Could not connect to the weather service. Check your internet connection.'
      );
    }

    if (!response.ok) {
      throw new Error(
        `Weather service error (${response.status}). Please try again.`
      );
    }

    try {
      const data: unknown = await response.json();

      return data;
    } catch (error: unknown) {
      if (controller.signal.aborted) {
        throw new Error(
          'The request timed out. Please try again.'
        );
      }

      throw new Error(
        'The weather service returned an invalid response.'
      );
    }
  } finally {
    clearTimeout(timeoutId);
  }
};

const CURRENT_WEATHER_FIELDS: string =
  'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation';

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

  const data: unknown = await fetchJson(url);

  if (!isGeocodingResponse(data)) {
    throw new Error(
      'Invalid location data received.'
    );
  }

  return data.results ?? [];
};

// Fetches current weather using location coordinates.
export const fetchWeather = async (
  latitude: number,
  longitude: number
): Promise<CurrentWeather> => {
  const url: string =
    `${WEATHER_API_URL}?latitude=${latitude}` +
    `&longitude=${longitude}` +
    `&current=${CURRENT_WEATHER_FIELDS}` +
    '&temperature_unit=celsius' +
    '&wind_speed_unit=kmh' +
    '&precipitation_unit=mm' +
    '&timezone=auto';

  const data: unknown = await fetchJson(url);

  if (!isWeatherResponse(data)) {
    throw new Error(
      'Invalid weather data received.'
    );
  }

  return data.current;
};

// Fetches location and weather information by city name.
export const getWeatherByCity = async (
  city: string
): Promise<WeatherData> => {
  const locations: Location[] =
    await searchLocations(city);

  const location: Location | undefined = locations[0];

  if (location === undefined) {
    throw new Error('City not found.');
  }

  const weather: CurrentWeather = await fetchWeather(
    location.latitude,
    location.longitude
  );

  const weatherData: WeatherData = {
    location: location,
    weather: weather,
  };

  return weatherData;
};
