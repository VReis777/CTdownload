import '../entities/epub_metadata.dart';
import '../entities/chapter.dart';
import '../entities/downloaded_epub.dart';

/// Interface do repositório de EPUB
/// 
/// Define os contratos para geração e gerenciamento de arquivos EPUB.
abstract class EpubRepository {
  /// Gera um arquivo EPUB a partir dos metadados e capítulos
  /// 
  /// [metadata] - Metadados do EPUB
  /// [chapters] - Lista de capítulos com conteúdo
  /// [outputPath] - Caminho onde o EPUB será salvo
  /// Retorna o caminho do arquivo EPUB gerado
  Future<String> generateEpub(
    EpubMetadata metadata,
    List<Chapter> chapters,
    String outputPath,
  );

  /// Salva um EPUB na biblioteca local
  /// 
  /// [downloadedEpub] - Informações do EPUB baixado
  Future<void> saveToLibrary(DownloadedEpub downloadedEpub);

  /// Obtém todos os EPUBs da biblioteca local
  /// 
  /// Retorna lista de EPUBs baixados
  Future<List<DownloadedEpub>> getLibrary();

  /// Remove um EPUB da biblioteca
  /// 
  /// [id] - Identificador do EPUB a remover
  Future<void> removeFromLibrary(String id);

  /// Atualiza o progresso de leitura de um EPUB
  /// 
  /// [id] - Identificador do EPUB
  /// [progress] - Progresso de leitura (0.0 a 1.0)
  /// [lastPage] - Última página lida
  Future<void> updateReadingProgress(String id, double progress, int? lastPage);

  /// Obtém um EPUB específico por ID
  /// 
  /// [id] - Identificador do EPUB
  /// Retorna o EPUB ou null se não encontrado
  Future<DownloadedEpub?> getEpubById(String id);
}
