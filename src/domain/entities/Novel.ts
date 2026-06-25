/**
 * Entidade que representa uma Novel (obra literária)
 * 
 * Esta classe contém todas as informações principais sobre uma novel,
 * incluindo metadados e informações sobre seus capítulos.
 */
export class Novel {
  /** URL da página principal da novel */
  url: string;
  
  /** Título da novel */
  title: string;
  
  /** URL da imagem de capa */
  coverUrl?: string;
  
  /** Nome do autor */
  author?: string;
  
  /** Sinopse da obra */
  synopsis?: string;
  
  /** Quantidade total de capítulos */
  totalChapters: number;
  
  /** Data de extração dos dados */
  extractedAt: Date;

  constructor(
    url: string,
    title: string,
    totalChapters: number,
    coverUrl?: string,
    author?: string,
    synopsis?: string,
    extractedAt: Date = new Date(),
  ) {
    this.url = url;
    this.title = title;
    this.coverUrl = coverUrl;
    this.author = author;
    this.synopsis = synopsis;
    this.totalChapters = totalChapters;
    this.extractedAt = extractedAt;
  }

  /** Cria uma cópia da Novel com alguns campos alterados */
  copyWith(params: Partial<Novel>): Novel {
    return new Novel(
      params.url ?? this.url,
      params.title ?? this.title,
      params.totalChapters ?? this.totalChapters,
      params.coverUrl ?? this.coverUrl,
      params.author ?? this.author,
      params.synopsis ?? this.synopsis,
      params.extractedAt ?? this.extractedAt,
    );
  }

  /** Converte a Novel para JSON */
  toJSON(): object {
    return {
      url: this.url,
      title: this.title,
      coverUrl: this.coverUrl,
      author: this.author,
      synopsis: this.synopsis,
      totalChapters: this.totalChapters,
      extractedAt: this.extractedAt.toISOString(),
    };
  }

  /** Cria uma Novel a partir de JSON */
  static fromJSON(json: any): Novel {
    return new Novel(
      json.url,
      json.title,
      json.totalChapters,
      json.coverUrl,
      json.author,
      json.synopsis,
      new Date(json.extractedAt),
    );
  }
}
