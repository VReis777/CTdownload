import { EpubMetadata } from '../entities/EpubMetadata';
import { Chapter } from '../entities/Chapter';
import { DownloadedEpub } from '../entities/DownloadedEpub';

/**
 * Interface do repositório de EPUB
 * 
 * Define os contratos para geração e gerenciamento de arquivos EPUB.
 */
export interface EpubRepository {
  /**
   * Gera um arquivo EPUB a partir dos metadados e capítulos
   * @param metadata - Metadados do EPUB
   * @param chapters - Lista de capítulos com conteúdo
   * @param outputPath - Caminho onde o EPUB será salvo
   * @returns O caminho do arquivo EPUB gerado
   */
  generateEpub(
    metadata: EpubMetadata,
    chapters: Chapter[],
    outputPath: string,
  ): Promise<string>;

  /**
   * Salva um EPUB na biblioteca local
   * @param downloadedEpub - Informações do EPUB baixado
   */
  saveToLibrary(downloadedEpub: DownloadedEpub): Promise<void>;

  /**
   * Obtém todos os EPUBs da biblioteca local
   * @returns Lista de EPUBs baixados
   */
  getLibrary(): Promise<DownloadedEpub[]>;

  /**
   * Remove um EPUB da biblioteca
   * @param id - Identificador do EPUB a remover
   */
  removeFromLibrary(id: string): Promise<void>;

  /**
   * Atualiza o progresso de leitura de um EPUB
   * @param id - Identificador do EPUB
   * @param progress - Progresso de leitura (0.0 a 1.0)
   * @param lastPage - Última página lida
   */
  updateReadingProgress(
    id: string,
    progress: number,
    lastPage?: number,
  ): Promise<void>;

  /**
   * Obtém um EPUB específico por ID
   * @param id - Identificador do EPUB
   * @returns O EPUB ou null se não encontrado
   */
  getEpubById(id: string): Promise<DownloadedEpub | null>;
}
