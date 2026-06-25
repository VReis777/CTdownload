import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { DownloadedEpub } from '../../domain/entities/DownloadedEpub';
import { EpubRepositoryImpl } from '../../data/repositories/EpubRepositoryImpl';

/**
 * Contexto para gerenciar a biblioteca local de EPUBs
 * 
 * Gerencia o carregamento, remoção e atualização de EPUBs
 * salvos localmente no dispositivo.
 */
interface LibraryContextType {
  library: DownloadedEpub[];
  isLoading: boolean;
  errorMessage: string | null;
  libraryCount: number;
  loadLibrary: () => Promise<void>;
  removeEpub: (id: string) => Promise<void>;
  updateReadingProgress: (id: string, progress: number, lastPage?: number) => Promise<void>;
  getEpubById: (id: string) => Promise<DownloadedEpub | null>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};

interface LibraryProviderProps {
  children: ReactNode;
}

export const LibraryProvider: React.FC<LibraryProviderProps> = ({ children }) => {
  const [library, setLibrary] = useState<DownloadedEpub[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const epubRepository = new EpubRepositoryImpl();
  const libraryCount = library.length;

  /**
   * Carrega a biblioteca local
   */
  const loadLibrary = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const epubLibrary = await epubRepository.getLibrary();
      setLibrary(epubLibrary);
      setIsLoading(false);
    } catch (error) {
      setErrorMessage(String(error));
      setIsLoading(false);
    }
  };

  /**
   * Carrega a biblioteca ao montar o provider
   */
  useEffect(() => {
    loadLibrary();
  }, []);

  /**
   * Remove um EPUB da biblioteca
   */
  const removeEpub = async (id: string) => {
    try {
      await epubRepository.removeFromLibrary(id);
      await loadLibrary();
    } catch (error) {
      setErrorMessage(String(error));
    }
  };

  /**
   * Atualiza o progresso de leitura
   */
  const updateReadingProgress = async (id: string, progress: number, lastPage?: number) => {
    try {
      await epubRepository.updateReadingProgress(id, progress, lastPage);
      await loadLibrary();
    } catch (error) {
      setErrorMessage(String(error));
    }
  };

  /**
   * Obtém um EPUB por ID
   */
  const getEpubById = async (id: string) => {
    try {
      return await epubRepository.getEpubById(id);
    } catch (error) {
      setErrorMessage(String(error));
      return null;
    }
  };

  /**
   * Recarrega a biblioteca
   */
  const refresh = async () => {
    await loadLibrary();
  };

  /**
   * Limpa mensagens de erro
   */
  const clearError = () => {
    setErrorMessage(null);
  };

  return (
    <LibraryContext.Provider
      value={{
        library,
        isLoading,
        errorMessage,
        libraryCount,
        loadLibrary,
        removeEpub,
        updateReadingProgress,
        getEpubById,
        refresh,
        clearError,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};
