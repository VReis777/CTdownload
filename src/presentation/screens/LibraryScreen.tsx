import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { useLibrary } from '../contexts/LibraryContext';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  ChapterList: undefined;
  Library: undefined;
  Reader: { epub: any };
};

type LibraryScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Library'>;

interface LibraryScreenProps {
  navigation: LibraryScreenNavigationProp;
}

/**
 * Tela da biblioteca local
 * 
 * Exibe todos os EPUBs baixados e salvos localmente,
 * permitindo abrir, compartilhar ou remover cada um.
 */
export const LibraryScreen: React.FC<LibraryScreenProps> = ({ navigation }) => {
  const {
    library,
    isLoading,
    errorMessage,
    libraryCount,
    removeEpub,
    refresh,
    clearError,
  } = useLibrary();

  const handleRemove = (epub: any) => {
    Alert.alert(
      'Remover EPUB',
      `Deseja remover "${epub.title}" da biblioteca?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removeEpub(epub.id),
        },
      ],
    );
  };

  const handleShare = async (epub: any) => {
    try {
      const { Sharing } = await import('expo-sharing');
      await Sharing.shareAsync(epub.filePath);
    } catch (error) {
      Alert.alert('Erro', `Não foi possível compartilhar: ${error}`);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text>Carregando biblioteca...</Text>
      </View>
    );
  }

  if (libraryCount === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📚</Text>
          <Text style={styles.emptyTitle}>Biblioteca vazia</Text>
          <Text style={styles.emptyText}>Baixe novels para vê-las aqui</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.emptyButtonText}>📥 Baixar Novel</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Minha Biblioteca</Text>
        <TouchableOpacity onPress={refresh}>
          <Text style={styles.refreshButton}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de EPUBs */}
      <ScrollView style={styles.list}>
        {library.map((epub) => (
          <TouchableOpacity
            key={epub.id}
            style={styles.epubCard}
            onPress={() => navigation.navigate('Reader', { epub })}
          >
            {/* Capa */}
            <View style={styles.coverContainer}>
              {epub.coverUrl ? (
                <Image
                  source={{ uri: epub.coverUrl }}
                  style={styles.cover}
                  defaultSource={{ uri: 'https://via.placeholder.com/60x90' }}
                />
              ) : (
                <View style={[styles.cover, styles.coverPlaceholder]}>
                  <Text style={styles.coverPlaceholderText}>📖</Text>
                </View>
              )}
            </View>

            {/* Informações */}
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {epub.title}
              </Text>
              {epub.author && (
                <Text style={styles.author} numberOfLines={1}>
                  {epub.author}
                </Text>
              )}
              <View style={styles.meta}>
                <Text style={styles.metaText}>📖 {epub.chapterCount} capítulos</Text>
                <Text style={styles.metaText}>💾 {epub.formattedFileSize}</Text>
              </View>
              <Text style={styles.date}>Baixado em {epub.formattedDownloadDate}</Text>

              {/* Barra de progresso */}
              {epub.readingProgress > 0 && (
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${epub.readingProgress * 100}%` },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {(epub.readingProgress * 100).toFixed(0)}% lido
                  </Text>
                </View>
              )}
            </View>

            {/* Botões de ação */}
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => {
                Alert.alert(
                  epub.title,
                  'O que deseja fazer?',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Abrir',
                      onPress: () => navigation.navigate('Reader', { epub }),
                    },
                    {
                      text: 'Compartilhar',
                      onPress: () => handleShare(epub),
                    },
                    {
                      text: 'Remover',
                      style: 'destructive',
                      onPress: () => handleRemove(epub),
                    },
                  ],
                );
              }}
            >
              <Text style={styles.menuButtonText}>⋮</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Mensagem de erro */}
      {errorMessage && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <TouchableOpacity onPress={clearError}>
            <Text style={styles.closeError}>✕</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  refreshButton: {
    fontSize: 24,
  },
  list: {
    flex: 1,
    padding: 16,
  },
  epubCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  coverContainer: {
    marginRight: 16,
  },
  cover: {
    width: 60,
    height: 90,
    borderRadius: 8,
  },
  coverPlaceholder: {
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPlaceholderText: {
    fontSize: 30,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  author: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  meta: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    marginRight: 12,
  },
  date: {
    fontSize: 11,
    color: '#999',
    marginBottom: 8,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2196F3',
  },
  progressText: {
    fontSize: 11,
    color: '#666',
  },
  menuButton: {
    padding: 8,
    marginLeft: 8,
  },
  menuButtonText: {
    fontSize: 24,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    position: 'absolute',
    top: 0,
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
});
