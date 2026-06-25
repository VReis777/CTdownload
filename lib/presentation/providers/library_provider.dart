import 'package:flutter/foundation.dart';
import '../../domain/entities/downloaded_epub.dart';
import '../../data/repositories/epub_repository_impl.dart';

/// Provider para gerenciar a biblioteca local de EPUBs
/// 
/// Gerencia o carregamento, remoção e atualização de EPUBs
/// salvos localmente no dispositivo.
class LibraryProvider with ChangeNotifier {
  final EpubRepositoryImpl _epubRepository = EpubRepositoryImpl();

  // Estado
  List<DownloadedEpub> _library = [];
  bool _isLoading = false;
  String? _errorMessage;

  // Getters
  List<DownloadedEpub> get library => _library;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  int get libraryCount => _library.length;

  LibraryProvider() {
    loadLibrary();
  }

  /// Carrega a biblioteca local
  Future<void> loadLibrary() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      await _epubRepository.initialize();
      _library = await _epubRepository.getLibrary();
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Remove um EPUB da biblioteca
  Future<void> removeEpub(String id) async {
    try {
      await _epubRepository.removeFromLibrary(id);
      await loadLibrary();
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
    }
  }

  /// Atualiza o progresso de leitura
  Future<void> updateReadingProgress(String id, double progress, int? lastPage) async {
    try {
      await _epubRepository.updateReadingProgress(id, progress, lastPage);
      await loadLibrary();
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
    }
  }

  /// Obtém um EPUB por ID
  Future<DownloadedEpub?> getEpubById(String id) async {
    try {
      return await _epubRepository.getEpubById(id);
    } catch (e) {
      _errorMessage = e.toString();
      notifyListeners();
      return null;
    }
  }

  /// Recarrega a biblioteca
  Future<void> refresh() async {
    await loadLibrary();
  }

  /// Limpa mensagens de erro
  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}
