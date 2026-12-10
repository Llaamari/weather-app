import { useState } from 'react';
import type { ReactElement } from 'react';

import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Linking,
  Keyboard,
  Pressable,
  StatusBar,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { getWeatherByCity } from './services/weatherService';

import {
  getWeatherCondition,
  getClothingRecommendation,
  formatWeatherTime,
} from './utils/weatherUtils';

import type {
  WeatherData,
  WeatherCondition,
  ClothingRecommendation,
} from './types/weather';

export default function App(): ReactElement {
  const [city, setCity] = useState<string>('');

  const [weatherData, setWeatherData] =
    useState<WeatherData | null>(null);

  const [isLoading, setIsLoading] =
    useState<boolean>(false);

  const [error, setError] =
    useState<string | null>(null);

  // Searches for weather information by city name.
  const handleSearch = async (): Promise<void> => {
    const trimmedCity: string = city.trim();

    if (isLoading) {
      return;
    }

    if (trimmedCity.length === 0) {
      setWeatherData(null);
      setError('Please enter a city name.');
      return;
    }

    Keyboard.dismiss();

    setIsLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const data: WeatherData =
        await getWeatherByCity(trimmedCity);

      setWeatherData(data);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Opens the weather data provider's website.
  const handleOpenSource = async (): Promise<void> => {
    try {
      await Linking.openURL('https://open-meteo.com/');
    } catch (error: unknown) {
      console.error('Could not open source:', error);
    }
  };

  // Converts the weather code into a description and icon.
  const weatherCondition: WeatherCondition | null =
    weatherData !== null
      ? getWeatherCondition(weatherData.weather.weather_code)
      : null;

  // Generates a clothing recommendation from current weather.
  const clothingRecommendation: ClothingRecommendation | null =
    weatherData !== null
      ? getClothingRecommendation(weatherData.weather)
      : null;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />

      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>
            Weather App
          </Text>

          <Text style={styles.subtitle}>
            Search for weather by city.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter city name"
            placeholderTextColor="#AABBD0"
            value={city}
            onChangeText={setCity}
            autoCapitalize="words"
            autoCorrect={false}
            editable={!isLoading}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            accessibilityLabel="City name"
            maxLength={100}
          />

          <Pressable
            style={[
              styles.searchButton,
              isLoading && styles.disabledButton,
            ]}
            onPress={handleSearch}
            disabled={isLoading}
            accessibilityRole="button"
            accessibilityState={{ disabled: isLoading }}
          >
            <Text style={styles.searchButtonText}>
              {isLoading ? 'Searching...' : 'Search'}
            </Text>
          </Pressable>

          {/* Initial view */}
          {weatherData === null &&
            error === null &&
            !isLoading && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>
                  🌤️
                </Text>

                <Text style={styles.emptyTitle}>
                  Find your weather
                </Text>

                <Text style={styles.emptyText}>
                  Enter a city to see current weather
                  and clothing recommendations.
                </Text>
              </View>
            )}

          {/* Loading indicator */}
          {isLoading && (
            <ActivityIndicator
              size="large"
              color="#2196F3"
              style={styles.loader}
            />
          )}

          {/* Error message */}
          {error !== null && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>
                Search failed
              </Text>

              <Text
                style={styles.errorText}
                accessibilityLiveRegion="polite"
              >
                {error}
              </Text>
            </View>
          )}

          {/* Current weather information */}
          {weatherData !== null &&
            weatherCondition !== null && (
              <View style={styles.resultContainer}>
                <Text style={styles.resultTitle}>
                  {weatherData.location.name}
                  {weatherData.location.country
                    ? `, ${weatherData.location.country}`
                    : ''}
                </Text>

                <Text style={styles.weatherIcon}>
                  {weatherCondition.icon}
                </Text>

                <Text style={styles.temperature}>
                  {/* Formatting numbers using the toFixed method */}
                  {weatherData.weather.temperature_2m.toFixed(1)} °C
                </Text>

                <Text style={styles.weatherDescription}>
                  {weatherCondition.description}
                </Text>

                <View style={styles.separator} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Feels like
                  </Text>

                  <Text style={styles.detailValue}>
                    {weatherData.weather.apparent_temperature.toFixed(1)} °C
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Wind speed
                  </Text>

                  <Text style={styles.detailValue}>
                    {weatherData.weather.wind_speed_10m.toFixed(1)} km/h
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>
                    Precipitation
                  </Text>

                  <Text style={styles.detailValue}>
                    {weatherData.weather.precipitation.toFixed(1)} mm
                  </Text>
                </View>

                <Text style={styles.updatedText}>
                  Weather data time:{' '}
                  {formatWeatherTime(weatherData.weather.time)}
                  {' (local time)'}
                </Text>
              </View>
            )}

          {/* Clothing recommendation */}
          {clothingRecommendation !== null && (
            <View style={styles.recommendationContainer}>
              <View style={styles.recommendationHeader}>
                <Text style={styles.recommendationIcon}>
                  {clothingRecommendation.icon}
                </Text>

                <Text style={styles.recommendationTitle}>
                  What to wear
                </Text>
              </View>

              <Text style={styles.recommendationText}>
                {clothingRecommendation.description}
              </Text>

              {clothingRecommendation.additionalAdvice !== null && (
                <View style={styles.additionalAdviceContainer}>
                  <Text style={styles.additionalAdviceText}>
                    {clothingRecommendation.additionalAdvice}
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Weather data attribution */}
          <Text
            style={styles.attribution}
            onPress={handleOpenSource}
            accessibilityRole="link"
          >
            Weather data by Open-Meteo.com
          </Text>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101D32',
  },
  content: {
    flexGrow: 1,
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#D8E9FF',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#293B53',
    color: '#FFFFFF',
    fontSize: 18,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  searchButton: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  searchButtonText: {
    color: '#101D32',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 24,
    marginTop: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptyText: {
    color: '#AABBD0',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  loader: {
    marginTop: 24,
  },
  errorContainer: {
    backgroundColor: '#422B38',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
  },
  errorTitle: {
    color: '#FF8A80',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorText: {
    color: '#FFDAD6',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  resultContainer: {
    backgroundColor: '#203B5D',
    borderRadius: 12,
    padding: 20,
    marginTop: 24,
    alignItems: 'center',
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  weatherIcon: {
    fontSize: 64,
    marginVertical: 8,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  weatherDescription: {
    fontSize: 20,
    color: '#D8E9FF',
    textAlign: 'center',
    marginTop: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#49617F',
    width: '100%',
    marginVertical: 20,
  },
  // Flexbox and the layout of weather data
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 12,
    gap: 8,
  },
  detailLabel: {
    fontSize: 16,
    color: '#D8E9FF',
    flexShrink: 1,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  updatedText: {
    color: '#AABBD0',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  recommendationContainer: {
    backgroundColor: '#294C48',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  recommendationIcon: {
    fontSize: 32,
  },
  recommendationTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flexShrink: 1,
  },
  recommendationText: {
    fontSize: 16,
    color: '#E0F2E9',
    lineHeight: 24,
  },
  additionalAdviceContainer: {
    borderTopWidth: 1,
    borderTopColor: '#54746C',
    marginTop: 16,
    paddingTop: 12,
  },
  additionalAdviceText: {
    fontSize: 15,
    color: '#E0F2E9',
    lineHeight: 22,
  },
  attribution: {
    fontSize: 12,
    color: '#AABBD0',
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 24,
  },
});
