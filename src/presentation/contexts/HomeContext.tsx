import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Novel } from '../../domain/entities/Novel';
import { Chapter } from '../../domain/entities/Chapter';
import { NovelRepositoryImpl } from '../../data/repositories/NovelRepositoryImpl';

/**
 * Contexto para gerenciar o estado da tela inicial
 * 
 * Gerencia a análise de URLs de novels e extração de informações.
 */
interface HomeContextType {
  currentNovel: Novel | null;
  chapters: Chapter[] | null;
  isLoading: boolean;
  errorMessage: string | null;
  hasData: boolean;
  analyzeNovel: (url: string) => Promise<void>;
  clearData: () => void;
  clearError: () => void;
}

const HomeContext = createContext<HomeContextType | undefined>(undefined);

export const useHome = () => {
  const context = useContext(HomeContext);
  if (!context) {
    throw new Error('useHome must be used within a HomeProvider');
  }
  return context;
};

interface HomeProviderProps {
  children: ReactNode;
}

export const HomeProvider: React.FC<HomeProviderProps> = ({ children }) => {
  const [currentNovel, setCurrentNovel] = useState<Novel | null>(null);
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const novelRepository = new NovelRepositoryImpl();

  const hasData = currentNovel !== null && chapters !== null;

  /**
   * Analisa a URL da novel e extrai informações
   */
  const analyzeNovel = async (url: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setCurrentNovel(null);
    setChapters(null);

    try {
      // Validar URL
      if (!novelRepository.isUrlSupported(url)) {
        throw new Error('URL não suportada. Use uma URL do Central Novel.');
      }

      // Extrair informações da novel
      const novel = await novelRepository.getNovelInfo(url);
      setCurrentNovel(novel);

      // Extrair lista de capítulos
      const chapterList = await novelRepository.getChapterList(url);
      setChapters(chapterList);

      setIsLoading(false);
    } catch (error) {
      setErrorMessage(String(error));
      setIsLoading(false);
    }
  };

  /**
   * Limpa os dados atuais
   */
  const clearData = () => {
    setCurrentNovel(null);
    setChapters(null);
    setErrorMessage(null);
  };

  /**
   * Limpa mensagens de erro
   */
  const clearError = () => {
    setErrorMessage(null);
  };

  return (
    <HomeContext.Provider
      value={{
        currentNovel,
        chapters,
        isLoading,
        errorMessage,
        hasData,
        analyzeNovel,
        clearData,
        clearError,
      }}
    >
      {children}
    </HomeContext.Provider>
  );
};
