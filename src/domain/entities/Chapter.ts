/**
 * Entidade que representa um capítulo de uma Novel
 * 
 * Contém informações sobre o capítulo, incluindo seu título,
 * URL e conteúdo textual extraído.
 */
export class Chapter {
  /** URL do capítulo */
  url: string;
  
  /** Título do capítulo */
  title: string;
  
  /** Número do capítulo (se disponível) */
  number?: number;
  
  /** Conteúdo textual do capítulo */
  content?: string;
  
  /** Indica se o conteúdo já foi baixado */
  isDownloaded: boolean;
  
  /** Indica se houve erro ao baixar */
  hasError: boolean;
  
  /** Mensagem de erro (se houver) */
  errorMessage?: string;

  constructor(
    url: string,
    title: string,
    number?: number,
    content?: string,
    isDownloaded: boolean = false,
    hasError: boolean = false,
    errorMessage?: string,
  ) {
    this.url = url;
    this.title = title;
    this.number = number;
    this.content = content;
    this.isDownloaded = isDownloaded;
    this.hasError = hasError;
    this.errorMessage = errorMessage;
  }

  /** Cria uma cópia do Capítulo com alguns campos alterados */
  copyWith(params: Partial<Chapter>): Chapter {
    return new Chapter(
      params.url ?? this.url,
      params.title ?? this.title,
      params.number ?? this.number,
      params.content ?? this.content,
      params.isDownloaded ?? this.isDownloaded,
      params.hasError ?? this.hasError,
      params.errorMessage ?? this.errorMessage,
    );
  }

  /** Converte o Capítulo para JSON */
  toJSON(): object {
    return {
      url: this.url,
      title: this.title,
      number: this.number,
      content: this.content,
      isDownloaded: this.isDownloaded,
      hasError: this.hasError,
      errorMessage: this.errorMessage,
    };
  }

  /** Cria um Capítulo a partir de JSON */
  static fromJSON(json: any): Chapter {
    return new Chapter(
      json.url,
      json.title,
      json.number,
      json.content,
      json.isDownloaded ?? false,
      json.hasError ?? false,
      json.errorMessage,
    );
  }
}
