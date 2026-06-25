import 'dart:io';
import 'package:path_provider/path_provider.dart';
import 'package:epubx/epubx.dart';
import 'package:dio/dio.dart';
import 'package:hive/hive.dart';
import '../../domain/entities/epub_metadata.dart';
import '../../domain/entities/chapter.dart';
import '../../domain/entities/downloaded_epub.dart';
import '../../domain/repositories/epub_repository.dart';

/// Implementação do EpubRepository
/// 
/// Esta classe é responsável por gerar arquivos EPUB e gerenciar
/// a biblioteca local usando Hive para armazenamento.
class EpubRepositoryImpl implements EpubRepository {
  late Box<DownloadedEpub> _libraryBox;
  final Dio _dio = Dio();

  EpubRepositoryImpl();

  /// Inicializa o repositório (deve ser chamado no startup)
  Future<void> initialize() async {
    if (!Hive.isBoxOpen('library')) {
      _libraryBox = await Hive.openBox<DownloadedEpub>('library');
    } else {
      _libraryBox = Hive.box<DownloadedEpub>('library');
    }
  }

  @override
  Future<String> generateEpub(
    EpubMetadata metadata,
    List<Chapter> chapters,
    String outputPath,
  ) async {
    try {
      // Baixar capa se fornecida
      EpubByteContentFile? coverContent;
      if (metadata.coverUrl != null && metadata.coverUrl != null) {
        final coverData = await _downloadImage(metadata.coverUrl!);
        coverContent = EpubByteContentFile(
          'cover.jpg',
          coverData,
          mimeType: 'image/jpeg',
        );
      }

      // Criar lista de capítulos do EPUB
      final epubChapters = <EpubChapter>[];
      
      for (int i = 0; i < chapters.length; i++) {
        final chapter = chapters[i];
        if (chapter.content != null && chapter.content!.isNotEmpty) {
          final chapterContent = EpubHtmlChapter(
            title: chapter.title,
            content: _formatChapterContent(chapter.content!),
          );
          epubChapters.add(chapterContent);
        }
      }

      // Criar o documento EPUB
      final epubBook = EpubBook(
        title: metadata.title,
        author: metadata.author ?? 'Desconhecido',
        language: metadata.language,
        coverImage: coverContent,
      );

      // Adicionar descrição se disponível
      if (metadata.description != null && metadata.description!.isNotEmpty) {
        epubBook.description = metadata.description;
      }

      // Adicionar capítulos ao EPUB
      for (final chapter in epubChapters) {
        epubBook.addChapter(chapter);
      }

      // Gerar o arquivo EPUB
      final epubBytes = await EpubWriter.writeBook(epubBook);
      
      // Salvar o arquivo
      final file = File(outputPath);
      await file.writeAsBytes(epubBytes);

      return outputPath;
    } catch (e) {
      throw Exception('Erro ao gerar EPUB: $e');
    }
  }

  @override
  Future<void> saveToLibrary(DownloadedEpub downloadedEpub) async {
    await initialize();
    await _libraryBox.put(downloadedEpub.id, downloadedEpub);
  }

  @override
  Future<List<DownloadedEpub>> getLibrary() async {
    await initialize();
    return _libraryBox.values.toList();
  }

  @override
  Future<void> removeFromLibrary(String id) async {
    await initialize();
    final epub = _libraryBox.get(id);
    if (epub != null) {
      // Remover arquivo físico
      final file = File(epub.filePath);
      if (await file.exists()) {
        await file.delete();
      }
      // Remover do banco
      await _libraryBox.delete(id);
    }
  }

  @override
  Future<void> updateReadingProgress(String id, double progress, int? lastPage) async {
    await initialize();
    final epub = _libraryBox.get(id);
    if (epub != null) {
      final updated = epub.copyWith(
        readingProgress: progress,
        lastPageRead: lastPage,
      );
      await _libraryBox.put(id, updated);
    }
  }

  @override
  Future<DownloadedEpub?> getEpubById(String id) async {
    await initialize();
    return _libraryBox.get(id);
  }

  /// Baixa uma imagem de uma URL
  Future<List<int>> _downloadImage(String url) async {
    try {
      final response = await _dio.get(
        url,
        options: Options(responseType: ResponseType.bytes),
      );
      
      if (response.statusCode == 200) {
        return response.data as List<int>;
      } else {
        throw Exception('Falha ao baixar imagem: ${response.statusCode}');
      }
    } catch (e) {
      throw Exception('Erro ao baixar imagem: $e');
    }
  }

  /// Formata o conteúdo do capítulo para HTML
  String _formatChapterContent(String content) {
    // Converter quebras de linha em parágrafos HTML
    final paragraphs = content.split('\n\n');
    final htmlContent = StringBuffer();
    
    for (final paragraph in paragraphs) {
      if (paragraph.trim().isNotEmpty) {
        htmlContent.writeln('<p>${paragraph.trim()}</p>');
      }
    }
    
    return '''
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: serif; line-height: 1.6; }
          p { text-align: justify; text-indent: 1.5em; margin: 0.5em 0; }
        </style>
      </head>
      <body>
        $htmlContent
      </body>
      </html>
    ''';
  }

  /// Obtém o diretório de documentos do aplicativo
  Future<Directory> getAppDirectory() async {
    final directory = await getApplicationDocumentsDirectory();
    final epubDir = Directory('${directory.path}/epubs');
    
    if (!await epubDir.exists()) {
      await epubDir.create(recursive: true);
    }
    
    return epubDir;
  }

  /// Gera um nome de arquivo seguro para o EPUB
  String generateFileName(String title, int firstChapter, int lastChapter) {
    // Remover caracteres inválidos
    final sanitizedTitle = title
        .replaceAll(RegExp(r'[<>:"/\\|?*]'), '')
        .replaceAll(RegExp(r'\s+'), '_');
    
    return '${sanitizedTitle}_Cap${firstChapter}_ao_Cap${lastChapter}.epub';
  }

  /// Gera um ID único para o EPUB
  String generateId() {
    return DateTime.now().millisecondsSinceEpoch.toString();
  }
}
