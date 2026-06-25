import 'package:hive/hive.dart';

part 'downloaded_epub.g.dart';

/// Entidade que representa um EPUB baixado e salvo localmente
/// 
/// Esta classe é usada para gerenciar a biblioteca local de EPUBs,
/// permitindo rastrear quais obras foram baixadas e seus metadados.
@HiveType(typeId: 0)
class DownloadedEpub extends HiveObject {
  /// Identificador único do EPUB
  @HiveField(0)
  final String id;
  
  /// Título da obra
  @HiveField(1)
  final String title;
  
  /// Nome do autor
  @HiveField(2)
  final String? author;
  
  /// URL da capa (para exibição na biblioteca)
  @HiveField(3)
  final String? coverUrl;
  
  /// Caminho do arquivo EPUB no sistema de arquivos
  @HiveField(4)
  final String filePath;
  
  /// Quantidade de capítulos no EPUB
  @HiveField(5)
  final int chapterCount;
  
  /// Data de download
  @HiveField(6)
  final DateTime downloadDate;
  
  /// Tamanho do arquivo em bytes
  @HiveField(7)
  final int fileSize;
  
  /// URL original da novel
  @HiveField(8)
  final String? originalUrl;
  
  /// Progresso de leitura (0.0 a 1.0)
  @HiveField(9)
  double readingProgress;
  
  /// Última página lida
  @HiveField(10)
  int? lastPageRead;

  DownloadedEpub({
    required this.id,
    required this.title,
    this.author,
    this.coverUrl,
    required this.filePath,
    required this.chapterCount,
    required this.downloadDate,
    required this.fileSize,
    this.originalUrl,
    this.readingProgress = 0.0,
    this.lastPageRead,
  });

  /// Cria uma cópia do DownloadedEpub com alguns campos alterados
  DownloadedEpub copyWith({
    String? id,
    String? title,
    String? author,
    String? coverUrl,
    String? filePath,
    int? chapterCount,
    DateTime? downloadDate,
    int? fileSize,
    String? originalUrl,
    double? readingProgress,
    int? lastPageRead,
  }) {
    return DownloadedEpub(
      id: id ?? this.id,
      title: title ?? this.title,
      author: author ?? this.author,
      coverUrl: coverUrl ?? this.coverUrl,
      filePath: filePath ?? this.filePath,
      chapterCount: chapterCount ?? this.chapterCount,
      downloadDate: downloadDate ?? this.downloadDate,
      fileSize: fileSize ?? this.fileSize,
      originalUrl: originalUrl ?? this.originalUrl,
      readingProgress: readingProgress ?? this.readingProgress,
      lastPageRead: lastPageRead ?? this.lastPageRead,
    );
  }

  /// Formata o tamanho do arquivo para exibição human-readable
  String get formattedFileSize {
    if (fileSize < 1024) {
      return '$fileSize B';
    } else if (fileSize < 1024 * 1024) {
      return '${(fileSize / 1024).toStringAsFixed(1)} KB';
    } else {
      return '${(fileSize / (1024 * 1024)).toStringAsFixed(1)} MB';
    }
  }

  /// Formata a data de download para exibição
  String get formattedDownloadDate {
    return '${downloadDate.day}/${downloadDate.month}/${downloadDate.year}';
  }
}
