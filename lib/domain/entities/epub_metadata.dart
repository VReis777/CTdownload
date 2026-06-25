/// Entidade que contém os metadados para geração do EPUB
/// 
/// Esta classe armazena todas as informações necessárias
/// para criar um arquivo EPUB válido e bem estruturado.
class EpubMetadata {
  /// Título da obra
  final String title;
  
  /// Nome do autor
  final String? author;
  
  /// Idioma do conteúdo (ex: pt-BR)
  final String language;
  
  /// Sinopse da obra
  final String? description;
  
  /// URL da capa
  final String? coverUrl;
  
  /// Dados binários da capa (após download)
  List<int>? coverData;
  
  /// Data de publicação
  final DateTime? publishDate;
  
  /// Editora
  final String? publisher;
  
  /// Identificador único (ISBN ou UUID)
  final String? identifier;
  
  /// Tags/assuntos da obra
  final List<String>? subjects;

  EpubMetadata({
    required this.title,
    this.author,
    this.language = 'pt-BR',
    this.description,
    this.coverUrl,
    this.coverData,
    this.publishDate,
    this.publisher,
    this.identifier,
    this.subjects,
  });

  /// Cria uma cópia dos metadados com alguns campos alterados
  EpubMetadata copyWith({
    String? title,
    String? author,
    String? language,
    String? description,
    String? coverUrl,
    List<int>? coverData,
    DateTime? publishDate,
    String? publisher,
    String? identifier,
    List<String>? subjects,
  }) {
    return EpubMetadata(
      title: title ?? this.title,
      author: author ?? this.author,
      language: language ?? this.language,
      description: description ?? this.description,
      coverUrl: coverUrl ?? this.coverUrl,
      coverData: coverData ?? this.coverData,
      publishDate: publishDate ?? this.publishDate,
      publisher: publisher ?? this.publisher,
      identifier: identifier ?? this.identifier,
      subjects: subjects ?? this.subjects,
    );
  }

  /// Converte os metadados para Map
  Map<String, dynamic> toMap() {
    return {
      'title': title,
      'author': author,
      'language': language,
      'description': description,
      'coverUrl': coverUrl,
      'publishDate': publishDate?.toIso8601String(),
      'publisher': publisher,
      'identifier': identifier,
      'subjects': subjects,
    };
  }
}
