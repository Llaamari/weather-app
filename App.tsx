import type { ReactElement } from 'react';

import {
  Text,
  Button,
  StyleSheet,
} from 'react-native';

import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import { getWeatherByCity } from './services/weatherService';
import type { WeatherData } from './types/weather';

export default function App(): ReactElement {
  // Temporarily tests both weather API requests.
  const handleTestSearch = async (): Promise<void> => {
    try {
      const weatherData: WeatherData =
        await getWeatherByCity('Oulu');

      console.log('Weather data:', weatherData);
    } catch (error: unknown) {
      console.error('Weather search failed:', error);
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

        <Button
          title="Test Weather API"
          onPress={handleTestSearch}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101D32',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#D8E9FF',
    textAlign: 'center',
    marginBottom: 20,
  },
});
