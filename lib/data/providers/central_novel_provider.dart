import 'package:dio/dio.dart';
import 'package:html/parser.dart' as html_parser;
import 'package:html/dom.dart' as html_dom;
import '../../domain/entities/novel.dart';
import '../../domain/entities/chapter.dart';
import '../../domain/providers/novel_provider.dart';

/// Implementação do NovelProvider para o site Central Novel
/// 
/// Este provider é responsável por extrair dados de novels do site
/// Central Novel, incluindo metadados, lista de capítulos e conteúdo.
class CentralNovelProvider implements NovelProvider {
  @override
  String get providerId => 'central_novel';

  @override
  String get providerName => 'Central Novel';

  @override
  String get baseDomain => 'centralnovel.com';

  // Cliente HTTP para requisições
  final Dio _dio = Dio();
  
  // Cookies para autenticação (Cloudflare bypass)
  Map<String, String>? _cookies;

  CentralNovelProvider() {
    // Configuração base do Dio
    _dio.options.connectTimeout = const Duration(seconds: 30);
    _dio.options.receiveTimeout = const Duration(seconds: 30);
    _dio.options.headers['User-Agent'] = 
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  }

  @override
  bool isUrlSupported(String url) {
    return url.contains(baseDomain) || 
           url.contains('centralnovel.com.br') ||
           url.contains('www.centralnovel.com');
  }

  @override
  Map<String, String>? get cookies => _cookies;

  @override
  void setCookies(Map<String, String> cookies) {
    _cookies = cookies;
    // Atualiza os cookies no Dio
    final cookieString = cookies.entries
        .map((e) => '${e.key}=${e.value}')
        .join('; ');
    _dio.options.headers['Cookie'] = cookieString;
  }

  @override
  Future<Novel> getNovel(String url) async {
    try {
      final response = await _dio.get(url);
      
      if (response.statusCode != 200) {
        throw Exception('Falha ao acessar a página: ${response.statusCode}');
      }

      final document = html_parser.parse(response.data);
      
      // Extrair título
      final title = _extractTitle(document);
      
      // Extrair capa
      final coverUrl = _extractCoverUrl(document, url);
      
      // Extrair autor
      final author = _extractAuthor(document);
      
      // Extrair sinopse
      final synopsis = _extractSynopsis(document);
      
      // Contar capítulos (será obtido em getChapters)
      final totalChapters = 0; // Será atualizado após obter a lista

      return Novel(
        url: url,
        title: title,
        coverUrl: coverUrl,
        author: author,
        synopsis: synopsis,
        totalChapters: totalChapters,
        extractedAt: DateTime.now(),
      );
    } catch (e) {
      throw Exception('Erro ao extrair informações da novel: $e');
    }
  }

  @override
  Future<List<Chapter>> getChapters(String url) async {
    try {
      final chapters = <Chapter>[];
      String? currentPageUrl = url;
      int chapterNumber = 1;

      // Percorrer todas as páginas de capítulos (paginação)
      while (currentPageUrl != null) {
        final response = await _dio.get(currentPageUrl);
        
        if (response.statusCode != 200) {
          throw Exception('Falha ao acessar a página de capítulos: ${response.statusCode}');
        }

        final document = html_parser.parse(response.data);
        
        // Extrair capítulos da página atual
        final pageChapters = _extractChaptersFromPage(document, url, chapterNumber);
        chapters.addAll(pageChapters);
        
        chapterNumber += pageChapters.length;

        // Verificar se há próxima página
        currentPageUrl = _extractNextPageUrl(document, url);
        
        // Pequeno delay para não sobrecarregar o servidor
        if (currentPageUrl != null) {
          await Future.delayed(const Duration(milliseconds: 500));
        }
      }

      return chapters;
    } catch (e) {
      throw Exception('Erro ao extrair lista de capítulos: $e');
    }
  }

  @override
  Future<String> getChapterContent(String chapterUrl) async {
    try {
      final response = await _dio.get(chapterUrl);
      
      if (response.statusCode != 200) {
        throw Exception('Falha ao acessar o capítulo: ${response.statusCode}');
      }

      final document = html_parser.parse(response.data);
      final content = _extractChapterContent(document);
      
      return content;
    } catch (e) {
      throw Exception('Erro ao extrair conteúdo do capítulo: $e');
    }
  }

  /// Extrai o título da novel do documento HTML
  String _extractTitle(html_dom.Document document) {
    // Tenta encontrar o título em diferentes seletores comuns
    final selectors = [
      'h1.entry-title',
      'h1.post-title',
      'h1.novel-title',
      '.title h1',
      'h1',
    ];

    for (final selector in selectors) {
      final element = document.querySelector(selector);
      if (element != null && element.text.trim().isNotEmpty) {
        return element.text.trim();
      }
    }

    // Fallback para o title da página
    final titleElement = document.querySelector('title');
    if (titleElement != null) {
      return titleElement.text.trim();
    }

    return 'Título não encontrado';
  }

