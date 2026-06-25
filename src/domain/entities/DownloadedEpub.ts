/**
 * Entidade que representa um EPUB baixado e salvo localmente
 * 
 * Esta classe é usada para gerenciar a biblioteca local de EPUBs,
 * permitindo rastrear quais obras foram baixadas e seus metadados.
 */
export class DownloadedEpub {
  /** Identificador único do EPUB */
  id: string;
  
  /** Título da obra */
  title: string;
  
  /** Nome do autor */
  author?: string;
  
  /** URL da capa (para exibição na biblioteca) */
  coverUrl?: string;
  
  /** Caminho do arquivo EPUB no sistema de arquivos */
  filePath: string;
  
  /** Quantidade de capítulos no EPUB */
  chapterCount: number;
  
  /** Data de download */
  downloadDate: Date;
  
  /** Tamanho do arquivo em bytes */
  fileSize: number;
  
  /** URL original da novel */
  originalUrl?: string;
  
  /** Progresso de leitura (0.0 a 1.0) */
  readingProgress: number;
  
  /** Última página lida */
  lastPageRead?: number;

  constructor(
    id: string,
    title: string,
    filePath: string,
    chapterCount: number,
    downloadDate: Date,
    fileSize: number,
    author?: string,
    coverUrl?: string,
    originalUrl?: string,
    readingProgress: number = 0,
    lastPageRead?: number,
  ) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.coverUrl = coverUrl;
    this.filePath = filePath;
    this.chapterCount = chapterCount;
    this.downloadDate = downloadDate;
    this.fileSize = fileSize;
    this.originalUrl = originalUrl;
    this.readingProgress = readingProgress;
    this.lastPageRead = lastPageRead;
  }

  /** Cria uma cópia do DownloadedEpub com alguns campos alterados */
  copyWith(params: Partial<DownloadedEpub>): DownloadedEpub {
    return new DownloadedEpub(
      params.id ?? this.id,
      params.title ?? this.title,
      params.filePath ?? this.filePath,
      params.chapterCount ?? this.chapterCount,
      params.downloadDate ?? this.downloadDate,
      params.fileSize ?? this.fileSize,
      params.author ?? this.author,
      params.coverUrl ?? this.coverUrl,
      params.originalUrl ?? this.originalUrl,
      params.readingProgress ?? this.readingProgress,
      params.lastPageRead ?? this.lastPageRead,
    );
  }

  /** Formata o tamanho do arquivo para exibição human-readable */
  get formattedFileSize(): string {
    if (this.fileSize < 1024) {
      return `${this.fileSize} B`;
    } else if (this.fileSize < 1024 * 1024) {
      return `${(this.fileSize / 1024).toFixed(1)} KB`;
    } else {
      return `${(this.fileSize / (1024 * 1024)).toFixed(1)} MB`;
    }
  }

  /** Formata a data de download para exibição */
  get formattedDownloadDate(): string {
    return `${this.downloadDate.getDate()}/${this.downloadDate.getMonth() + 1}/${this.downloadDate.getFullYear()}`;
  }

  /** Converte para JSON */
  toJSON(): object {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      coverUrl: this.coverUrl,
      filePath: this.filePath,
      chapterCount: this.chapterCount,
      downloadDate: this.downloadDate.toISOString(),
      fileSize: this.fileSize,
      originalUrl: this.originalUrl,
      readingProgress: this.readingProgress,
      lastPageRead: this.lastPageRead,
    };
  }

  /** Cria a partir de JSON */
  static fromJSON(json: any): DownloadedEpub {
    return new DownloadedEpub(
      json.id,
      json.title,
      json.filePath,
      json.chapterCount,
      new Date(json.downloadDate),
      json.fileSize,
      json.author,
      json.coverUrl,
      json.originalUrl,
      json.readingProgress ?? 0,
      json.lastPageRead,
    );
  }
}
