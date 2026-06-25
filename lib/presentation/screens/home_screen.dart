import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/home_provider.dart';
import 'chapter_list_screen.dart';

/// Tela inicial do aplicativo
/// 
/// Permite ao usuário inserir a URL de uma novel e analisá-la
/// para extrair informações básicas e lista de capítulos.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _urlController = TextEditingController();
  final GlobalKey<FormState> _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _urlController.dispose();
    super.dispose();
  }

  void _analyzeNovel(HomeProvider provider) async {
    if (_formKey.currentState!.validate()) {
      final url = _urlController.text.trim();
      await provider.analyzeNovel(url);

      if (mounted && provider.hasData) {
        // Navegar para a tela de capítulos
        Navigator.push(
          context,
          MaterialPageRoute(
            builder: (context) => const ChapterListScreen(),
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Novel Downloader'),
        centerTitle: true,
        elevation: 2,
      ),
      body: ChangeNotifierProvider(
        create: (_) => HomeProvider(),
        child: Consumer<HomeProvider>(
          builder: (context, provider, child) {
            return SingleChildScrollView(
              padding: const EdgeInsets.all(20.0),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const SizedBox(height: 20),
                    
                    // Logo ou ícone do app
                    Icon(
                      Icons.menu_book,
                      size: 80,
                      color: Theme.of(context).primaryColor,
                    ),
                    
                    const SizedBox(height: 30),
                    
                    // Título
                    Text(
                      'Baixe novels do Central Novel',
                      style: Theme.of(context).textTheme.headlineSmall,
                      textAlign: TextAlign.center,
                    ),
                    
                    const SizedBox(height: 10),
                    
                    // Subtítulo
                    Text(
                      'Cole a URL da novel para começar',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: Colors.grey[600],
                      ),
                      textAlign: TextAlign.center,
                    ),
                    
                    const SizedBox(height: 40),
                    
                    // Campo de URL
                    TextFormField(
                      controller: _urlController,
                      decoration: const InputDecoration(
                        labelText: 'URL da Novel',
                        hintText: 'https://centralnovel.com/novel/...',
                        prefixIcon: Icon(Icons.link),
                        border: OutlineInputBorder(),
                      ),
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return 'Por favor, insira uma URL';
                        }
                        if (!value.startsWith('http')) {
                          return 'A URL deve começar com http:// ou https://';
                        }
                        return null;
                      },
                      enabled: !provider.isLoading,
                    ),
                    
                    const SizedBox(height: 20),
                    
                    // Botão de analisar
                    ElevatedButton(
                      onPressed: provider.isLoading
                          ? null
                          : () => _analyzeNovel(provider),
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                      child: provider.isLoading
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Text(
                              'Analisar Novel',
                              style: TextStyle(fontSize: 16),
                            ),
                    ),
                    
                    const SizedBox(height: 20),
                    
                    // Mensagem de erro
                    if (provider.errorMessage != null)
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: Colors.red[50],
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: Colors.red[200]!),
                        ),
                        child: Row(
                          children: [
                            Icon(Icons.error_outline, color: Colors.red[700]),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                provider.errorMessage!,
                                style: TextStyle(color: Colors.red[700]),
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.close),
                              onPressed: () => provider.clearError(),
                            ),
                          ],
                        ),
                      ),
                    
                    const SizedBox(height: 40),
                    
                    // Botão para ir para biblioteca
                    OutlinedButton.icon(
                      onPressed: () {
                        Navigator.pushNamed(context, '/library');
                      },
                      icon: const Icon(Icons.library_books),
                      label: const Text('Minha Biblioteca'),
                      style: OutlinedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                    ),
                    
                    const SizedBox(height: 20),
                    
                    // Informações
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Icon(Icons.info_outline, 
                                  color: Theme.of(context).primaryColor),
                                const SizedBox(width: 8),
                                Text(
                                  'Como usar',
                                  style: Theme.of(context).textTheme.titleMedium,
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            const Text('1. Cole a URL de uma novel do Central Novel'),
                            const SizedBox(height: 8),
                            const Text('2. Clique em "Analisar Novel"'),
                            const SizedBox(height: 8),
                            const Text('3. Selecione os capítulos desejados'),
                            const SizedBox(height: 8),
                            const Text('4. Baixe e gere o EPUB'),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
