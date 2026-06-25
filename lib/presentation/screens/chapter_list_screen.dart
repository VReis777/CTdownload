import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/home_provider.dart';
import '../providers/download_provider.dart';

/// Tela de listagem de capítulos
/// 
/// Exibe a lista de capítulos de uma novel, permitindo seleção
/// e download dos mesmos para geração de EPUB.
class ChapterListScreen extends StatefulWidget {
  const ChapterListScreen({super.key});

  @override
  State<ChapterListScreen> createState() => _ChapterListScreenState();
}

class _ChapterListScreenState extends State<ChapterListScreen> {
  final Set<int> _selectedChapters = {};
  bool _selectAll = false;

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => DownloadProvider()),
      ],
      child: Consumer2<HomeProvider, DownloadProvider>(
        builder: (context, homeProvider, downloadProvider, child) {
          final novel = homeProvider.currentNovel;
          final chapters = homeProvider.chapters ?? [];

          // Inicializar capítulos no download provider
          if (downloadProvider.chapters.isEmpty && chapters.isNotEmpty) {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              downloadProvider.setChapters(chapters);
            });
          }

          return Scaffold(
            appBar: AppBar(
              title: const Text('Capítulos'),
              actions: [
                // Botão de selecionar todos
                IconButton(
                  icon: Icon(_selectAll ? Icons.check_box : Icons.check_box_outline_blank),
                  onPressed: () {
                    setState(() {
                      _selectAll = !_selectAll;
                      if (_selectAll) {
                        _selectedChapters.addAll(
                          List.generate(chapters.length, (i) => i)
                        );
                      } else {
                        _selectedChapters.clear();
                      }
                    });
                  },
                  tooltip: 'Selecionar todos',
                ),
              ],
            ),
            body: Column(
              children: [
                // Informações da novel
                if (novel != null)
                  Container(
                    padding: const EdgeInsets.all(16),
                    color: Colors.grey[100],
                    child: Row(
                      children: [
                        // Capa
                        if (novel.coverUrl != null)
                          ClipRRect(
                            borderRadius: BorderRadius.circular(8),
                            child: Image.network(
                              novel.coverUrl!,
                              width: 60,
                              height: 90,
                              fit: BoxFit.cover,
                              errorBuilder: (context, error, stackTrace) {
                                return Container(
                                  width: 60,
                                  height: 90,
                                  color: Colors.grey[300],
                                  child: const Icon(Icons.broken_image),
                                );
                              },
                            ),
                          ),
                        const SizedBox(width: 16),
                        // Informações
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                novel.title,
                                style: const TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                ),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              if (novel.author != null)
                                Text(
                                  'Autor: ${novel.author}',
                                  style: TextStyle(color: Colors.grey[600]),
                                ),
                              Text(
                                '${chapters.length} capítulos',
                                style: TextStyle(color: Colors.grey[600]),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),

                // Barra de seleção
                Container(
                  padding: const EdgeInsets.all(12),
                  color: Colors.blue[50],
                  child: Row(
                    children: [
                      Text(
                        '${_selectedChapters.length} selecionados',
                        style: const TextStyle(fontWeight: FontWeight.bold),
                      ),
                      const Spacer(),
                      // Botão de selecionar intervalo
                      TextButton.icon(
                        onPressed: _showRangeSelector,
                        icon: const Icon(Icons.format_list_numbered),
                        label: const Text('Intervalo'),
                      ),
                    ],
                  ),
                ),

                // Lista de capítulos
                Expanded(
                  child: chapters.isEmpty
                      ? const Center(
                          child: CircularProgressIndicator(),
                        )
                      : ListView.builder(
                          itemCount: chapters.length,
                          itemBuilder: (context, index) {
                            final chapter = chapters[index];
                            final isSelected = _selectedChapters.contains(index);
                            final isDownloaded = chapter.isDownloaded;
                            final hasError = chapter.hasError;

                            return CheckboxListTile(
                              value: isSelected,
                              onChanged: (value) {
                                setState(() {
                                  if (value == true) {
                                    _selectedChapters.add(index);
                                  } else {
                                    _selectedChapters.remove(index);
                                  }
                                });
                              },
                              title: Text(
                                chapter.title,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              subtitle: Row(
                                children: [
                                  if (isDownloaded)
                                    const Icon(Icons.check_circle, 
                                      color: Colors.green, size: 16),
                                  if (hasError)
                                    const Icon(Icons.error, 
                                      color: Colors.red, size: 16),
                                  if (isDownloaded || hasError)
                                    const SizedBox(width: 4),
                                  Text(
                                    isDownloaded ? 'Baixado' : 
                                    hasError ? 'Erro' : 'Não baixado',
                                    style: TextStyle(
                                      color: isDownloaded ? Colors.green :
                                      hasError ? Colors.red : Colors.grey[600],
                                      fontSize: 12,
                                    ),
                                  ),
                                ],
                              ),
                              secondary: chapter.number != null
                                  ? CircleAvatar(
                                      child: Text('${chapter.number}'),
                                    )
                                  : null,
                            );
                          },
                        ),
                ),

                // Barra inferior com botões
                if (_selectedChapters.isNotEmpty)
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      boxShadow: [
                        BoxShadow(
                          color: Colors.grey.withOpacity(0.3),
                          spreadRadius: 1,
                          blurRadius: 5,
                          offset: const Offset(0, -2),
                        ),
                      ],
                    ),
                    child: Column(
                      children: [
                        // Progresso do download
                        if (downloadProvider.isDownloading)
                          Column(
                            children: [
                              LinearProgressIndicator(
                                value: downloadProvider.downloadProgress,
                              ),
                              const SizedBox(height: 8),
                              Text(
                                '${downloadProvider.downloadedCount} / ${downloadProvider.totalChapters} capítulos',
                                style: const TextStyle(fontSize: 12),
                              ),
                            ],
                          ),
                        
                        const SizedBox(height: 12),
                        
                        // Botões
                        Row(
                          children: [
                            Expanded(
                              child: ElevatedButton.icon(
                                onPressed: downloadProvider.isDownloading ||
                                        downloadProvider.isGeneratingEpub
                                    ? null
                                    : () {
                                        final selected = _selectedChapters
                                            .map((i) => chapters[i])
                                            .toList();
                                        downloadProvider.startDownload(selected);
                                      },
                                icon: const Icon(Icons.download),
                                label: Text(downloadProvider.isDownloading
                                    ? 'Baixando...'
                                    : 'Baixar Selecionados'),
                              ),
                            ),
                            const SizedBox(width: 12),
                            if (downloadProvider.isDownloading)
                              IconButton(
                                onPressed: downloadProvider.isPaused
                                    ? downloadProvider.resumeDownload
                                    : downloadProvider.pauseDownload,
                                icon: Icon(downloadProvider.isPaused
                                    ? Icons.play_arrow
                                    : Icons.pause),
                              ),
                            if (downloadProvider.isDownloading)
                              IconButton(
                                onPressed: downloadProvider.cancelDownload,
                                icon: const Icon(Icons.cancel),
                              ),
                          ],
                        ),
                        
                        // Botão de gerar EPUB
                        if (downloadProvider.downloadedCount > 0 &&
                            !downloadProvider.isDownloading)
                          const SizedBox(height: 12),
                        
                        if (downloadProvider.downloadedCount > 0 &&
                            !downloadProvider.isDownloading)
                          ElevatedButton.icon(
                            onPressed: downloadProvider.isGeneratingEpub
                                ? null
                                : () => _showGenerateEpubDialog(
                                    downloadProvider,
                                    novel,
                                  ),
                            icon: Icon(downloadProvider.isGeneratingEpub
                                ? Icons.hourglass_empty
                                : Icons.book),
                            label: Text(downloadProvider.isGeneratingEpub
                                ? 'Gerando EPUB...'
                                : 'Gerar EPUB'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.green,
                              foregroundColor: Colors.white,
                            ),
                          ),
                      ],
                    ),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }

  /// Mostra o seletor de intervalo de capítulos
  void _showRangeSelector() {
    final homeProvider = context.read<HomeProvider>();
    final chapters = homeProvider.chapters ?? [];
    
    if (chapters.isEmpty) return;

    showDialog(
      context: context,
      builder: (context) => _RangeSelectorDialog(
        totalChapters: chapters.length,
        onConfirm: (start, end) {
          setState(() {
            _selectedChapters.clear();
            for (int i = start; i <= end; i++) {
              _selectedChapters.add(i);
            }
          });
          Navigator.pop(context);
        },
      ),
    );
  }

  /// Mostra o diálogo de geração de EPUB
  void _showGenerateEpubDialog(
    DownloadProvider downloadProvider,
    dynamic novel,
  ) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Gerar EPUB'),
        content: const Text('Deseja gerar o arquivo EPUB com os capítulos baixados?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancelar'),
          ),
          ElevatedButton(
            onPressed: () async {
              Navigator.pop(context);
              await downloadProvider.generateEpub(
                novel?.title ?? 'Novel',
                novel?.author,
                novel?.synopsis,
                novel?.coverUrl,
              );
              
              if (mounted && downloadProvider.lastDownloadedEpub != null) {
                _showSuccessDialog();
              }
            },
            child: const Text('Gerar'),
          ),
        ],
      ),
    );
  }

  /// Mostra diálogo de sucesso
  void _showSuccessDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Sucesso!'),
        content: const Text('EPUB gerado e salvo na biblioteca.'),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.pop(context);
              Navigator.pushNamed(context, '/library');
            },
            child: const Text('Ir para Biblioteca'),
          ),
        ],
      ),
    );
  }
}

