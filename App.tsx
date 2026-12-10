import { useState } from 'react';
import type { ReactElement } from 'react';

import {
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  ScrollView,
  Linking,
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

  const handleOpenSource = async (): Promise<void> => {
    try {
      await Linking.openURL('https://open-meteo.com/');
    } catch (error: unknown) {
      console.error('Could not open source:', error);
    }
  };

  const weatherCondition: WeatherCondition | null =
    weatherData !== null
      ? getWeatherCondition(weatherData.weather.weather_code)
      : null;

  const clothingRecommendation: ClothingRecommendation | null =
  weatherData !== null
    ? getClothingRecommendation(weatherData.weather)
    : null;
  return (
    <SafeAreaProvider>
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
          />

          <Button
            title="Search"
            onPress={handleSearch}
            disabled={isLoading}
            color="#2196F3"
          />

          {isLoading && (
            <ActivityIndicator
              size="large"
              color="#2196F3"
              style={styles.loader}
            />
          )}

          {error !== null && (
            <Text style={styles.errorText}>
              {error}
            </Text>
          )}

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
              </View>
            )}
            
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

          {/* API source citation */}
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
  loader: {
    marginTop: 24,
  },
  errorText: {
    color: '#FF8A80',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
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
  attribution: {
    fontSize: 12,
    color: '#AABBD0',
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 24,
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
});
