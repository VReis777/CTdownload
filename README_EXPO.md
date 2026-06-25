# Novel Downloader - Central Novel (Expo/React Native)

Aplicativo Android/iOS em Expo (React Native) para baixar novels do Central Novel e converter para formato EPUB.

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

### Domain Layer (`src/domain/`)
- **entities**: Novel, Chapter, EpubMetadata, DownloadedEpub
- **repositories**: NovelRepository, EpubRepository
- **providers**: NovelProvider (interface para plugins de sites)

### Data Layer (`src/data/`)
- **providers**: CentralNovelProvider, ProviderFactory
- **repositories**: NovelRepositoryImpl, EpubRepositoryImpl
- **services**: DownloadService, WebViewAuthService

### Presentation Layer (`src/presentation/`)
- **contexts**: HomeContext, DownloadContext, LibraryContext
- **screens**: HomeScreen, ChapterListScreen, LibraryScreen, ReaderScreen, WebViewAuthScreen

## Tecnologias

- **Expo SDK 50**: Framework principal
- **React Native**: Framework UI
- **TypeScript**: Tipagem estática
- **React Navigation**: Navegação
- **Axios**: Cliente HTTP
- **Cheerio**: Parsing de HTML
- **React Native WebView**: Autenticação via WebView
- **Expo File System**: Manipulação de arquivos
- **AsyncStorage**: Armazenamento local
- **Expo Sharing**: Compartilhamento de arquivos

## Como Instalar e Executar

### Pré-requisitos
- Node.js 18+ instalado
- Expo CLI instalado (`npm install -g expo-cli`)
- Expo Go app no dispositivo Android/iOS (para desenvolvimento)

### Instalação

```bash
# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm start
```

### Executar

```bash
# No dispositivo Android/iOS com Expo Go
npm start

# Escaneie o QR code com o app Expo Go

# Ou execute em emulador
npm run android  # Para Android
npm run ios      # Para iOS
```

### Build para Produção

```bash
# Build para Android
eas build --platform android

# Build para iOS
eas build --platform ios
```

## Estrutura de Pastas

```
src/
├── domain/
│   ├── entities/
│   ├── repositories/
│   └── providers/
├── data/
│   ├── providers/
│   ├── repositories/
│   └── services/
└── presentation/
    ├── contexts/
    └── screens/
```

## Extensibilidade

Para adicionar suporte a outros sites, crie uma nova classe implementando `NovelProvider`:

```typescript
export class OutroSiteProvider implements NovelProvider {
  readonly providerId = 'outro_site';
  readonly providerName = 'Outro Site';
  readonly baseDomain = 'outrosite.com';
  
  // Implemente os outros métodos...
}
```

Em seguida, registre o provider em `ProviderFactory`.

## Notas

- O aplicativo foi desenvolvido especificamente para o Central Novel
- A estrutura de plugin permite fácil adição de outros sites
- O sistema de WebView é usado para bypass de Cloudflare quando necessário
- Os EPUBs são salvos no diretório de documentos do aplicativo
- AsyncStorage é usado para persistência da biblioteca local

## Permissões

O aplicativo requer as seguintes permissões (configuradas em app.json):
- INTERNET: Para acessar o Central Novel
- READ/WRITE_EXTERNAL_STORAGE: Para salvar EPUBs
- READ_MEDIA_IMAGES/VIDEO: Para acessar mídia

## Solução de Problemas

### Erros de TypeScript após `npm install`
Os erros sobre módulos não encontrados são normais antes de instalar as dependências.
Após executar `npm install`, todos os erros devem ser resolvidos.

### Problemas com WebView
Se o WebView não estiver funcionando corretamente, verifique se a URL está correta
e se o dispositivo tem conexão com a internet.

### Erros de Download
Se o download falhar frequentemente, tente:
- Verificar a conexão com a internet
- Usar o WebView de autenticação para bypass de Cloudflare
- Aumentar o número de retentativas no DownloadService

## Licença

Este projeto é fornecido como está para fins educacionais.
