// Represents a location returned by the Geocoding API.
export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

// Represents the response from the Geocoding API.
export interface GeocodingResponse {
  results?: Location[];
}

// Represents current weather conditions.
export interface CurrentWeather {
  time: string;
  temperature_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
  precipitation: number;
}

// Represents the response from the Weather API.
export interface WeatherResponse {
  current: CurrentWeather;
}

// Combines location and weather information.
export interface WeatherData {
  location: Location;
  weather: CurrentWeather;
}

// Represents a human-readable weather condition.
export interface WeatherCondition {
  description: string;
  icon: string;
}

// Represents a clothing recommendation based on weather.
export interface ClothingRecommendation {
  icon: string;
  description: string;
  additionalAdvice: string | null;
}