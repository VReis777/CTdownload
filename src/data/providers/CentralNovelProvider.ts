import axios, { AxiosInstance } from 'axios';
import * as cheerio from 'cheerio';
import { Novel } from '../../domain/entities/Novel';
import { Chapter } from '../../domain/entities/Chapter';
import { NovelProvider } from '../../domain/providers/NovelProvider';

/**
 * Implementação do NovelProvider para o site Central Novel
 * 
 * Este provider é responsável por extrair dados de novels do site
 * Central Novel, incluindo metadados, lista de capítulos e conteúdo.
 */
export class CentralNovelProvider implements NovelProvider {
  readonly providerId = 'central_novel';
  readonly providerName = 'Central Novel';
  readonly baseDomain = 'centralnovel.com';

  // Cliente HTTP para requisições
  private httpClient: AxiosInstance;
  
  // Cookies para autenticação (Cloudflare bypass)
  private _cookies: Record<string, string> | null = null;

  constructor() {
    this.httpClient = axios.create({
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });
  }

  isUrlSupported(url: string): boolean {
    return url.includes(this.baseDomain) || 
           url.includes('centralnovel.com.br') ||
           url.includes('www.centralnovel.com');
  }

  get cookies(): Record<string, string> | null {
    return this._cookies;
  }

  setCookies(cookies: Record<string, string>): void {
    this._cookies = cookies;
    
    // Atualizar os cookies no axios
    if (cookies && Object.keys(cookies).length > 0) {
      const cookieString = Object.entries(cookies)
        .map(([key, value]) => `${key}=${value}`)
        .join('; ');
      this.httpClient.defaults.headers['Cookie'] = cookieString;
    }
  }

  async getNovel(url: string): Promise<Novel> {
    try {
      const response = await this.httpClient.get(url);
      
      if (response.status !== 200) {
        throw new Error(`Falha ao acessar a página: ${response.status}`);
      }

      const $ = cheerio.load(response.data);
      
      // Extrair título
      const title = this.extractTitle($);
      
      // Extrair capa
      const coverUrl = this.extractCoverUrl($, url);
      
      // Extrair autor
      const author = this.extractAuthor($);
      
      // Extrair sinopse
      const synopsis = this.extractSynopsis($);
      
      // Contar capítulos (será obtido em getChapters)
      const totalChapters = 0;

      return new Novel(
        url,
        title,
        totalChapters,
        coverUrl,
        author,
        synopsis,
        new Date(),
      );
    } catch (error) {
      throw new Error(`Erro ao extrair informações da novel: ${error}`);
    }
  }

  async getChapters(url: string): Promise<Chapter[]> {
    try {
      const chapters: Chapter[] = [];
      let currentPageUrl: string | null = url;
      let chapterNumber = 1;

      // Percorrer todas as páginas de capítulos (paginação)
      while (currentPageUrl !== null) {
        const response = await this.httpClient.get(currentPageUrl);
        
        if (response.status !== 200) {
          throw new Error(`Falha ao acessar a página de capítulos: ${response.status}`);
        }

        const $ = cheerio.load(response.data);
        
        // Extrair capítulos da página atual
        const pageChapters = this.extractChaptersFromPage($, url, chapterNumber);
        chapters.push(...pageChapters);
        
        chapterNumber += pageChapters.length;

        // Verificar se há próxima página
        currentPageUrl = this.extractNextPageUrl($, url);
        
        // Pequeno delay para não sobrecarregar o servidor
        if (currentPageUrl !== null) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }

      return chapters;
    } catch (error) {
      throw new Error(`Erro ao extrair lista de capítulos: ${error}`);
    }
  }

  async getChapterContent(chapterUrl: string): Promise<string> {
    try {
      const response = await this.httpClient.get(chapterUrl);
      
      if (response.status !== 200) {
        throw new Error(`Falha ao acessar o capítulo: ${response.status}`);
      }

      const $ = cheerio.load(response.data);
      const content = this.extractChapterContent($);
      
      return content;
    } catch (error) {
      throw new Error(`Erro ao extrair conteúdo do capítulo: ${error}`);
    }
  }

  /**
   * Extrai o título da novel do documento HTML
   */
  private extractTitle($: cheerio.CheerioAPI): string {
    // Tenta encontrar o título em diferentes seletores comuns
    const selectors = [
      'h1.entry-title',
      'h1.post-title',
      'h1.novel-title',
      '.title h1',
      'h1',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length && element.text().trim()) {
        return element.text().trim();
      }
    }

    // Fallback para o title da página
    const titleElement = $('title').first();
    if (titleElement.length) {
      return titleElement.text().trim();
    }

