import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { HomeProvider } from './presentation/contexts/HomeContext';
import { DownloadProvider } from './presentation/contexts/DownloadContext';
import { LibraryProvider } from './presentation/contexts/LibraryContext';
import { HomeScreen } from './presentation/screens/HomeScreen';
import { ChapterListScreen } from './presentation/screens/ChapterListScreen';
import { LibraryScreen } from './presentation/screens/LibraryScreen';
import { ReaderScreen } from './presentation/screens/ReaderScreen';
import { WebViewAuthScreen } from './presentation/screens/WebViewAuthScreen';

const Stack = createStackNavigator();

type RootStackParamList = {
  Home: undefined;
  ChapterList: undefined;
  Library: undefined;
  Reader: { epub: any };
  WebViewAuth: { url: string; onAuthSuccess?: (cookies: Record<string, string>) => void };
};

/**
 * Componente principal do aplicativo
 * 
 * Configura a navegação e os providers globais.
 */
export default function App() {
  return (
    <HomeProvider>
      <DownloadProvider>
        <LibraryProvider>
          <NavigationContainer>
            <StatusBar style="auto" />
            <Stack.Navigator
              initialRouteName="Home"
              screenOptions={{
                headerStyle: {
                  backgroundColor: '#2196F3',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            >
              <Stack.Screen
                name="Home"
                component={HomeScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="ChapterList"
                component={ChapterListScreen}
                options={{ title: 'Capítulos' }}
              />
              <Stack.Screen
                name="Library"
                component={LibraryScreen}
                options={{ title: 'Minha Biblioteca' }}
              />
              <Stack.Screen
                name="Reader"
                component={ReaderScreen}
                options={{ title: 'Leitor' }}
              />
              <Stack.Screen
                name="WebViewAuth"
                component={WebViewAuthScreen}
                options={{ title: 'Autenticação' }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </LibraryProvider>
      </DownloadProvider>
    </HomeProvider>
  );
}
