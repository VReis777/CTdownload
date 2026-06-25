import '../../domain/entities/novel.dart';
import '../../domain/entities/chapter.dart';
import '../../domain/repositories/novel_repository.dart';
import '../../domain/providers/novel_provider.dart';
import '../providers/provider_factory.dart';

/// Implementação do NovelRepository
/// 
/// Esta classe implementa a interface do repositório de novels,
/// utilizando os providers disponíveis para extrair dados.
class NovelRepositoryImpl implements NovelRepository {
  @override
  Future<Novel> getNovelInfo(String url) async {
    final provider = ProviderFactory.getProviderForUrl(url);
    
    if (provider == null) {
      throw Exception('Nenhum provider encontrado para esta URL');
    }

    final novel = await provider.getNovel(url);
    
    // Atualizar o total de capítulos
    final chapters = await provider.getChapters(url);
    return novel.copyWith(totalChapters: chapters.length);
  }

  @override
  Future<List<Chapter>> getChapterList(String url) async {
    final provider = ProviderFactory.getProviderForUrl(url);
    
    if (provider == null) {
      throw Exception('Nenhum provider encontrado para esta URL');
    }

    return await provider.getChapters(url);
  }

  @override
  Future<String> getChapterContent(String chapterUrl) async {
    final provider = ProviderFactory.getProviderForUrl(chapterUrl);
    
    if (provider == null) {
      throw Exception('Nenhum provider encontrado para esta URL');
    }

    return await provider.getChapterContent(chapterUrl);
  }

  @override
  Future<void> downloadChapters(
    List<Chapter> chapters, {
    int parallelDownloads = 3,
    Function(int downloaded, int total)? onProgress,
  }) async {
    final provider = ProviderFactory.getProviderForUrl(chapters.first.url);
    
    if (provider == null) {
      throw Exception('Nenhum provider encontrado para esta URL');
    }

    int downloadedCount = 0;
    final total = chapters.length;
    final futures = <Future<void>>[];
    final indexQueue = <int>[];

    // Inicializar fila de índices
    for (int i = 0; i < chapters.length; i++) {
      indexQueue.add(i);
    }

    // Função para processar um capítulo
    Future<void> processChapter(int index) async {
      try {
        final chapter = chapters[index];
        final content = await provider.getChapterContent(chapter.url);
        chapters[index] = chapter.copyWith(
          content: content,
          isDownloaded: true,
        );
        
        downloadedCount++;
        if (onProgress != null) {
          onProgress(downloadedCount, total);
        }
      } catch (e) {
        chapters[index] = chapters[index].copyWith(
          hasError: true,
          errorMessage: e.toString(),
        );
        
        downloadedCount++;
        if (onProgress != null) {
          onProgress(downloadedCount, total);
        }
      }
    }

    // Processar capítulos em paralelo
    while (indexQueue.isNotEmpty) {
      // Pegar até parallelDownloads índices da fila
      final batch = <int>[];
      for (int i = 0; i < parallelDownloads && indexQueue.isNotEmpty; i++) {
        batch.add(indexQueue.removeAt(0));
      }

      // Executar batch em paralelo
      await Future.wait(
        batch.map((index) => processChapter(index)),
      );
    }
  }

  @override
  bool isUrlSupported(String url) {
    return ProviderFactory.isUrlSupported(url);
  }
}
