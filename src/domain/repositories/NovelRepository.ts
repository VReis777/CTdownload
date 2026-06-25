import { Novel } from '../entities/Novel';
import { Chapter } from '../entities/Chapter';

/**
 * Interface do repositório de novels
 * 
 * Define os contratos que qualquer implementação de repositório
 * deve seguir para gerenciar a extração de dados de novels.
 */
export interface NovelRepository {
  /**
   * Extrai informações básicas de uma novel a partir de sua URL
   * @param url - URL da página principal da novel
   * @returns A Novel com metadados básicos
   */
  getNovelInfo(url: string): Promise<Novel>;

  /**
   * Obtém a lista de capítulos de uma novel
   * @param url - URL da página principal da novel
   * @returns Lista de todos os capítulos disponíveis
   */
  getChapterList(url: string): Promise<Chapter[]>;

  /**
   * Baixa o conteúdo de um capítulo específico
   * @param chapterUrl - URL do capítulo
   * @returns O conteúdo textual do capítulo
   */
  getChapterContent(chapterUrl: string): Promise<string>;

  /**
   * Baixa múltiplos capítulos em paralelo
   * @param chapters - Lista de capítulos para baixar
   * @param parallelDownloads - Número de downloads simultâneos
   * @param onProgress - Callback para reportar progresso
   */
  downloadChapters(
    chapters: Chapter[],
    parallelDownloads?: number,
    onProgress?: (downloaded: number, totalH: number) => void,
  ): Promise<void>;

  /**
   * Verifica se uma URL é suportada pelo repositório
   * @param url - URL para verificar
   * @returns true se o repositório pode processar esta URL
   */
  isUrlSupported(url: string): boolean;
}