  /// Extrai a URL da capa da novel
  String? _extractCoverUrl(html_dom.Document document, String baseUrl) {
    final selectors = [
      'img.wp-post-image',
      '.novel-cover img',
      '.cover img',
      '.book-cover img',
      'img.attachment-post-thumbnail',
    ];

    for (final selector in selectors) {
      final element = document.querySelector(selector);
      if (element != null) {
        String? src = element.attributes['src'];
        if (src != null && src.isNotEmpty) {
          // Converter URL relativa para absoluta se necessário
          if (src.startsWith('//')) {
            src = 'https:$src';
          } else if (src.startsWith('/')) {
            final uri = Uri.parse(baseUrl);
            src = '${uri.scheme}://${uri.host}$src';
          }
          return src;
        }
      }
    }

    return null;
  }

  /// Extrai o autor da novel
  String? _extractAuthor(html_dom.Document document) {
    final selectors = [
      '.author a',
      '.novel-author',
      '.author-name',
      '[itemprop="author"]',
    ];

    for (final selector in selectors) {
      final element = document.querySelector(selector);
      if (element != null && element.text.trim().isNotEmpty) {
        return element.text.trim();
      }
    }

    return null;
  }

  /// Extrai a sinopse da novel
  String? _extractSynopsis(html_dom.Document document) {
    final selectors = [
      '.synopsis',
      '.summary',
      '.novel-summary',
      '.description',
      '[itemprop="description"]',
    ];

    for (final selector in selectors) {
      final element = document.querySelector(selector);
      if (element != null && element.text.trim().isNotEmpty) {
        return element.text.trim();
      }
    }

    return null;
  }

  /// Extrai os capítulos de uma página
  List<Chapter> _extractChaptersFromPage(
    html_dom.Document document,
    String baseUrl,
    int startNumber,
  ) {
    final chapters = <Chapter>[];
    
    // Seletores comuns para listas de capítulos
    final selectors = [
      '.chapter-list a',
      '.chapters a',
      '.chapter-item a',
      'ul.chapter-list li a',
      '.wp-manga-chapter a',
    ];

    for (final selector in selectors) {
      final elements = document.querySelectorAll(selector);
      if (elements.isNotEmpty) {
        for (int i = 0; i < elements.length; i++) {
          final element = elements[i];
          final title = element.text.trim();
          String? href = element.attributes['href'];

          if (href != null && href.isNotEmpty) {
            // Converter URL relativa para absoluta
            if (href.startsWith('/')) {
              final uri = Uri.parse(baseUrl);
              href = '${uri.scheme}://${uri.host}$href';
            } else if (href.startsWith('//')) {
              href = 'https:$href';
            }

            chapters.add(Chapter(
              url: href,
              title: title,
              number: startNumber + i,
            ));
          }
        }
        break; // Usar o primeiro seletor que encontrar elementos
      }
    }

    return chapters;
  }

  /// Extrai a URL da próxima página (paginação)
  String? _extractNextPageUrl(html_dom.Document document, String baseUrl) {
    final selectors = [
      '.next-page',
      '.pagination .next a',
      '.next-posts a',
      'a.next',
    ];

    for (final selector in selectors) {
      final element = document.querySelector(selector);
      if (element != null) {
        String? href = element.attributes['href'];
        if (href != null && href.isNotEmpty) {
          // Converter URL relativa para absoluta
          if (href.startsWith('/')) {
            final uri = Uri.parse(baseUrl);
            href = '${uri.scheme}://${uri.host}$href';
          } else if (href.startsWith('//')) {
            href = 'https:$href';
          }
          return href;
        }
      }
    }

    return null;
  }

  /// Extrai o conteúdo textual de um capítulo
  String _extractChapterContent(html_dom.Document document) {
    // Seletores comuns para o conteúdo do capítulo
    final selectors = [
      '.chapter-content',
      '.post-content',
      '.entry-content',
      '.novel-content',
      '#chapter-content',
      '.reading-content',
    ];

    for (final selector in selectors) {
      final element = document.querySelector(selector);
      if (element != null) {
        // Remover elementos indesejados (propaganda, scripts, etc)
        _removeUnwantedElements(element);
        
        // Extrair texto limpo
        String content = element.text.trim();
        
        // Limpar espaços extras e quebras de linha
        content = content.replaceAll(RegExp(r'\s+'), ' ');
        content = content.replaceAll(RegExp(r'\n\s*\n'), '\n\n');
        
        return content;
      }
    }

    return 'Conteúdo não encontrado';
  }

  /// Remove elementos indesejados do HTML
  void _removeUnwantedElements(html_dom.Element element) {
    // Seletores de elementos para remover
    final unwantedSelectors = [
      'script',
      'style',
      'noscript',
      'iframe',
      '.advertisement',
      '.ads',
      '.ad',
      '.promo',
      '.social-share',
      '.comments',
      '#comments',
      '.chapter-nav',
      '.navigation',
    ];

    for (final selector in unwantedSelectors) {
      final elements = element.querySelectorAll(selector);
      for (final unwanted in elements) {
        unwanted.remove();
      }
    }
  }
}
