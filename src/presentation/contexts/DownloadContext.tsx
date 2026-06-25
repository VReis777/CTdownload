import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Chapter } from '../../domain/entities/Chapter';
import { EpubMetadata } from '../../domain/entities/EpubMetadata';
import { DownloadedEpub } from '../../domain/entities/DownloadedEpub';
import { NovelRepositoryImpl } from '../../data/repositories/NovelRepositoryImpl';
import { EpubRepositoryImpl } from '../../data/repositories/EpubRepositoryImpl';
import { DownloadService } from '../../data/services/DownloadService';

/**
 * Contexto para gerenciar o download e geração de EPUB
 * 
 * Gerencia o processo de download de capítulos, geração do EPUB
 * e salvamento na biblioteca local.
 */
interface DownloadContextType {
  chapters: Chapter[];
  isDownloading: boolean;
  isGeneratingEpub: boolean;
  downloadedCount: number;
  totalChapters: number;
  errorMessage: string | null;
  lastDownloadedEpub: DownloadedEpub | null;
  downloadProgress: number;
  setChapters: (chapters: Chapter[]) => void;
  startDownload: (selectedChapters: Chapter[]) => Promise<void>;
  pauseDownload: () => void;
  resumeDownload: () => void;
  cancelDownload: () => void;
  generateEpub: (
    title: string,
    author?: string,
    synopsis?: string,
    coverUrl?: string,
  ) => Promise<void>;
  clearState: () => void;
  clearError: () => void;
}

const DownloadContext = createContext<DownloadContextType | undefined>(undefined);

export const useDownload = () => {
  const context = useContext(DownloadContext);
  if (!context) {
    throw new Error('useDownload must be used within a DownloadProvider');
  }
  return context;
};

interface DownloadProviderProps {
  children: ReactNode;
}

export const DownloadProvider: React.FC<DownloadProviderProps> = ({ children }) => {
  const [chapters, setChaptersState] = useState<Chapter[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isGeneratingEpub, setIsGeneratingEpub] = useState(false);
  const [downloadedCount, setDownloadedCount] = useState(0);
  const [totalChapters, setTotalChapters] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastDownloadedEpub, setLastDownloadedEpub] = useState<DownloadedEpub | null>(null);

  const novelRepository = new NovelRepositoryImpl();
  const epubRepository = new EpubRepositoryImpl();
  const downloadService = new DownloadService(novelRepository);

  const downloadProgress = totalChapters > 0 ? downloadedCount / totalChapters : 0;

  /**
   * Define os capítulos para download
   */
  const setChapters = (newChapters: Chapter[]) => {
    setChaptersState(newChapters);
    setTotalChapters(newChapters.length);
    setDownloadedCount(0);
  };

  /**
   * Inicia o download dos capítulos selecionados
   */
  const startDownload = async (selectedChapters: Chapter[]) => {
    setIsDownloading(true);
    setErrorMessage(null);
    setDownloadedCount(0);
    setTotalChapters(selectedChapters.length);

    try {
      const downloadedChapters = await downloadService.downloadChapters(
        selectedChapters,
        (downloaded, total) => {
          setDownloadedCount(downloaded);
        },
        (chapter) => {
          // Capítulo baixado com sucesso
        },
        (error) => {
          setErrorMessage(error);
        },
      );

      // Atualizar lista de capítulos com os baixados
      const updatedChapters = chapters.map(chapter => {
        const downloaded = downloadedChapters.find(c => c.url === chapter.url);
        return downloaded || chapter;
      });

      setChaptersState(updatedChapters);
      setIsDownloading(false);
    } catch (error) {
      setErrorMessage(String(error));
      setIsDownloading(false);
    }
  };

  /**
   * Pausa o download
   */
  const pauseDownload = () => {
    downloadService.pause();
  };

  /**
   * Retoma o download
   */
  const resumeDownload = () => {
    downloadService.resume();
  };

  /**
   * Cancela o download
   */
  const cancelDownload = () => {
    downloadService.cancel();
    setIsDownloading(false);
  };

  /**
   * Gera o EPUB com os capítulos baixados
   */
  const generateEpub = async (
    title: string,
    author?: string,
    synopsis?: string,
    coverUrl?: string,
  ) => {
    setIsGeneratingEpub(true);
    setErrorMessage(null);

    try {
      // Filtrar apenas capítulos baixados com sucesso
      const successfulChapters = chapters.filter(
        c => c.isDownloaded && c.content && c.content.length > 0
      );

      if (successfulChapters.length === 0) {
        throw new Error('Nenhum capítulo foi baixado com sucesso.');
      }

      // Criar metadados
      const metadata = new EpubMetadata(
        title,
        author,
        'pt-BR',
        synopsis,
        coverUrl,
      );

      // Obter diretório para salvar
      const appDir = await epubRepository.getAppDirectory();
      const firstChapter = successfulChapters[0].number ?? 1;
      const lastChapter = successfulChapters[successfulChapters.length - 1].number ?? successfulChapters.length;
      const fileName = epubRepository.generateFileName(title, firstChapter, lastChapter);
      const outputPath = fileName;

      // Gerar EPUB
      const filePath = await epubRepository.generateEpub(metadata, successfulChapters, outputPath);

      // Obter tamanho do arquivo
      const fileInfo = await (await import('expo-file-system')).getInfoAsync(filePath);
      const fileSize = fileInfo.size || 0;

      // Criar registro na biblioteca
      const downloadedEpub = new DownloadedEpub(
        epubRepository.generateId(),
        title,
        filePath,
        successfulChapters.length,
        new Date(),
        fileSize,
        author,
        coverUrl,
      );

      // Salvar na biblioteca
      await epubRepository.saveToLibrary(downloadedEpub);

      setLastDownloadedEpub(downloadedEpub);
      setIsGeneratingEpub(false);
    } catch (error) {
      setErrorMessage(String(error));
      setIsGeneratingEpub(false);
    }
  };

  /**
   * Limpa o estado
   */
  const clearState = () => {
    setChaptersState([]);
    setIsDownloading(false);
    setIsGeneratingEpub(false);
    setDownloadedCount(0);
    setTotalChapters(0);
    setErrorMessage(null);
    setLastDownloadedEpub(null);
  };

  /**
   * Limpa mensagens de erro
   */
  const clearError = () => {
    setErrorMessage(null);
  };

  return (
    <DownloadContext.Provider
      value={{
        chapters,
        isDownloading,
        isGeneratingEpub,
        downloadedCount,
        totalChapters,
        errorMessage,
        lastDownloadedEpub,
        downloadProgress,
        setChapters,
        startDownload,
        pauseDownload,
        resumeDownload,
        cancelDownload,
        generateEpub,
        clearState,
        clearError,
      }}
    >
      {children}
    </DownloadContext.Provider>
  );
};
