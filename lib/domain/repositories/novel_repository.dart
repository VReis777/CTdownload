import '../entities/novel.dart';
import '../entities/chapter.dart';

/// Interface do repositório de novels
/// 
/// Define os contratos que qualquer implementação de repositório
/// deve seguir para gerenciar a extração de dados de novels.
abstract class NovelRepository {
  /// Extrai informações básicas de uma novel a partir de sua URL
  /// 
  /// [url] - URL da página principal da novel
  /// Retorna a Novel com metadados básicos
  Future<Novel> getNovelInfo(String url);

  /// Obtém a lista de capítulos de uma novel
  /// 
  /// [url] - URL da página principal da novel
  /// Retorna lista de todos os capítulos disponíveis
  Future<List<Chapter>> getChapterList(String url);

  /// Baixa o conteúdo de um capítulo específico
  /// 
  /// [chapterUrl] - URL do capítulo
  /// Retorna o conteúdo textual do capítulo
  Future<String> getChapterContent(String chapterUrl);

  /// Baixa múltiplos capítulos em paralelo
  /// 
  /// [chapters] - Lista de capítulos para baixar
  /// [parallelDownloads] - Número de downloads simultâneos
  /// [onProgress] - Callback para reportar progresso
  Future<void> downloadChapters(
    List<Chapter> chapters, {
    int parallelDownloads = 3,
    Function(int downloaded, int total)? onProgress,
  });

  /// Verifica se uma URL é suportada pelo repositório
  /// 
  /// [url] - URL para verificar
  /// Retorna true se o repositório pode processar esta URL
  bool isUrlSupported(String url);
}
