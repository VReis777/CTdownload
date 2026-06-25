import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useHome } from '../contexts/HomeContext';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  ChapterList: undefined;
  Library: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

/**
 * Tela inicial do aplicativo
 * 
 * Permite ao usuário inserir a URL de uma novel e analisá-la
 * para extrair informações básicas e lista de capítulos.
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [url, setUrl] = useState('');
  const { analyzeNovel, isLoading, errorMessage, clearError, hasData } = useHome();

  const handleAnalyze = async () => {
    if (!url.trim()) {
      Alert.alert('Erro', 'Por favor, insira uma URL');
      return;
    }

    if (!url.startsWith('http')) {
      Alert.alert('Erro', 'A URL deve começar com http:// ou https://');
      return;
    }

    await analyzeNovel(url.trim());

    // Navegar para a tela de capítulos se tiver dados
    if (hasData) {
      navigation.navigate('ChapterList');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo ou ícone do app */}
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>📚</Text>
        </View>

        {/* Título */}
        <Text style={styles.title}>Baixe novels do Central Novel</Text>
        <Text style={styles.subtitle}>Cole a URL da novel para começar</Text>

        {/* Campo de URL */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="https://centralnovel.com/novel/..."
            value={url}
            onChangeText={setUrl}
            editable={!isLoading}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Botão de analisar */}
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleAnalyze}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Analisando...' : 'Analisar Novel'}
          </Text>
        </TouchableOpacity>

        {/* Mensagem de erro */}
        {errorMessage && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity onPress={clearError}>
              <Text style={styles.closeError}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Botão para ir para biblioteca */}
        <TouchableOpacity
          style={styles.outlineButton}
          onPress={() => navigation.navigate('Library')}
        >
          <Text style={styles.outlineButtonText}>📖 Minha Biblioteca</Text>
        </TouchableOpacity>

        {/* Informações */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>ℹ️ Como usar</Text>
          <Text style={styles.infoText}>1. Cole a URL de uma novel do Central Novel</Text>
          <Text style={styles.infoText}>2. Clique em "Analisar Novel"</Text>
          <Text style={styles.infoText}>3. Selecione os capítulos desejados</Text>
          <Text style={styles.infoText}>4. Baixe e gere o EPUB</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
    flexGrow: 1,
  },
  iconContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  icon: {
    fontSize: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 40,
  },
  inputContainer: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  outlineButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  outlineButtonText: {
    color: '#2196F3',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#ffcdd2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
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
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
});
