import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { EpubMetadata } from '../../domain/entities/EpubMetadata';
import { Chapter } from '../../domain/entities/Chapter';
import { DownloadedEpub } from '../../domain/entities/DownloadedEpub';
import { EpubRepository } from '../../domain/repositories/EpubRepository';

/**
 * Implementação do EpubRepository
 * 
 * Esta classe é responsável por gerar arquivos EPUB e gerenciar
 * a biblioteca local usando AsyncStorage para armazenamento.
 */
export class EpubRepositoryImpl implements EpubRepository {
  private readonly LIBRARY_KEY = '@novel_downloader_library';
  private readonly httpClient = axios.create();

  /**
   * Gera um arquivo EPUB a partir dos metadados e capítulos
   */
  async generateEpub(
    metadata: EpubMetadata,
    chapters: Chapter[],
    outputPath: string,
  ): Promise<string> {
    try {
      // Baixar capa se fornecida
      let coverData: string | undefined;
      if (metadata.coverUrl && metadata.coverUrl.length > 0) {
        coverData = await this.downloadImage(metadata.coverUrl);
      }

      // Filtrar apenas capítulos baixados com sucesso
      const successfulChapters = chapters.filter(
        c => c.isDownloaded && c.content && c.content.length > 0
      );

      if (successfulChapters.length === 0) {
        throw new Error('Nenhum capítulo foi baixado com sucesso.');
      }

      // Criar estrutura HTML do EPUB
      const epubContent = this.createEpubContent(metadata, successfulChapters, coverData);

      // Salvar o arquivo
      const fileUri = FileSystem.documentDirectory + outputPath;
      await FileSystem.writeAsStringAsync(fileUri, epubContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return fileUri;
    } catch (error) {
      throw new Error(`Erro ao gerar EPUB: ${error}`);
    }
  }

  /**
   * Salva um EPUB na biblioteca local
   */
  async saveToLibrary(downloadedEpub: DownloadedEpub): Promise<void> {
    try {
      const library = await this.getLibrary();
      library.push(downloadedEpub);
      await AsyncStorage.setItem(this.LIBRARY_KEY, JSON.stringify(library));
    } catch (error) {
      throw new Error(`Erro ao salvar na biblioteca: ${error}`);
    }
  }

  /**
   * Obtém todos os EPUBs da biblioteca local
   */
  async getLibrary(): Promise<DownloadedEpub[]> {
    try {
      const data = await AsyncStorage.getItem(this.LIBRARY_KEY);
      if (!data) return [];
      
      const libraryData = JSON.parse(data);
      return libraryData.map((item: any) => DownloadedEpub.fromJSON(item));
    } catch (error) {
      throw new Error(`Erro ao carregar biblioteca: ${error}`);
    }
  }

  /**
   * Remove um EPUB da biblioteca
   */
  async removeFromLibrary(id: string): Promise<void> {
    try {
      const library = await this.getLibrary();
      const epub = library.find(e => e.id === id);
      
      if (epub) {
        // Remover arquivo físico
        try {
          await FileSystem.deleteAsync(epub.filePath, { idempotent: true });
        } catch (e) {
          console.warn('Erro ao deletar arquivo:', e);
        }
        
        // Remover do banco
        const updatedLibrary = library.filter(e => e.id !== id);
        await AsyncStorage.setItem(this.LIBRARY_KEY, JSON.stringify(updatedLibrary));
      }
    } catch (error) {
      throw new Error(`Erro ao remover da biblioteca: ${error}`);
    }
  }

  /**
   * Atualiza o progresso de leitura de um EPUB
   */
  async updateReadingProgress(
    id: string,
    progress: number,
    lastPage?: number,
  ): Promise<void> {
    try {
      const library = await this.getLibrary();
      const epub = library.find(e => e.id === id);
      
      if (epub) {
        const updated = epub.copyWith({
          readingProgress: progress,
          lastPageRead: lastPage,
        });
        
        const updatedLibrary = library.map(e => e.id === id ? updated : e);
        await AsyncStorage.setItem(this.LIBRARY_KEY, JSON.stringify(updatedLibrary));
      }
    } catch (error) {
      throw new Error(`Erro ao atualizar progresso: ${error}`);
    }
  }

  /**
   * Obtém um EPUB específico por ID
   */
  async getEpubById(id: string): Promise<DownloadedEpub | null> {
    try {
      const library = await this.getLibrary();
      return library.find(e => e.id === id) || null;
    } catch (error) {
      throw new Error(`Erro ao buscar EPUB: ${error}`);
    }
  }

  /**
   * Baixa uma imagem de uma URL
   */
  private async downloadImage(url: string): Promise<string> {
    try {
      const response = await this.httpClient.get(url, {
        responseType: 'arraybuffer',
      });
      
      if (response.status === 200) {
        // Converter para base64
        const base64 = Buffer.from(response.data, 'binary').toString('base64');
        return base64;
      } else {
        throw new Error(`Falha ao baixar imagem: ${response.status}`);
      }
    } catch (error) {
      throw new Error(`Erro ao baixar imagem: ${error}`);
    }
  }

  /**
   * Cria o conteúdo HTML do EPUB
   */
  private createEpubContent(
    metadata: EpubMetadata,
    chapters: Chapter[],
    coverData?: string,
  ): string {
    const chaptersHtml = chapters.map(chapter => `
      <chapter>
        <title>${this.escapeHtml(chapter.title)}</title>
        <content>${this.formatChapterContent(chapter.content || '')}</content>
      </chapter>
    `).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0">
  <metadata>
    <dc:title xmlns:dc="http://purl.org/dc/elements/1.1/">${this.escapeHtml(metadata.title)}</dc:title>
    ${metadata.author ? `<dc:creator xmlns:dc="http://purl.org/dc/elements/1.1/">${this.escapeHtml(metadata.author)}</dc:creator>` : ''}
    <dc:language xmlns:dc="http://purl.org/dc/elements/1.1/">${metadata.language}</dc:language>
    ${metadata.description ? `<dc:description xmlns:dc="http://purl.org/dc/elements/1.1/">${this.escapeHtml(metadata.description)}</dc:description>` : ''}
  </metadata>
  <manifest>
    <item id="content" href="content.html" media-type="application/xhtml+xml"/>
  </manifest>
  <spine>
    <itemref idref="content"/>
  </spine>
</package>`;
  }

  /**
   * Formata o conteúdo do capítulo para HTML
   */
  private formatChapterContent(content: string): string {
    // Converter quebras de linha em parágrafos HTML
    const paragraphs = content.split('\n\n');
    const htmlContent = paragraphs
      .filter(p => p.trim())
      .map(p => `<p>${p.trim()}</p>`)
      .join('\n');
    
    return htmlContent;
  }

  /**
   * Escapa caracteres HTML
   */
  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * Obtém o diretório de documentos do aplicativo
   */
  async getAppDirectory(): Promise<string> {
    return FileSystem.documentDirectory || '';
  }

  /**
   * Gera um nome de arquivo seguro para o EPUB
   */
  generateFileName(title: string, firstChapter: number, lastChapter: number): string {
    // Remover caracteres inválidos
    const sanitizedTitle = title
      .replace(/[<>:"/\\|?*]/g, '')
      .replace(/\s+/g, '_');
    
    return `${sanitizedTitle}_Cap${firstChapter}_ao_Cap${lastChapter}.epub`;
  }

  /**
   * Gera um ID único para o EPUB
   */
  generateId(): string {
    return Date.now().toString();
  }

  /**
   * Compartilha um arquivo EPUB
   */
  async shareEpub(filePath: string): Promise<void> {
    try {
      await Sharing.shareAsync(filePath);
    } catch (error) {
      throw new Error(`Erro ao compartilhar: ${error}`);
    }
  }
}
