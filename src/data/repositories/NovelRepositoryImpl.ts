import { Novel } from '../../domain/entities/Novel';
import { Chapter } from '../../domain/entities/Chapter';
import { NovelRepository } from '../../domain/repositories/NovelRepository';
import { ProviderFactory } from '../providers/ProviderFactory';

/**
 * Implementação do NovelRepository
 * 
 * Esta classe implementa a interface do repositório de novels,
 * utilizando os providers disponíveis para extrair dados.
 */
export class NovelRepositoryImpl implements NovelRepository {
  async getNovelInfo(url: string): Promise<Novel> {
    const provider = ProviderFactory.getProviderForUrl(url);
    
    if (!provider) {
      throw new Error('Nenhum provider encontrado para esta URL');
    }

    const novel = await provider.getNovel(url);
    
    // Atualizar o total de capítulos
    const chapters = await provider.getChapters(url);
    return novel.copyWith({ totalChapters: chapters.length });
  }

  async getChapterList(url: string): Promise<Chapter[]> {
    const provider = ProviderFactory.getProviderForUrl(url);
    
    if (!provider) {
      throw new Error('Nenhum provider encontrado para esta URL');
    }

    return await provider.getChapters(url);
  }

  async getChapterContent(chapterUrl: string): Promise<string> {
    const provider = ProviderFactory.getProviderForUrl(chapterUrl);
    
    if (!provider) {
      throw new Error('Nenhum provider encontrado para esta URL');
    }

    return await provider.getChapterContent(chapterUrl);
  }

  async downloadChapters(
    chapters: Chapter[],
    parallelDownloads: number = 3,
    onProgress?: (downloaded: number, total: number) => void,
  ): Promise<void> {
    const provider = ProviderFactory.getProviderForUrl(chapters[0].url);
    
    if (!provider) {
      throw new Error('Nenhum provider encontrado para esta URL');
    }

    let downloadedCount = 0;
    const total = chapters.length;
    const indexQueue: number[] = [];

    // Inicializar fila de índices
    for (let i = 0; i < chapters.length; i++) {
      indexQueue.push(i);
    }

    // Função para processar um capítulo
    const processChapter = async (index: number): Promise<void> => {
      try {
        const chapter = chapters[index];
        const content = await provider.getChapterContent(chapter.url);
        chapters[index] = chapter.copyWith({
          content,
          isDownloaded: true,
        });
        
        downloadedCount++;
        if (onProgress) {
          onProgress(downloadedCount, total);
        }
      } catch (error) {
        chapters[index] = chapters[index].copyWith({
          hasError: true,
          errorMessage: String(error),
        });
        
        downloadedCount++;
        if (onProgress) {
          onProgress(downloadedCount, total);
        }
      }
    };

    // Processar capítulos em paralelo
    while (indexQueue.length > 0) {
      // Pegar até parallelDownloads índices da fila
      const batch: number[] = [];
      for (let i = 0; i < parallelDownloads && indexQueue.length > 0; i++) {
        batch.push(indexQueue.shift()!);
      }

      // Executar batch em paralelo
      await Promise.all(
        batch.map((index) => processChapter(index)),
      );
    }
  }

  isUrlSupported(url: string): boolean {
    return ProviderFactory.isUrlSupported(url);
  }
}
