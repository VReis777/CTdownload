import '../../domain/providers/novel_provider.dart';
import 'central_novel_provider.dart';

/// Factory para criar instâncias de NovelProvider
/// 
/// Esta classe centraliza a criação de providers, facilitando
/// a adição de novos sites no futuro.
class ProviderFactory {
  static final Map<String, NovelProvider> _providers = {};
  
  /// Inicializa os providers disponíveis
  static void initialize() {
    if (_providers.isEmpty) {
      _providers['central_novel'] = CentralNovelProvider();
      // Adicionar novos providers aqui no futuro
      // _providers['outro_site'] = OutroSiteProvider();
    }
  }

  /// Obtém um provider pelo ID
  static NovelProvider? getProvider(String providerId) {
    initialize();
    return _providers[providerId];
  }

  /// Obtém o provider adequado para uma URL
  static NovelProvider? getProviderForUrl(String url) {
    initialize();
    for (final provider in _providers.values) {
      if (provider.isUrlSupported(url)) {
        return provider;
      }
    }
    return null;
  }

  /// Lista todos os providers disponíveis
  static List<NovelProvider> getAllProviders() {
    initialize();
    return _providers.values.toList();
  }

  /// Verifica se uma URL é suportada por algum provider
  static bool isUrlSupported(String url) {
    return getProviderForUrl(url) != null;
  }
}
