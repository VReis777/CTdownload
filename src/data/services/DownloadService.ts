import { Chapter } from '../../domain/entities/Chapter';
import { NovelRepository } from '../../domain/repositories/NovelRepository';

/**
 * Serviço de download inteligente com controle de paralelismo
 * 
 * Este serviço gerencia o download de múltiplos capítulos com
 * recursos avançados como downloads em paralelo, retentativas
 * automáticas e salvamento parcial.
 */
export class DownloadService {
  private _novelRepository: NovelRepository;

  // Configurações de download
  private _parallelDownloads = 3;
  private _maxRetries = 3;
  private _retryDelay = 2000; // 2 segundos

  // Estado do download
  private _isPaused = false;
  private _isCancelled = false;
  private _retryCount: Map<string, number> = new Map();

  constructor(novelRepository: NovelRepository) {
    this._novelRepository = novelRepository;
  }

  /** Configura o número de downloads paralelos */
  setParallelDownloads(count: number): void {
    this._parallelDownloads = Math.max(1, Math.min(count, 10));
  }

  /** Configura o número máximo de retentativas */
  setMaxRetries(count: number): void {
    this._maxRetries = Math.max(0, Math.min(count, 10));
  }

  /** Configura o delay entre retentativas */
  setRetryDelay(delay: number): void {
    this._retryDelay = delay;
  }

  /** Pausa o download */
  pause(): void {
    this._isPaused = true;
  }

  /** Retoma o download */
  resume(): void {
    this._isPaused = false;
  }

  /** Cancela o download */
  cancel(): void {
    this._isCancelled = true;
  }

  /** Reseta o estado do serviço */
  reset(): void {
    this._isPaused = false;
    this._isCancelled = false;
    this._retryCount.clear();
  }

  /** Verifica se o download está pausado */
  get isPaused(): boolean {
    return this._isPaused;
  }

  /** Verifica se o download foi cancelado */
  get isCancelled(): boolean {
    return this._isCancelled;
  }

  /**
   * Baixa capítulos com controle inteligente
   * @param chapters - Lista de capítulos para baixar
   * @param onProgress - Callback de progresso (baixados, total)
   * @param onChapterComplete - Callback quando um capítulo é baixado
   * @param onError - Callback de erro
   */
  async downloadChapters(
    chapters: Chapter[],
    onProgress?: (downloaded: number, total: number) => void,
    onChapterComplete?: (chapter: Chapter) => void,
    onError?: (error: string) => void,
  ): Promise<Chapter[]> {
    this.reset();
    
    const downloadedChapters: Chapter[] = [];
    let completedCount = 0;
    const total = chapters.length;

    // Filtrar apenas capítulos não baixados
    const pendingChapters = chapters.filter(c => !c.isDownloaded && !c.hasError);

    if (pendingChapters.length === 0) {
      return chapters;
    }

    // Criar fila de downloads
    const queue = [...pendingChapters];

    while (queue.length > 0 && !this._isCancelled) {
      // Aguardar se estiver pausado
      while (this._isPaused && !this._isCancelled) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      if (this._isCancelled) break;

      // Pegar até _parallelDownloads itens da fila
      const batch: Chapter[] = [];
      for (let i = 0; i < this._parallelDownloads && queue.length > 0; i++) {
        batch.push(queue.shift()!);
      }

      // Executar batch em paralelo
      const batchResults = await Promise.all(
        batch.map(chapter => this.downloadChapterWithRetry(
          chapter,
          onChapterComplete,
          onError,
        )),
      );

      // Atualizar capítulos baixados
      for (const result of batchResults) {
        if (result !== null) {
          downloadedChapters.push(result);
        }
        completedCount++;
        onProgress?.(completedCount, total);
      }
    }

    // Retornar lista atualizada
    const updatedChapters = chapters.map(chapter => {
      const downloaded = downloadedChapters.find(c => c.url === chapter.url);
      return downloaded || chapter;
    });

    return updatedChapters;
  }

  /**
   * Baixa um capítulo com sistema de retentativas
   */
  private async downloadChapterWithRetry(
    chapter: Chapter,
    onChapterComplete?: (chapter: Chapter) => void,
    onError?: (error: string) => void,
  ): Promise<Chapter | null> {
    if (this._isCancelled) return null;

    const chapterKey = chapter.url;
    this._retryCount.set(chapterKey, 0);

    while ((this._retryCount.get(chapterKey) ?? 0) <= this._maxRetries && !this._isCancelled) {
      try {
        const content = await this._novelRepository.getChapterContent(chapter.url);
        
        const downloadedChapter = chapter.copyWith({
          content,
          isDownloaded: true,
          hasError: false,
          errorMessage: undefined,
        });

        onChapterComplete?.(downloadedChapter);
        return downloadedChapter;
      } catch (error) {
        const currentRetries = (this._retryCount.get(chapterKey) ?? 0) + 1;
        this._retryCount.set(chapterKey, currentRetries);
        
        if (currentRetries <= this._maxRetries) {
          await new Promise(resolve => setTimeout(resolve, this._retryDelay));
        } else {
          onError?.(`Erro ao baixar "${chapter.title}": ${error}`);
          return chapter.copyWith({
            hasError: true,
            errorMessage: String(error),
          });
        }
      }
    }

    return null;
  }
}
