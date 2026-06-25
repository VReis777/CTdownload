import 'package:flutter/foundation.dart';
import '../../domain/entities/novel.dart';
import '../../domain/entities/chapter.dart';
import '../../domain/repositories/novel_repository.dart';
import '../../data/repositories/novel_repository_impl.dart';

/// Provider para gerenciar o estado da tela inicial
/// 
/// Gerencia a análise de URLs de novels e extração de informações.
class HomeProvider with ChangeNotifier {
  final NovelRepository _novelRepository = NovelRepositoryImpl();

  // Estado
  Novel? _currentNovel;
  List<Chapter>? _chapters;
  bool _isLoading = false;
  String? _errorMessage;

  // Getters
  Novel? get currentNovel => _currentNovel;
  List<Chapter>? get chapters => _chapters;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;
  bool hasData => _currentNovel != null && _chapters != null;

  /// Analisa a URL da novel e extrai informações
  Future<void> analyzeNovel(String url) async {
    _isLoading = true;
    _errorMessage = null;
    _currentNovel = null;
    _chapters = null;
    notifyListeners();

    try {
      // Validar URL
      if (!_novelRepository.isUrlSupported(url)) {
        throw Exception('URL não suportada. Use uma URL do Central Novel.');
      }

      // Extrair informações da novel
      final novel = await _novelRepository.getNovelInfo(url);
      _currentNovel = novel;

      // Extrair lista de capítulos
      final chapters = await _novelRepository.getChapterList(url);
      _chapters = chapters;

      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _errorMessage = e.toString();
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Limpa os dados atuais
  void clearData() {
    _currentNovel = null;
    _chapters = null;
    _errorMessage = null;
    notifyListeners();
  }

  /// Limpa mensagens de erro
  void clearError() {
    _errorMessage = null;
    notifyListeners();
  }
}
