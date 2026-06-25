import 'package:flutter/material.dart';
import 'package:flutter_epub/flutter_epub.dart';
import 'dart:io';

/// Tela de leitura de EPUB
/// 
/// Implementa um leitor de EPUB com suporte a temas claro/escuro,
/// ajuste de fonte e salvamento de progresso.
class ReaderScreen extends StatefulWidget {
  final dynamic epub;

  const ReaderScreen({super.key, required this.epub});

  @override
  State<ReaderScreen> createState() => _ReaderScreenState();
}

class _ReaderScreenState extends State<ReaderScreen> {
  late EpubController _epubController;
  
  // Configurações do leitor
  bool _isDarkMode = false;
  double _fontSize = 16.0;
  int _currentLocation = 0;
  bool _isSettingsOpen = false;

  @override
  void initState() {
    super.initState();
    _initializeReader();
  }

  void _initializeReader() {
    final file = File(widget.epub.filePath);
    _epubController = EpubController(
      document: EpubDocument.openFile(file),
    );

    // Carregar progresso salvo
    if (widget.epub.lastPageRead != null) {
      _currentLocation = widget.epub.lastPageRead!;
    }
  }

  @override
  void dispose() {
    _epubController.dispose();
    super.dispose();
  }

  void _toggleTheme() {
    setState(() {
      _isDarkMode = !_isDarkMode;
    });
  }

  void _increaseFontSize() {
    setState(() {
      if (_fontSize < 32) {
        _fontSize += 2;
      }
    });
  }

  void _decreaseFontSize() {
    setState(() {
      if (_fontSize > 12) {
        _fontSize -= 2;
      }
    });
  }

  void _saveProgress() {
    // Salvar progresso (implementar com provider)
    final progress = _epubController.currentValue?.currentPage ?? 0;
    final totalPages = _epubController.currentValue?.pageCount ?? 1;
    final progressValue = progress / totalPages;
    
    // Aqui você chamaria o provider para salvar
    // context.read<LibraryProvider>().updateReadingProgress(
    //   widget.epub.id,
    //   progressValue,
    //   progress,
    // );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.epub.title),
        actions: [
          IconButton(
            icon: Icon(_isDarkMode ? Icons.light_mode : Icons.dark_mode),
            onPressed: _toggleTheme,
            tooltip: 'Alternar tema',
          ),
          IconButton(
            icon: const Icon(Icons.settings),
            onPressed: () {
              setState(() {
                _isSettingsOpen = !_isSettingsOpen;
              });
            },
            tooltip: 'Configurações',
          ),
        ],
      ),
      body: Column(
        children: [
          // Barra de configurações (quando aberta)
          if (_isSettingsOpen)
            Container(
              padding: const EdgeInsets.all(16),
              color: _isDarkMode ? Colors.grey[850] : Colors.grey[200],
              child: Row(
                children: [
                  const Text('Tamanho da fonte:'),
                  const SizedBox(width: 16),
                  IconButton(
                    icon: const Icon(Icons.remove),
                    onPressed: _decreaseFontSize,
                  ),
                  Text('${_fontSize.toInt()}'),
                  IconButton(
                    icon: const Icon(Icons.add),
                    onPressed: _increaseFontSize,
                  ),
                ],
              ),
            ),
          
          // Leitor EPUB
          Expanded(
            child: Container(
              color: _isDarkMode ? Colors.black : Colors.white,
              child: EpubView(
                controller: _epubController,
                onChapterChanged: (value) {
                  _saveProgress();
                },
                onDocumentLoaded: (document) {
                  // Ir para a página salva
                  if (_currentLocation > 0) {
                    _epubController.goto(page: _currentLocation);
                  }
                },
                onDocumentError: (error) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Erro ao carregar EPUB: $error')),
                  );
                },
                theme: EpubTheme(
                  backgroundColor: _isDarkMode ? Colors.black : Colors.white,
                  textColor: _isDarkMode ? Colors.white : Colors.black,
                  fontFamily: 'Serif',
                  fontSize: _fontSize,
                ),
              ),
            ),
          ),
          
          // Barra de navegação
          Container(
            padding: const EdgeInsets.all(16),
            color: _isDarkMode ? Colors.grey[900] : Colors.grey[100],
            child: Row(
              children: [
                IconButton(
                  icon: const Icon(Icons.skip_previous),
                  onPressed: () {
                    _epubController.previousPage();
                  },
                ),
                Expanded(
                  child: Slider(
                    value: (_epubController.currentValue?.currentPage ?? 0).toDouble(),
                    max: (_epubController.currentValue?.pageCount ?? 1).toDouble(),
                    onChanged: (value) {
                      _epubController.goto(page: value.toInt());
                    },
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.skip_next),
                  onPressed: () {
                    _epubController.nextPage();
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
