/**
 * Entidade que contém os metadados para geração do EPUB
 * 
 * Esta classe armazena todas as informações necessárias
 * para criar um arquivo EPUB válido e bem estruturado.
 */
export class EpubMetadata {
  /** Título da obra */
  title: string;
  
  /** Nome do autor */
  author?: string;
  
  /** Idioma do conteúdo (ex: pt-BR) */
  language: string;
  
  /** Sinopse da obra */
  description?: string;
  
  /** URL da capa */
  coverUrl?: string;
  
  /** Dados binários da capa (após download) */
  coverData?: string; // Base64 encoded
  
  /** Data de publicação */
  publishDate?: Date;
  
  /** Editora */
  publisher?: string;
  
  /** Identificador único (ISBN ou UUID) */
  identifier?: string;
  
  /** Tags/assuntos da obra */
  subjects?: string[];

  constructor(
    title: string,
    author?: string,
    language: string = 'pt-BR',
    description?: string,
    coverUrl?: string,
    coverData?: string,
    publishDate?: Date,
    publisher?: string,
    identifier?: string,
    subjects?: string[],
  ) {
    this.title = title;
    this.author = author;
    this.language = language;
    this.description = description;
    this.coverUrl = coverUrl;
    this.coverData = coverData;
    this.publishDate = publishDate;
    this.publisher = publisher;
    this.identifier = identifier;
    this.subjects = subjects;
  }

  /** Cria uma cópia dos metadados com alguns campos alterados */
  copyWith(params: Partial<EpubMetadata>): EpubMetadata {
    return new EpubMetadata(
      params.title ?? this.title,
      params.author ?? this.author,
      params.language ?? this.language,
      params.description ?? this.description,
      params.coverUrl ?? this.coverUrl,
      params.coverData ?? this.coverData,
      params.publishDate ?? this.publishDate,
      params.publisher ?? this.publisher,
      params.identifier ?? this.identifier,
      params.subjects ?? this.subjects,
    );
  }

  /** Converte os metadados para JSON */
  toJSON(): object {
    return {
      title: this.title,
      author: this.author,
      language: this.language,
      description: this.description,
      coverUrl: this.coverUrl,
      publishDate: this.publishDate?.toISOString(),
      publisher: this.publisher,
      identifier: this.identifier,
      subjects: this.subjects,
    };
  }
}
