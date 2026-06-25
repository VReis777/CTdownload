import { Novel } from '../entities/Novel';
import { Chapter } from '../entities/Chapter';

/**
 * Interface abstrata para providers de novels
 * 
 * Esta interface define o contrato que todo provider de novel deve seguir.
 * Permite adicionar suporte para diferentes sites de novels através
 * de implementações específicas (ex: CentralNovelProvider).
 */
export interface NovelProvider {
  /** Identificador único do provider */
  readonly providerId: string;
  
  /** Nome do provider (ex: "Central Novel") */
  readonly providerName: string;
  
  /** Domínio base do site (ex: "centralnovel.com") */
  readonly baseDomain: string;

  /**
   * Verifica se uma URL pertence a este provider
   * @param url - URL para verificar
   * @returns true se a URL pertence a este provider
   */
  isUrlSupported(url: string): boolean;

  /**
   * Extrai informações básicas da novel
   * @param url - URL da página principal da novel
   * @returns A Novel com metadados
   */
  getNovel(url: string): Promise<Novel>;

  /**
   * Obtém a lista de capítulos da novel
   * @param url - URL da página principal da novel
   * @returns Lista de capítulos
   */
  getChapters(url: string): Promise<Chapter[]>;

  /**
   * Extrai o conteúdo de um capítulo
   * @param chapterUrl - URL do capítulo
   * @returns O conteúdo textual do capítulo
   */
  getChapterContent(chapterUrl: string): Promise<string>;

  /**
   * Obtém cookies de autenticação (para bypass de Cloudflare)
   * 
   * Este método deve ser implementado para lidar com sites
   * que usam proteção anti-bot.
   */
  get cookies(): Record<string, string> | null;
  
  /**
   * Define cookies de autenticação
   * @param cookies - Map de cookies para usar nas requisições
   */
  setCookies(cookies: Record<string, string>): void;
}
