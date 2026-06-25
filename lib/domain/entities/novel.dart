/// Entidade que representa uma Novel (obra literária)
/// 
/// Esta classe contém todas as informações principais sobre uma novel,
/// incluindo metadados e informações sobre seus capítulos.
class Novel {
  /// URL da página principal da novel
  final String url;
  
  /// Título da novel
  final String title;
  
  /// URL da imagem de capa
  final String? coverUrl;
  
  /// Nome do autor
  final String? author;
  
  /// Sinopse da obra
  final String? synopsis;
  
  /// Quantidade total de capítulos
  final int totalChapters;
  
  /// Data de extração dos dados
  final DateTime extractedAt;

  Novel({
    required this.url,
    required this.title,
    this.coverUrl,
    this.author,
    this.synopsis,
    required this.totalChapters,
    required this.extractedAt,
  });

  /// Cria uma cópia da Novel com alguns campos alterados
  Novel copyWith({
    String? url,
    String? title,
    String? coverUrl,
    String? author,
    String? synopsis,
    int? totalChapters,
    DateTime? extractedAt,
  }) {
    return Novel(
      url: url ?? this.url,
      title: title ?? this.title,
      coverUrl: coverUrl ?? this.coverUrl,
      author: author ?? this.author,
      synopsis: synopsis ?? this.synopsis,
      totalChapters: totalChapters ?? this.totalChapters,
      extractedAt: extractedAt ?? this.extractedAt,
    );
  }

  /// Converte a Novel para Map (para serialização)
  Map<String, dynamic> toMap() {
    return {
      'url': url,
      'title': title,
      'coverUrl': coverUrl,
      'author': author,
      'synopsis': synopsis,
      'totalChapters': totalChapters,
      'extractedAt': extractedAt.toIso8601String(),
    };
  }

  /// Cria uma Novel a partir de um Map
  factory Novel.fromMap(Map<String, dynamic> map) {
    return Novel(
      url: map['url'] as String,
      title: map['title'] as String,
      coverUrl: map['coverUrl'] as String?,
      author: map['author'] as String?,
      synopsis: map['synopsis'] as String?,
      totalChapters: map['totalChapters'] as int,
      extractedAt: DateTime.parse(map['extractedAt'] as String),
    );
  }
}
