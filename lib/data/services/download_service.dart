import 'dart:async';
import '../../domain/entities/chapter.dart';
import '../../domain/repositories/novel_repository.dart';

/// Serviço de download inteligente com controle de paralelismo
/// 
/// Este serviço gerencia o download de múltiplos capítulos com
/// recursos avançados como downloads em paralelo, retentativas
/// automáticas e salvamento parcial.
class DownloadService {
  final NovelRepository _novelRepository;

  // Configurações de download
  int _parallelDownloads = 3;
  int _maxRetries = 3;
  Duration _retryDelay = const Duration(seconds: 2);

  // Estado do download
  bool _isPaused = false;
  bool _isCancelled = false;
  final Map<String, int> _retryCount = {};

  DownloadService(this._novelRepository);

  /// Configura o número de downloads paralelos
  void setParallelDownloads(int count) {
    _parallelDownloads = count.clamp(1, 10);
  }

  /// Configura o número máximo de retentativas
  void setMaxRetries(int count) {
    _maxRetries = count.clamp(0, 10);
  }

  /// Configura o delay entre retentativas
  void setRetryDelay(Duration delay) {
    _retryDelay = delay;
  }

  /// Pausa o download
  void pause() {
    _isPaused = true;
  }

  /// Retoma o download
  void resume() {
    _isPaused = false;
  }

  /// Cancela o download
  void cancel() {
    _isCancelled = true;
  }

  /// Reseta o estado do serviço
  void reset() {
    _isPaused = false;
    _isCancelled = false;
    _retryCount.clear();
  }

  /// Baixa capítulos com controle inteligente
  /// 
  /// [chapters] - Lista de capítulos para baixar
  /// [onProgress] - Callback de progresso (baixados, total)
  /// [onChapterComplete] - Callback quando um capítulo é baixado
  /// [onError] - Callback de erro
  Future<List<Chapter>> downloadChapters(
    List<Chapter> chapters, {
    Function(int downloaded, int total)? onProgress,
    Function(Chapter chapter)? onChapterComplete,
    Function(String error)? onError,
  }) async {
    reset();
    
    final downloadedChapters = <Chapter>[];
    int completedCount = 0;
    final total = chapters.length;

    // Filtrar apenas capítulos não baixados
    final pendingChapters = chapters
        .where((c) => !c.isDownloaded && !c.hasError)
        .toList();

    if (pendingChapters.isEmpty) {
      return chapters;
    }

    // Criar fila de downloads
    final queue = List<Chapter>.from(pendingChapters);
    final futures = <Future<void>>[];

    while (queue.isNotEmpty && !_isCancelled) {
      // Aguardar se estiver pausado
      while (_isPaused && !_isCancelled) {
        await Future.delayed(const Duration(milliseconds: 100));
      }

      if (_isCancelled) break;

      // Pegar até _parallelDownloads itens da fila
      final batch = <Chapter>[];
      for (int i = 0; i < _parallelDownloads && queue.isNotEmpty; i++) {
        batch.add(queue.removeAt(0));
      }

      // Executar batch em paralelo
      final batchResults = await Future.wait(
        batch.map((chapter) => _downloadChapterWithRetry(
          chapter,
          onChapterComplete: onChapterComplete,
          onError: onError,
        )),
      );

      // Atualizar capítulos baixados
      for (int i = 0; i < batchResults.length; i++) {
        if (batchResults[i] != null) {
          downloadedChapters.add(batchResults[i]!);
        }
        completedCount++;
        onProgress?.call(completedCount, total);
      }
    }

    // Retornar lista atualizada
    final updatedChapters = <Chapter>[];
    for (final chapter in chapters) {
      final downloaded = downloadedChapters
          .where((c) => c.url == chapter.url)
          .firstOrNull;
      updatedChapters.add(downloaded ?? chapter);
    }

    return updatedChapters;
  }

  /// Baixa um capítulo com sistema de retentativas
  Future<Chapter?> _downloadChapterWithRetry(
    Chapter chapter, {
    Function(Chapter chapter)? onChapterComplete,
    Function(String error)? onError,
  }) async {
    if (_isCancelled) return null;

    final chapterKey = chapter.url;
    _retryCount[chapterKey] = 0;

    while (_retryCount[chapterKey]! <= _maxRetries && !_isCancelled) {
      try {
        final content = await _novelRepository.getChapterContent(chapter.url);
        
        final downloadedChapter = chapter.copyWith(
          content: content,
          isDownloaded: true,
          hasError: false,
          errorMessage: null,
        );

        onChapterComplete?.call(downloadedChapter);
        return downloadedChapter;
      } catch (e) {
        _retryCount[chapterKey] = (_retryCount[chapterKey] ?? 0) + 1;
        
        if (_retryCount[chapterKey]! <= _maxRetries) {
          await Future.delayed(_retryDelay);
        } else {
          onError?.call('Erro ao baixar "${chapter.title}": $e');
          return chapter.copyWith(
            hasError: true,
            errorMessage: e.toString(),
          );
        }
      }
    }

    return null;
  }

  /// Verifica se o download está pausado
  bool get isPaused => _isPaused;

  /// Verifica se o download foi cancelado
  bool get isCancelled => _isCancelled;
}
