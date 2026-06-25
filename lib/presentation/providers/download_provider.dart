import 'package:flutter/foundation.dart';
import '../../domain/entities/chapter.dart';
import '../../domain/entities/epub_metadata.dart';
import '../../domain/entities/downloaded_epub.dart';
import '../../data/repositories/novel_repository_impl.dart';
import '../../data/repositories/epub_repository_impl.dart';
import '../../data/services/download_service.dart';

/// Provider para gerenciar o download e geração de EPUB
/// 
/// Gerencia o processo de download de capítulos, geração do EPUB
/// e salvamento na biblioteca local.
class DownloadProvider with ChangeNotifier {
  final NovelRepositoryImpl _novelRepository = NovelRepositoryImpl();
  final EpubRepositoryImpl _epubRepository = EpubRepositoryImpl();
  late DownloadService _downloadService;

  // Estado
  List<Chapter> _chapters = [];
  bool _isDownloading = false;
  bool _isGeneratingEpub = false;
  int _downloadedCount = 0;
  int _totalChapters = 0;
  String? _errorMessage;
  DownloadedEpub? _lastDownloadedEpub;

  // Getters
  List<Chapter> get chapters => _chapters;
  bool get isDownloading => _isDownloading;
  bool get isGeneratingEpub => _isGeneratingEpub;
  int get downloadedCount => _downloadedCount;
  int get totalChapters => _totalChapters;
  String? get errorMessage => _errorMessage;
  DownloadedEpub? get lastDownloadedEpub => _lastDownloadedEpub;
  double get downloadProgress => _totalChapters > 0 
      ? _downloadedCount / _totalChapters 
      : 0.0;

  DownloadProvider() {
    _downloadService = DownloadService(_novelRepository);
    _downloadService.setParallelDownloads(3);
  }

  /// Define os capítulos para download
  void setChapters(List<Chapter> chapters) {
    _chapters = chapters;
    _totalChapters = chapters.length;
    _downloadedCount = 0;
    notifyListeners();
  }

  /// Inicia o download dos capítulos selecionados
  Future<void> startDownload(List<Chapter> selectedChapters) async {
    _isDownloading = true;
    _errorMessage = null;
    _downloadedCount = 0;
    _totalChapters = selectedChapters.length;
    notifyListeners();

    try {
      final downloadedChapters = await _downloadService.downloadChapters(
        selectedChapters,
        onProgress: (downloaded, total) {
          _downloadedCount = downloaded;
          notifyListeners();
        },
        onError: (error) {
          _errorMessage = error;
          notifyListeners();
        },
      );

      // Atualizar lista de capítulos com os baixados
      for (int i = 0; i < _chapters.length; i++) {
        final downloaded = downloadedChapters
            .where((c) => c.url == _chapters[i].url)
            .firstOrNull;
        if (downloaded != null) {
          _chapters[i] = downloaded;
        }
      }

      _isDownloading = false;
      notifyListeners();
    } catch (e) {
      _errorMessage = e.toString();
      _isDownloading = false;
      notifyListeners();
    }
  }

  /// Pausa o download
  void pauseDownload() {
    _downloadService.pause();
    notifyListeners();
  }

  /// Retoma o download
  void resumeDownload() {
    _downloadService.resume();
    notifyListeners();
  }

  /// Cancela o download
  void cancelDownload() {
    _downloadService.cancel();
    _isDownloading = false;
    notifyListeners();
  }

  /// Gera o EPUB com os capítulos baixados
  Future<void> generateEpub(
    String title,
    String? author,
    String? synopsis,
    String? coverUrl,
  ) async {
    _isGeneratingEpub = true;
    _errorMessage = null;
    notifyListeners();

    try {
      // Inicializar repositório
      await _epubRepository.initialize();

      // Filtrar apenas capítulos baixados com sucesso
      final successfulChapters = _chapters
          .where((c) => c.isDownloaded && c.content != null)
          .toList();

      if (successfulChapters.isEmpty) {
        throw Exception('Nenhum capítulo foi baixado com sucesso.');
      }

      // Criar metadados
      final metadata = EpubMetadata(
        title: title,
        author: author,
        description: synopsis,
        coverUrl: coverUrl,
      );

      // Obter diretório para salvar
      final appDir = await _epubRepository.getAppDirectory();
      final firstChapter = successfulChapters.first.number ?? 1;
      final lastChapter = successfulChapters.last.number ?? successfulChapters.length;
      final fileName = _epubRepository.generateFileName(title, firstChapter, lastChapter);
      final outputPath = '${appDir.path}/$fileName';

      // Gerar EPUB
      await _epubRepository.generateEpub(metadata, successfulChapters, outputPath);

      // Obter tamanho do arquivo
      final file = File(outputPath);
      final fileSize = await file.length();

      // Criar registro na biblioteca
      final downloadedEpub = DownloadedEpub(
        id: _epubRepository.generateId(),
        title: title,
        author: author,
        coverUrl: coverUrl,
        filePath: outputPath,
        chapterCount: successfulChapters.length,
        downloadDate: DateTime.now(),
        fileSize: fileSize,
      );

      // Salvar na biblioteca
      await _epubRepository.saveToLibrary(downloadedEpub);

      _lastDownloadedEpub = downloadedEpub;
      _isGeneratingEpub = false;
      notifyListeners();
    } catch (e) {
      _errorMessage = e.toString();
      _isGeneratingEpub = false;
      notifyListeners();
    }
  }

  /// Limpa o estado
  void clearState() {
    _chapters = [];
    _isDownloading = false;
    _isGeneratingEpub = false;
    _downloadedCount = 0;
    _totalChapters = 0;
    _errorMessage = null;
    _lastDownloadedEpub = null;
    notifyListeners();
  }

  /// Limpa mensagens de erro
  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}