    return 'Título não encontrado';
  }

  /**
   * Extrai a URL da capa da novel
   */
  private extractCoverUrl($: cheerio.CheerioAPI, baseUrl: string): string | undefined {
    const selectors = [
      'img.wp-post-image',
      '.novel-cover img',
      '.cover img',
      '.book-cover img',
      'img.attachment-post-thumbnail',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length) {
        let src = element.attr('src');
        if (src && src.length > 0) {
          // Converter URL relativa para absoluta se necessário
          if (src.startsWith('//')) {
            src = `https:${src}`;
          } else if (src.startsWith('/')) {
            const uri = new URL(baseUrl);
            src = `${uri.protocol}//${uri.host}${src}`;
          }
          return src;
        }
      }
    }

    return undefined;
  }

  /**
   * Extrai o autor da novel
   */
  private extractAuthor($: cheerio.CheerioAPI): string | undefined {
    const selectors = [
      '.author a',
      '.novel-author',
      '.author-name',
      '[itemprop="author"]',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length && element.text().trim()) {
        return element.text().trim();
      }
    }

    return undefined;
  }

  /**
   * Extrai a sinopse da novel
   */
  private extractSynopsis($: cheerio.CheerioAPI): string | undefined {
    const selectors = [
      '.synopsis',
      '.summary',
      '.novel-summary',
      '.description',
      '[itemprop="description"]',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length && element.text().trim()) {
        return element.text().trim();
      }
    }

    return undefined;
  }

  /**
   * Extrai os capítulos de uma página
   */
  private extractChaptersFromPage(
    $: cheerio.CheerioAPI,
    baseUrl: string,
    startNumber: number,
  ): Chapter[] {
    const chapters: Chapter[] = [];
    
    // Seletores comuns para listas de capítulos
    const selectors = [
      '.chapter-list a',
      '.chapters a',
      '.chapter-item a',
      'ul.chapter-list li a',
      '.wp-manga-chapter a',
    ];

    for (const selector of selectors) {
      const elements = $(selector);
      if (elements.length > 0) {
        elements.each((index: number, element: any) => {
          const $element = $(element);
          const title = $element.text().trim();
          let href = $element.attr('href');

          if (href && href.length > 0) {
            // Converter URL relativa para absoluta
            if (href.startsWith('/')) {
              const uri = new URL(baseUrl);
              href = `${uri.protocol}//${uri.host}${href}`;
            } else if (href.startsWith('//')) {
              href = `https:${href}`;
            }

            chapters.push(new Chapter(
              href,
              title,
              startNumber + index,
            ));
          }
        });
        break; // Usar o primeiro seletor que encontrar elementos
      }
    }

    return chapters;
  }

  /**
   * Extrai a URL da próxima página (paginação)
   */
  private extractNextPageUrl($: cheerio.CheerioAPI, baseUrl: string): string | null {
    const selectors = [
      '.next-page',
      '.pagination .next a',
      '.next-posts a',
      'a.next',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length) {
        let href = element.attr('href');
        if (href && href.length > 0) {
          // Converter URL relativa para absoluta
          if (href.startsWith('/')) {
            const uri = new URL(baseUrl);
            href = `${uri.protocol}//${uri.host}${href}`;
          } else if (href.startsWith('//')) {
            href = `https:${href}`;
          }
          return href;
        }
      }
    }

    return null;
  }

  /**
   * Extrai o conteúdo textual de um capítulo
   */
  private extractChapterContent($: cheerio.CheerioAPI): string {
    // Seletores comuns para o conteúdo do capítulo
    const selectors = [
      '.chapter-content',
      '.post-content',
      '.entry-content',
      '.novel-content',
      '#chapter-content',
      '.reading-content',
    ];

    for (const selector of selectors) {
      const element = $(selector).first();
      if (element.length) {
        // Remover elementos indesejados (propaganda, scripts, etc)
        this.removeUnwantedElements($, element);
        
        // Extrair texto limpo
        let content = element.text().trim();
        
        // Limpar espaços extras e quebras de linha
        content = content.replace(/\s+/g, ' ');
        content = content.replace(/\n\s*\n/g, '\n\n');
        
        return content;
      }
    }

    return 'Conteúdo não encontrado';
  }

  /**
   * Remove elementos indesejados do HTML
   */
  private removeUnwantedElements($: cheerio.CheerioAPI, element: cheerio.Cheerio<any>): void {
    // Seletores de elementos para remover
    const unwantedSelectors = [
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

    for (const selector of unwantedSelectors) {
      element.find(selector).remove();
    }
  }
}
