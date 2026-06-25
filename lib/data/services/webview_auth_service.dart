import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import '../../domain/providers/novel_provider.dart';
import '../providers/provider_factory.dart';

/// Serviço de autenticação via WebView para bypass de Cloudflare
/// 
/// Este serviço utiliza um WebView interno para navegar até o site,
/// permitindo que o Cloudflare valide a sessão e capturando os cookies
/// gerados para uso nas requisições subsequentes.
class WebViewAuthService {
  InAppWebViewController? _webViewController;
  bool _isLoading = false;
  Map<String, String>? _capturedCookies;

  /// Verifica se está carregando
  bool get isLoading => _isLoading;

  /// Obtém os cookies capturados
  Map<String, String>? get capturedCookies => _capturedCookies;

  /// Navega para a URL e captura cookies
  /// 
  /// [url] - URL para navegar
  /// [onLoad] - Callback quando a página carregar completamente
  /// [onError] - Callback em caso de erro
  Future<void> authenticateUrl({
    required String url,
    Function()? onLoad,
    Function(String)? onError,
  }) async {
    _isLoading = true;
    _capturedCookies = null;

    // Obter o provider para a URL
    final provider = ProviderFactory.getProviderForUrl(url);
    if (provider != null) {
      // Se já tiver cookies, tentar usar
      if (provider.cookies != null && provider.cookies!.isNotEmpty) {
        _capturedCookies = provider.cookies;
        _isLoading = false;
        onLoad?.();
        return;
      }
    }

    // O WebView deve ser criado e controlado pela UI
    // Este serviço apenas gerencia a lógica de captura
    _isLoading = false;
  }

  /// Processa cookies do CookieManager
  /// 
  /// [url] - URL base para obter cookies
  Future<Map<String, String>> getCookiesFromManager(String url) async {
    final CookieManager cookieManager = CookieManager.instance();
    final cookies = await cookieManager.getCookies(url: url);
    
    final cookieMap = <String, String>{};
    for (final cookie in cookies) {
      cookieMap[cookie.name] = cookie.value;
    }
    
    return cookieMap;
  }

  /// Define cookies no provider
  /// 
  /// [url] - URL para identificar o provider
  /// [cookies] - Map de cookies
  void setCookiesForProvider(String url, Map<String, String> cookies) {
    final provider = ProviderFactory.getProviderForUrl(url);
    if (provider != null) {
      provider.setCookies(cookies);
      _capturedCookies = cookies;
    }
  }

  /// Limpa cookies capturados
  void clearCookies() {
    _capturedCookies = null;
  }

  /// Limpa todos os cookies do CookieManager
  Future<void> clearAllCookies() async {
    final CookieManager cookieManager = CookieManager.instance();
    await cookieManager.deleteAllCookies();
    _capturedCookies = null;
  }
}
