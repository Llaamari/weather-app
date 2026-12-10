import type {
  Location,
  CurrentWeather,
  GeocodingResponse,
  WeatherResponse,
} from '../types/weather';

// Checks whether an unknown value is an object.
const isRecord = (
  value: unknown
): value is Record<string, unknown> => {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
};

// Checks whether a value is a finite number.
const isFiniteNumber = (
  value: unknown
): value is number => {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  );
};

// Validates location information.
export const isLocation = (
  value: unknown
): value is Location => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isFiniteNumber(value.id) &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.latitude) &&
    isFiniteNumber(value.longitude) &&
    (
      value.country === undefined ||
      typeof value.country === 'string'
    )
  );
};

// Validates current weather information.
export const isCurrentWeather = (
  value: unknown
): value is CurrentWeather => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.time === 'string' &&
    isFiniteNumber(value.temperature_2m) &&
    isFiniteNumber(value.apparent_temperature) &&
    isFiniteNumber(value.weather_code) &&
    isFiniteNumber(value.wind_speed_10m) &&
    isFiniteNumber(value.precipitation)
  );
};

// Validates the Geocoding API response.
export const isGeocodingResponse = (
  value: unknown
): value is GeocodingResponse => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    value.results === undefined ||
    (
      Array.isArray(value.results) &&
      value.results.every(isLocation)
    )
  );
};

// Validates the Weather API response.
export const isWeatherResponse = (
  value: unknown
): value is WeatherResponse => {
  return (
    isRecord(value) &&
    isCurrentWeather(value.current)
  );
};
