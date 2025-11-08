import { WeatherData } from '../types';

// Mock function to simulate fetching weather from an API
export const getWeather = (location: string): Promise<WeatherData> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowerCaseLocation = location.toLowerCase();
      let condition: WeatherData['condition'] = 'Sunny';
      let temperature = 25; // Default sunny temp

      if (lowerCaseLocation.includes('rain') || lowerCaseLocation.includes('london') || lowerCaseLocation.includes('seattle')) {
        condition = 'Rainy';
        temperature = 15;
      } else if (lowerCaseLocation.includes('cloud') || lowerCaseLocation.includes('paris')) {
        condition = 'Cloudy';
        temperature = 18;
      } else if (lowerCaseLocation.includes('dubai') || lowerCaseLocation.includes('desert')) {
          temperature = 35;
      }

      resolve({
        temperature,
        condition,
      });
    }, 1000); // Simulate network delay
  });
};
