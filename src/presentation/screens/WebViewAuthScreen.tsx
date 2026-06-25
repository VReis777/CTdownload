import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { WebViewAuthService } from '../../data/services/WebViewAuthService';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  WebViewAuth: { url: string };
};

type WebViewAuthScreenNavigationProp = StackNavigationProp<RootStackParamList, 'WebViewAuth'>;

interface WebViewAuthScreenProps {
  navigation: WebViewAuthScreenNavigationProp;
  route: {
    params: {
      url: string;
      onAuthSuccess?: (cookies: Record<string, string>) => void;
    };
  };
}

/**
 * Tela de autenticação via WebView
 * 
 * Esta tela é usada para bypass de proteções como Cloudflare,
 * permitindo que o usuário navegue normalmente e capturando
 * os cookies gerados.
 */
export const WebViewAuthScreen: React.FC<WebViewAuthScreenProps> = ({ navigation, route }) => {
  const { url, onAuthSuccess } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const webViewAuthService = new WebViewAuthService();

  const handleConfirm = async () => {
    const cookies = webViewAuthService.capturedCookies;
    
    if (cookies && Object.keys(cookies).length > 0) {
      webViewAuthService.setCookiesForProvider(url, cookies);
      onAuthSuccess?.(cookies);
      navigation.goBack();
    } else {
      Alert.alert(
        'Aviso',
        'Nenhum cookie capturado. Aguarde a página carregar completamente.',
      );
    }
  };

  const handleLoadStart = () => {
    setIsLoading(true);
    setErrorMessage(null);
  };

  const handleLoadEnd = async () => {
    setIsLoading(false);
    
    // Capturar cookies após carregar
    try {
      // Nota: Em React Native, a captura de cookies do WebView é mais complexa
      // Aqui estamos simulando - na implementação real seria necessário usar
      // CookieManager ou similar para capturar os cookies
      console.log('Página carregada, cookies seriam capturados aqui');
    } catch (error) {
      console.error('Erro ao capturar cookies:', error);
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setErrorMessage(nativeEvent.description || 'Erro ao carregar página');
    setIsLoading(false);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Autenticação</Text>
        <TouchableOpacity onPress={handleConfirm}>
          <Text style={styles.confirmButton}>✓ Confirmar</Text>
        </TouchableOpacity>
      </View>

      {/* Loading indicator */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      )}

      {/* WebView */}
      <WebView
        source={{ uri: url }}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        style={styles.webView}
      />

      {/* Mensagem de erro */}
      {errorMessage && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <TouchableOpacity onPress={() => setErrorMessage(null)}>
            <Text style={styles.closeError}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Instruções */}
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>ℹ️ Instruções</Text>
        <Text style={styles.instructionsText}>• Aguarde a página carregar completamente</Text>
        <Text style={styles.instructionsText}>• Se aparecer um desafio Cloudflare, aguarde ou resolva</Text>
        <Text style={styles.instructionsText}>• Após a página carregar, clique em "Confirmar"</Text>
        <Text style={styles.instructionsText}>• Os cookies serão capturados automaticamente</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  confirmButton: {
    fontSize: 24,
    color: '#4CAF50',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 8,
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 14,
  },
  webView: {
    flex: 1,
  },
  errorContainer: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: '#ffebee',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    color: '#c62828',
    flex: 1,
  },
  closeError: {
    color: '#c62828',
    fontSize: 20,
    marginLeft: 10,
  },
  instructions: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#bbdefb',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1976D2',
  },
  instructionsText: {
    fontSize: 14,
    color: '#424242',
    marginBottom: 4,
  },
});
