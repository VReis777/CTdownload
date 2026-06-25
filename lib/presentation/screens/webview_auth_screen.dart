import 'package:flutter/material.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import '../../data/services/webview_auth_service.dart';

/// Tela de autenticação via WebView
/// 
/// Esta tela é usada para bypass de proteções como Cloudflare,
/// permitindo que o usuário navegue normalmente e capturando
/// os cookies gerados.
class WebViewAuthScreen extends StatefulWidget {
  final String url;
  final Function(Map<String, String>)? onAuthSuccess;

  const WebViewAuthScreen({
    super.key,
    required this.url,
    this.onAuthSuccess,
  });

  @override
  State<WebViewAuthScreen> createState() => _WebViewAuthScreenState();
}

class _WebViewAuthScreenState extends State<WebViewAuthScreen> {
  InAppWebViewController? _webViewController;
  final WebViewAuthService _authService = WebViewAuthService();
  bool _isLoading = true;
  String? _errorMessage;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Autenticação'),
        actions: [
          IconButton(
            icon: const Icon(Icons.check),
            onPressed: _confirmAuth,
            tooltip: 'Confirmar',
          ),
        ],
      ),
      body: Column(
        children: [
          // Barra de progresso
          if (_isLoading)
            const LinearProgressIndicator(),
          
          // WebView
          Expanded(
            child: InAppWebView(
              initialUrlRequest: URLRequest(url: Uri.parse(widget.url)),
              initialOptions: InAppWebViewGroupOptions(
                crossPlatform: InAppWebViewOptions(
                  javaScriptEnabled: true,
                  cacheEnabled: true,
                  useShouldOverrideUrlLoading: true,
                ),
              ),
              onWebViewCreated: (controller) {
                _webViewController = controller;
              },
              onLoadStart: (controller, url) {
                setState(() {
                  _isLoading = true;
                });
              },
              onLoadStop: (controller, url) async {
                setState(() {
                  _isLoading = false;
                });
                
                // Capturar cookies após carregar
                try {
                  final cookies = await _authService.getCookiesFromManager(url.toString());
                  _authService.setCookiesForProvider(widget.url, cookies);
                } catch (e) {
                  print('Erro ao capturar cookies: $e');
                }
              },
              onLoadError: (controller, url, code, message) {
                setState(() {
                  _errorMessage = message;
                  _isLoading = false;
                });
              },
              onConsoleMessage: (controller, consoleMessage) {
                print('Console: ${consoleMessage.message}');
              },
            ),
          ),
          
          // Mensagem de erro
          if (_errorMessage != null)
            Container(
              padding: const EdgeInsets.all(16),
              color: Colors.red[50],
              child: Row(
                children: [
                  Icon(Icons.error_outline, color: Colors.red[700]),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      _errorMessage!,
                      style: TextStyle(color: Colors.red[700]),
                    ),
                  ),
                ],
              ),
            ),
          
          // Instruções
          Container(
            padding: const EdgeInsets.all(16),
            color: Colors.blue[50],
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(Icons.info_outline, color: Colors.blue[700]),
                    const SizedBox(width: 8),
                    const Text(
                      'Instruções',
                      style: TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                const Text('• Aguarde a página carregar completamente'),
                const Text('• Se aparecer um desafio Cloudflare, aguarde ou resolva'),
                const Text('• Após a página carregar, clique em "Confirmar"'),
                const Text('• Os cookies serão capturados automaticamente'),
              ],
            ),
          ),
        ],
      ),
    );
  }

  /// Confirma a autenticação e retorna os cookies
  void _confirmAuth() async {
    final cookies = _authService.capturedCookies;
    
    if (cookies != null && cookies.isNotEmpty) {
      widget.onAuthSuccess?.call(cookies);
      if (mounted) {
        Navigator.pop(context, cookies);
      }
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Nenhum cookie capturado. Aguarde a página carregar.'),
        ),
      );
    }
  }
}
