# Novel Downloader - Central Novel

Aplicativo Android nativo em Flutter para baixar novels do Central Novel e converter para formato EPUB.

## Funcionalidades

- **Análise de Novels**: Cole a URL de uma novel do Central Novel para extrair informações
- **Seleção de Capítulos**: Selecione capítulos individuais, intervalos ou todos
- **Download Inteligente**: Download em paralelo com retentativas automáticas
- **Geração de EPUB**: Criação de arquivos EPUB válidos com capa e metadados
- **Biblioteca Local**: Gerencie seus EPUBs baixados dentro do aplicativo
- **Leitor Integrado**: Leitor EPUB com temas claro/escuro e ajuste de fonte
- **Bypass de Cloudflare**: Autenticação via WebView para contornar proteções anti-bot

## Arquitetura

O projeto segue Clean Architecture com três camadas principais:

### Domain Layer
- Entidades: `Novel`, `Chapter`, `EpubMetadata`, `DownloadedEpub`
- Repositórios: `NovelRepository`, `EpubRepository`
- Providers: `NovelProvider` (interface para plugins de sites)

### Data Layer
- Implementações de repositórios
- Providers específicos: `CentralNovelProvider`
- Serviços: `DownloadService`, `WebViewAuthService`

### Presentation Layer
- Providers: `HomeProvider`, `DownloadProvider`, `LibraryProvider`
- Telas: `HomeScreen`, `ChapterListScreen`, `LibraryScreen`, `ReaderScreen`, `WebViewAuthScreen`

## Tecnologias

- **Flutter**: Framework principal
- **Dio**: Cliente HTTP
- **HTML/Beautiful Soup**: Parsing de HTML
- **EpubX**: Geração de EPUB
- **Hive**: Armazenamento local
- **WebView Flutter**: Autenticação via WebView
- **Provider**: Gerenciamento de estado

## Como Compilar

1. Certifique-se de ter o Flutter SDK instalado
2. Configure o caminho do Flutter em `android/local.properties`
3. Configure o caminho do Android SDK em `android/local.properties`
4. Abra o projeto no Android Studio ou VS Code
5. Execute `flutter pub get` para instalar dependências
6. Execute `flutter build apk` para gerar o APK

## Permissões

O aplicativo requer as seguintes permissões (já configuradas no AndroidManifest.xml):
- INTERNET: Para acessar o Central Novel
- READ/WRITE_EXTERNAL_STORAGE: Para salvar EPUBs
- POST_NOTIFICATIONS: Para notificações de download
- WAKE_LOCK: Para downloads em background

## Estrutura de Pastas

```
lib/
├── domain/
│   ├── entities/
│   ├── repositories/
│   └── providers/
├── data/
│   ├── providers/
│   ├── repositories/
│   └── services/
└── presentation/
    ├── providers/
    └── screens/
```

## Extensibilidade

Para adicionar suporte a outros sites, crie uma nova classe implementando `NovelProvider`:

```dart
class OutroSiteProvider implements NovelProvider {
  @override
  String get providerId => 'outro_site';
  
  @override
  String get providerName => 'Outro Site';
  
  @override
  String get baseDomain => 'outrosite.com';
  
  // Implemente os outros métodos...
}
```

Em seguida, registre o provider em `ProviderFactory`.

## Notas

- O aplicativo foi desenvolvido especificamente para o Central Novel
- A estrutura de plugin permite fácil adição de outros sites
- O sistema de WebView é usado para bypass de Cloudflare quando necessário
- Os EPUBs são salvos no diretório de documentos do aplicativo
