import '../entities/novel.dart';
import '../entities/chapter.dart';

/// Interface abstrata para providers de novels
/// 
/// Esta interface define o contrato que todo provider de novel deve seguir.
/// Permite adicionar suporte para diferentes sites de novels através
/// de implementações específicas (ex: CentralNovelProvider).
abstract class NovelProvider {
  /// Identificador único do provider
  String get providerId;

  /// Nome do provider (ex: "Central Novel")
  String get providerName;

  /// Domínio base do site (ex: "centralnovel.com")
  String get baseDomain;

  /// Verifica se uma URL pertence a este provider
  /// 
  /// [url] - URL para verificar
  /// Retorna true se a URL pertence a este provider
  bool isUrlSupported(String url);

  /// Extrai informações básicas da novel
  /// 
  /// [url] - URL da página principal da novel
  /// Retorna a Novel com metadados
  Future<Novel> getNovel(String url);

  /// Obtém a lista de capítulos da novel
  /// 
  /// [url] - URL da página principal da novel
  /// Retorna lista de capítulos
  Future<List<Chapter>> getChapters(String url);

  /// Extrai o conteúdo de um capítulo
  /// 
  /// [chapterUrl] - URL do capítulo
  /// Retorna o conteúdo textual do capítulo
  Future<String> getChapterContent(String chapterUrl);

  /// Obtém cookies de autenticação (para bypass de Cloudflare)
  /// 
  /// Este método deve ser implementado para lidar com sites
  /// que usam proteção anti-bot.
  Map<String, String>? get cookies;
  
  /// Define cookies de autenticação
  /// 
  /// [cookies] - Map de cookies para usar nas requisições
  void setCookies(Map<String, String> cookies);
}
