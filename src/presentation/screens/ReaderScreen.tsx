import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Alert,
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { useLibrary } from '../contexts/LibraryContext';
import { ExportService } from '../services/ExportService';

type RootStackParamList = {
  Reader: { epub: any };
};

type ReaderScreenRouteProp = RouteProp<RootStackParamList, 'Reader'>;

interface ReaderScreenProps {
  route: ReaderScreenRouteProp;
}

/**
 * Tela de leitura de EPUB
 * 
 * Implementa um leitor de EPUB com suporte a temas claro/escuro,
 * ajuste de fonte e salvamento de progresso.
 */
export const ReaderScreen: React.FC<ReaderScreenProps> = ({ route }) => {
  const { epub } = route.params;
  const { updateReadingProgress } = useLibrary();

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [currentPage, setCurrentPage] = useState(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const increaseFontSize = () => {
    if (fontSize < 32) {
      setFontSize(fontSize + 2);
    }
  };

  const decreaseFontSize = () => {
    if (fontSize > 12) {
      setFontSize(fontSize - 2);
    }
  };

  const saveProgress = () => {
    // Salvar progresso
    const totalPages = 100; // Simulado - na implementação real viria do leitor EPUB
    const progress = currentPage / totalPages;
    updateReadingProgress(epub.id, progress, currentPage);
  };

  const goToNextPage = () => {
    setCurrentPage(currentPage + 1);
    saveProgress();
  };

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      saveProgress();
    }
  };

  const handleExportPDF = async () => {
    try {
      const content = isDarkMode
        ? 'Este é um leitor EPUB simulado. Na implementação completa, aqui seria renderizado o conteúdo real do arquivo EPUB usando uma biblioteca como react-native-epub-viewer ou similar.'
        : 'Este é um leitor EPUB simulado. Na implementação completa, aqui seria renderizado o conteúdo real do arquivo EPUB usando uma biblioteca como react-native-epub-viewer ou similar.';
      
      await ExportService.exportToPDF(
        epub.title,
        content,
        epub.author,
      );
    } catch (error) {
      Alert.alert('Erro', `Não foi possível exportar PDF: ${error}`);
    }
  };

  const handleExportEPUB = async () => {
    try {
      const content = isDarkMode
        ? 'Este é um leitor EPUB simulado. Na implementação completa, aqui seria renderizado o conteúdo real do arquivo EPUB usando uma biblioteca como react-native-epub-viewer ou similar.'
        : 'Este é um leitor EPUB simulado. Na implementação completa, aqui seria renderizado o conteúdo real do arquivo EPUB usando uma biblioteca como react-native-epub-viewer ou similar.';
      
      await ExportService.exportToEPUB(
        epub.title,
        content,
        epub.author,
      );
    } catch (error) {
      Alert.alert('Erro', `Não foi possível exportar EPUB: ${error}`);
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDarkMode && styles.containerDark]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      
      {/* Header */}
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>
          {epub.title}
        </Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={toggleTheme}>
            <Text style={styles.headerButton}>
              {isDarkMode ? '☀️' : '🌙'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setIsSettingsOpen(!isSettingsOpen)}>
            <Text style={styles.headerButton}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Configurações */}
      {isSettingsOpen && (
        <View style={[styles.settings, isDarkMode && styles.settingsDark]}>
          <Text style={[styles.settingsLabel, isDarkMode && styles.settingsLabelDark]}>
            Tamanho da fonte:
          </Text>
          <View style={styles.fontControls}>
            <TouchableOpacity onPress={decreaseFontSize} style={styles.fontButton}>
              <Text style={styles.fontButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={[styles.fontSize, isDarkMode && styles.fontSizeDark]}>
              {fontSize}
            </Text>
            <TouchableOpacity onPress={increaseFontSize} style={styles.fontButton}>
              <Text style={styles.fontButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Conteúdo do EPUB (simulado) */}
      <ScrollView
        style={[styles.content, isDarkMode && styles.contentDark]}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.chapter}>
          <Text style={[styles.chapterTitle, isDarkMode && styles.chapterTitleDark]}>
            Capítulo {currentPage + 1}
          </Text>
          <Text style={[styles.chapterContent, isDarkMode && styles.chapterContentDark, { fontSize }]}>
            {isDarkMode ? (
              <Text>
                Este é um leitor EPUB simulado. Na implementação completa, 
                aqui seria renderizado o conteúdo real do arquivo EPUB usando 
                uma biblioteca como react-native-epub-viewer ou similar.
                {'\n\n'}
                O leitor suporta temas claro e escuro, ajuste de tamanho de fonte,
                e salvamento automático de progresso de leitura.
                {'\n\n'}
                Você pode navegar entre as páginas usando os botões abaixo.
              </Text>
            ) : (
              <Text>
                Este é um leitor EPUB simulado. Na implementação completa, 
                aqui seria renderizado o conteúdo real do arquivo EPUB usando 
                uma biblioteca como react-native-epub-viewer ou similar.
                {'\n\n'}
                O leitor suporta temas claro e escuro, ajuste de tamanho de fonte,
                e salvamento automático de progresso de leitura.
                {'\n\n'}
                Você pode navegar entre as páginas usando os botões abaixo.
              </Text>
            )}
          </Text>
        </View>
      </ScrollView>

      {/* Barra de navegação */}
      <View style={[styles.navigation, isDarkMode && styles.navigationDark]}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={goToPreviousPage}
          disabled={currentPage === 0}
        >
          <Text style={[styles.navButtonText, currentPage === 0 && styles.navButtonTextDisabled]}>
            ⏮ Anterior
          </Text>
        </TouchableOpacity>

        <View style={styles.pageIndicator}>
          <Text style={[styles.pageText, isDarkMode && styles.pageTextDark]}>
            Página {currentPage + 1}
          </Text>
        </View>

        <TouchableOpacity style={styles.navButton} onPress={goToNextPage}>
          <Text style={styles.navButtonText}>Próxima ⏭</Text>
        </TouchableOpacity>
      </View>

      {/* Barra de exportação */}
      <View style={[styles.exportBar, isDarkMode && styles.exportBarDark]}>
        <TouchableOpacity
          style={styles.exportButton}
          onPress={handleExportPDF}
        >
          <Text style={styles.exportButtonText}>📄 Baixar PDF</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.exportButton, styles.exportButtonEPUB]}
          onPress={handleExportEPUB}
        >
          <Text style={styles.exportButtonText}>📘 Baixar EPUB</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerDark: {
    borderBottomColor: '#333',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  headerTitleDark: {
    color: '#fff',
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    fontSize: 24,
    marginLeft: 16,
  },
  settings: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  settingsDark: {
    backgroundColor: '#1e1e1e',
    borderBottomColor: '#333',
  },
  settingsLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  settingsLabelDark: {
    color: '#fff',
  },
  fontControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontButton: {
    backgroundColor: '#2196F3',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fontButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  fontSize: {
    fontSize: 18,
    marginHorizontal: 20,
    fontWeight: 'bold',
  },
  fontSizeDark: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  contentDark: {
    backgroundColor: '#121212',
  },
  contentContainer: {
    padding: 20,
  },
  chapter: {
    minHeight: 400,
  },
  chapterTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  chapterTitleDark: {
    color: '#fff',
  },
  chapterContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  chapterContentDark: {
    color: '#e0e0e0',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  navigationDark: {
    borderTopColor: '#333',
  },
  navButton: {
    padding: 12,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  navButtonTextDisabled: {
    color: '#ccc',
  },
  pageIndicator: {
    flex: 1,
    alignItems: 'center',
  },
  pageText: {
    fontSize: 14,
    color: '#666',
  },
  pageTextDark: {
    color: '#999',
  },
  exportBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  exportBarDark: {
    borderTopColor: '#333',
    backgroundColor: '#1e1e1e',
  },
  exportButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    backgroundColor: '#2196F3',
  },
  exportButtonEPUB: {
    backgroundColor: '#4CAF50',
  },
  exportButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
