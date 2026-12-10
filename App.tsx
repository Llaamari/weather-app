import { useState } from 'react';
import type { ReactElement } from 'react';

import {
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { getWeatherByCity } from './services/weatherService';
import type { WeatherData } from './types/weather';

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

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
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

        {weatherData !== null && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultTitle}>
              {weatherData.location.name}
              {weatherData.location.country
                ? `, ${weatherData.location.country}`
                : ''}
            </Text>

            <Text style={styles.subtitle}>
              Weather data retrieved.
            </Text>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101D32',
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
    marginBottom: 12,
  },
});