/// Dialog para seleção de intervalo de capítulos
class _RangeSelectorDialog extends StatefulWidget {
  final int totalChapters;
  final Function(int start, int end) onConfirm;

  const _RangeSelectorDialog({
    required this.totalChapters,
    required this.onConfirm,
  });

  @override
  State<_RangeSelectorDialog> createState() => _RangeSelectorDialogState();
}

class _RangeSelectorDialogState extends State<_RangeSelectorDialog> {
  late TextEditingController _startController;
  late TextEditingController _endController;

  @override
  void initState() {
    super.initState();
    _startController = TextEditingController(text: '1');
    _endController = TextEditingController(text: '${widget.totalChapters}');
  }

  @override
  void dispose() {
    _startController.dispose();
    _endController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Selecionar Intervalo'),
      content: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _startController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: 'Do capítulo',
                hintText: '1',
              ),
            ),
          ),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 8),
            child: Text('até'),
          ),
          Expanded(
            child: TextField(
              controller: _endController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: 'Até o capítulo',
                hintText: '500',
              ),
            ),
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancelar'),
        ),
        ElevatedButton(
          onPressed: () {
            final start = int.tryParse(_startController.text) ?? 1;
            final end = int.tryParse(_endController.text) ?? widget.totalChapters;
            
            if (start >= 1 && end <= widget.totalChapters && start <= end) {
              widget.onConfirm(start - 1, end - 1); // Converter para 0-indexed
            }
          },
          child: const Text('Selecionar'),
        ),
      ],
    );
  }
}
