import type {
  Location,
  GeocodingResponse,
  CurrentWeather,
  WeatherResponse,
  WeatherData,
} from '../types/weather';

const GEOCODING_API_URL: string =
  'https://geocoding-api.open-meteo.com/v1/search';

const WEATHER_API_URL: string =
  'https://api.open-meteo.com/v1/forecast';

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

  const response: Response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch locations.');
  }

  const data: GeocodingResponse = await response.json();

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

  const response: Response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch weather data.');
  }

  const data: WeatherResponse = await response.json();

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
