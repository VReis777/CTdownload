import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { useHome } from '../contexts/HomeContext';
import { useDownload } from '../contexts/DownloadContext';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  ChapterList: undefined;
  Library: undefined;
};

type ChapterListScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ChapterList'>;

interface ChapterListScreenProps {
  navigation: ChapterListScreenNavigationProp;
}

/**
 * Tela de listagem de capítulos
 * 
 * Exibe a lista de capítulos de uma novel, permitindo seleção
 * e download dos mesmos para geração de EPUB.
 */
export const ChapterListScreen: React.FC<ChapterListScreenProps> = ({ navigation }) => {
  const { currentNovel, chapters } = useHome();
  const {
    setChapters,
    isDownloading,
    isGeneratingEpub,
    downloadedCount,
    totalChapters,
    downloadProgress,
    startDownload,
    pauseDownload,
    resumeDownload,
    cancelDownload,
    generateEpub,
    lastDownloadedEpub,
    errorMessage,
    clearError,
  } = useDownload();

  const [selectedChapters, setSelectedChapters] = useState<Set<number>>(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [showRangeModal, setShowRangeModal] = useState(false);
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('');

  // Inicializar capítulos no download provider
  useEffect(() => {
    if (chapters && chapters.length > 0) {
      setChapters(chapters);
      setRangeEnd(chapters.length.toString());
    }
  }, [chapters]);

  const toggleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    
    if (newSelectAll && chapters) {
      setSelectedChapters(new Set(chapters.map((_, i) => i)));
    } else {
      setSelectedChapters(new Set());
    }
  };

  const toggleChapter = (index: number) => {
    const newSelected = new Set(selectedChapters);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedChapters(newSelected);
  };

  const handleRangeSelect = () => {
    const start = parseInt(rangeStart) || 1;
    const end = parseInt(rangeEnd) || (chapters?.length || 0);

    if (start >= 1 && end <= (chapters?.length || 0) && start <= end) {
      const newSelected = new Set<number>();
      for (let i = start - 1; i < end; i++) {
        newSelected.add(i);
      }
      setSelectedChapters(newSelected);
      setShowRangeModal(false);
    } else {
      Alert.alert('Erro', 'Intervalo inválido');
    }
  };

  const handleDownload = async () => {
    if (!chapters) return;

    const selected = Array.from(selectedChapters).map(i => chapters[i]);
    if (selected.length === 0) {
      Alert.alert('Aviso', 'Selecione pelo menos um capítulo');
      return;
    }

    await startDownload(selected);
  };

  const handleGenerateEpub = async () => {
    Alert.alert(
      'Gerar EPUB',
      'Deseja gerar o arquivo EPUB com os capítulos baixados?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Gerar',
          onPress: async () => {
            await generateEpub(
              currentNovel?.title || 'Novel',
              currentNovel?.author,
              currentNovel?.synopsis,
              currentNovel?.coverUrl,
            );

            if (lastDownloadedEpub) {
              Alert.alert(
                'Sucesso!',
                'EPUB gerado e salvo na biblioteca.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      navigation.goBack();
                      navigation.navigate('Library');
                    },
                  },
                ],
              );
            }
          },
        },
      ],
    );
  };

  if (!currentNovel || !chapters) {
    return (
      <View style={styles.container}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Informações da novel */}
      <View style={styles.novelInfo}>
        <Text style={styles.novelTitle}>{currentNovel.title}</Text>
        {currentNovel.author && (
          <Text style={styles.novelAuthor}>Autor: {currentNovel.author}</Text>
        )}
        <Text style={styles.novelChapters}>{chapters.length} capítulos</Text>
      </View>

      {/* Barra de seleção */}
      <View style={styles.selectionBar}>
        <Text style={styles.selectionText}>
          {selectedChapters.size} selecionados
        </Text>
        <TouchableOpacity onPress={toggleSelectAll}>
          <Text style={styles.selectAllText}>
            {selectAll ? '☑' : '☐'} Selecionar todos
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowRangeModal(true)}>
          <Text style={styles.rangeText}>🔢 Intervalo</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de capítulos */}
      <ScrollView style={styles.chapterList}>
        {chapters.map((chapter, index) => {
          const isSelected = selectedChapters.has(index);
          const isDownloaded = chapter.isDownloaded;
          const hasError = chapter.hasError;

          return (
            <TouchableOpacity
              key={index}
              style={[styles.chapterItem, isSelected && styles.chapterItemSelected]}
              onPress={() => toggleChapter(index)}
            >
              <View style={styles.chapterLeft}>
                <Text style={styles.chapterCheckbox}>
                  {isSelected ? '☑' : '☐'}
                </Text>
                {chapter.number && (
                  <View style={styles.chapterNumber}>
                    <Text style={styles.chapterNumberText}>{chapter.number}</Text>
                  </View>
                )}
                <Text style={styles.chapterTitle} numberOfLines={2}>
                  {chapter.title}
                </Text>
              </View>
              <View style={styles.chapterStatus}>
                {isDownloaded && <Text style={styles.statusDownloaded}>✓</Text>}
                {hasError && <Text style={styles.statusError}>✗</Text>}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Barra inferior */}
      {selectedChapters.size > 0 && (
        <View style={styles.bottomBar}>
          {/* Progresso do download */}
          {isDownloading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${downloadProgress * 100}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {downloadedCount} / {totalChapters}
              </Text>
            </View>
          )}

          {/* Botões */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, isDownloading && styles.buttonDisabled]}
              onPress={handleDownload}
              disabled={isDownloading || isGeneratingEpub}
            >
              <Text style={styles.buttonText}>
                {isDownloading ? 'Baixando...' : '📥 Baixar Selecionados'}
              </Text>
            </TouchableOpacity>

            {isDownloading && (
              <TouchableOpacity
                style={styles.controlButton}
                onPress={isDownloading ? resumeDownload : pauseDownload}
              >
                <Text style={styles.controlButtonText}>
                  {isDownloading ? '⏸' : '▶'}
                </Text>
              </TouchableOpacity>
            )}

            {isDownloading && (
              <TouchableOpacity
                style={[styles.controlButton, styles.cancelButton]}
                onPress={cancelDownload}
              >
                <Text style={styles.controlButtonText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Botão de gerar EPUB */}
          {downloadedCount > 0 && !isDownloading && (
            <TouchableOpacity
              style={[styles.button, styles.generateButton]}
              onPress={handleGenerateEpub}
              disabled={isGeneratingEpub}
            >
              <Text style={styles.buttonText}>
                {isGeneratingEpub ? 'Gerando...' : '📚 Gerar EPUB'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Modal de seleção de intervalo */}
      <Modal
        visible={showRangeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRangeModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecionar Intervalo</Text>
            <View style={styles.rangeInputs}>
              <TextInput
                style={styles.rangeInput}
                placeholder="Do capítulo"
                value={rangeStart}
                onChangeText={setRangeStart}
                keyboardType="numeric"
              />
              <Text style={styles.rangeSeparator}>até</Text>
              <TextInput
                style={styles.rangeInput}
                placeholder="Até o capítulo"
                value={rangeEnd}
                onChangeText={setRangeEnd}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowRangeModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleRangeSelect}
              >
                <Text style={styles.modalButtonText}>Selecionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  novelInfo: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  novelTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  novelAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  novelChapters: {
    fontSize: 14,
    color: '#666',
  },
  selectionBar: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectionText: {
    fontWeight: 'bold',
  },
  selectAllText: {
    color: '#2196F3',
  },
  rangeText: {
    color: '#2196F3',
  },
  chapterList: {
    flex: 1,
  },
  chapterItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chapterItemSelected: {
    backgroundColor: '#e3f2fd',
  },
  chapterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  chapterCheckbox: {
    fontSize: 20,
    marginRight: 12,
  },
  chapterNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chapterNumberText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chapterTitle: {
    flex: 1,
    fontSize: 14,
  },
  chapterStatus: {
    flexDirection: 'row',
  },
  statusDownloaded: {
    color: '#4CAF50',
    fontSize: 18,
  },
  statusError: {
    color: '#f44336',
    fontSize: 18,
  },
  bottomBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    padding: 16,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2196F3',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  button: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  controlButton: {
    width: 50,
    backgroundColor: '#FF9800',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: '#f44336',
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 18,
  },
  generateButton: {
    backgroundColor: '#4CAF50',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 12,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  rangeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  rangeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    textAlign: 'center',
  },
  rangeSeparator: {
    marginHorizontal: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  modalButtonConfirm: {
    backgroundColor: '#2196F3',
    marginLeft: 8,
  },
  modalButtonText: {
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
