/// Entidade que representa um capítulo de uma Novel
/// 
/// Contém informações sobre o capítulo, incluindo seu título,
/// URL e conteúdo textual extraído.
class Chapter {
  /// URL do capítulo
  final String url;
  
  /// Título do capítulo
  final String title;
  
  /// Número do capítulo (se disponível)
  final int? number;
  
  /// Conteúdo textual do capítulo
  String? content;
  
  /// Indica se o conteúdo já foi baixado
  bool isDownloaded;
  
  /// Indica se houve erro ao baixar
  bool hasError;
  
  /// Mensagem de erro (se houver)
  String? errorMessage;

  Chapter({
    required this.url,
    required this.title,
    this.number,
    this.content,
    this.isDownloaded = false,
    this.hasError = false,
    this.errorMessage,
  });

  /// Cria uma cópia do Capítulo com alguns campos alterados
  Chapter copyWith({
    String? url,
    String? title,
    int? number,
    String? content,
    bool? isDownloaded,
    bool? hasError,
    String? errorMessage,
  }) {
    return Chapter(
      url: url ?? this.url,
      title: title ?? this.title,
      number: number ?? this.number,
      content: content ?? this.content,
      isDownloaded: isDownloaded ?? this.isDownloaded,
      hasError: hasError ?? this.hasError,
      errorMessage: errorMessage ?? this.errorMessage,
    );
  }

  /// Converte o Capítulo para Map
  Map<String, dynamic> toMap() {
    return {
      'url': url,
      'title': title,
      'number': number,
      'content': content,
      'isDownloaded': isDownloaded,
      'hasError': hasError,
      'errorMessage': errorMessage,
    };
  }

  /// Cria um Capítulo a partir de um Map
  factory Chapter.fromMap(Map<String, dynamic> map) {
    return Chapter(
      url: map['url'] as String,
      title: map['title'] as String,
      number: map['number'] as int?,
      content: map['content'] as String?,
      isDownloaded: map['isDownloaded'] as bool? ?? false,
      hasError: map['hasError'] as bool? ?? false,
      errorMessage: map['errorMessage'] as String?,
    );
  }
}
