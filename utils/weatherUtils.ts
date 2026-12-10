import type {
  WeatherCondition,
  CurrentWeather,
  ClothingRecommendation,
} from '../types/weather';

// Converts a WMO weather code into a description and icon.
export const getWeatherCondition = (
  weatherCode: number
): WeatherCondition => {
  switch (weatherCode) {
    case 0:
      return { description: 'Clear sky', icon: '☀️' };

    case 1:
      return { description: 'Mainly clear', icon: '🌤️' };

    case 2:
      return { description: 'Partly cloudy', icon: '⛅' };

    case 3:
      return { description: 'Overcast', icon: '☁️' };

    case 45:
    case 48:
      return { description: 'Fog', icon: '🌫️' };

    case 51:
    case 53:
    case 55:
      return { description: 'Drizzle', icon: '🌦️' };

    case 56:
    case 57:
      return { description: 'Freezing drizzle', icon: '🌧️' };

    case 61:
      return { description: 'Slight rain', icon: '🌧️' };

    case 63:
      return { description: 'Moderate rain', icon: '🌧️' };

    case 65:
      return { description: 'Heavy rain', icon: '🌧️' };

    case 66:
    case 67:
      return { description: 'Freezing rain', icon: '🌧️' };

    case 71:
      return { description: 'Slight snowfall', icon: '🌨️' };

    case 73:
      return { description: 'Moderate snowfall', icon: '🌨️' };

    case 75:
      return { description: 'Heavy snowfall', icon: '🌨️' };

    case 77:
      return { description: 'Snow grains', icon: '❄️' };

    case 80:
    case 81:
    case 82:
      return { description: 'Rain showers', icon: '🌧️' };

    case 85:
    case 86:
      return { description: 'Snow showers', icon: '🌨️' };

    case 95:
      return { description: 'Thunderstorm', icon: '⛈️' };

    case 96:
    case 99:
      return { description: 'Thunderstorm with hail', icon: '⛈️' };

    default:
      return { description: 'Unknown weather', icon: '❓' };
  }
};

// Generates a clothing recommendation based on current weather.
export const getClothingRecommendation = (
  weather: CurrentWeather
): ClothingRecommendation => {
  // Explicit typing of variables
  const temperature: number = weather.apparent_temperature;

  let icon: string;
  let description: string;
  let additionalAdvice: string | null = null;

  // Temperature-based condition structure
  if (temperature < -15) {
    icon = '🥶';
    description =
      'Wear insulated winter clothing, thermal layers, warm boots, gloves and a hat.';
  } else if (temperature < 0) {
    icon = '🧥';
    description =
      'Wear a winter jacket, warm trousers, gloves and a hat.';
  } else if (temperature < 10) {
    icon = '🧣';
    description =
      'Wear a warm jacket and long trousers.';
  } else if (temperature < 20) {
    icon = '👕';
    description =
      'Wear a light jacket or a long-sleeved shirt.';
  } else {
    icon = '🩳';
    description =
      'Wear light summer clothing.';
  }

  // Tables and the `includes` method
  const snowCodes: number[] = [71, 73, 75, 77, 85, 86];

  const rainCodes: number[] = [
    51, 53, 55, 56, 57,
    61, 63, 65, 66, 67,
    80, 81, 82, 95, 96, 99,
  ];

  const isSnowing: boolean =
    snowCodes.includes(weather.weather_code);

  const isRaining: boolean =
    rainCodes.includes(weather.weather_code);

  // Additional recommendation based on rainfall
  if (isSnowing) {
    additionalAdvice =
      'Wear waterproof outerwear and suitable footwear.';
  } else if (isRaining || weather.precipitation > 0) {
    additionalAdvice =
      'Consider wearing a waterproof jacket.';
  }

  const recommendation: ClothingRecommendation = {
    icon: icon,
    description: description,
    additionalAdvice: additionalAdvice,
  };

  return recommendation;
};

// Formats the local weather timestamp as DD-MM-YYYY HH:mm.
export const formatWeatherTime = (
  time: string
): string => {
  const [date, clock]: string[] = time.split('T');
  const [year, month, day]: string[] = date.split('-');

  return `${day}-${month}-${year} ${clock}`;
};