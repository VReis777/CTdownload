import { NovelProvider } from '../../domain/providers/NovelProvider';
import { CentralNovelProvider } from './CentralNovelProvider';

/**
 * Factory para criar instâncias de NovelProvider
 * 
 * Esta classe centraliza a criação de providers, facilitando
 * a adição de novos sites no futuro.
 */
export class ProviderFactory {
  private static providers: Map<string, NovelProvider> = new Map();
  
  /**
   * Inicializa os providers disponíveis
   */
  static initialize(): void {
    if (this.providers.size === 0) {
      this.providers.set('central_novel', new CentralNovelProvider());
      // Adicionar novos providers aqui no futuro
      // this.providers.set('outro_site', new OutroSiteProvider());
    }
  }

  /**
   * Obtém um provider pelo ID
   */
  static getProvider(providerId: string): NovelProvider | undefined {
    this.initialize();
    return this.providers.get(providerId);
  }

  /**
   * Obtém o provider adequado para uma URL
   */
  static getProviderForUrl(url: string): NovelProvider | undefined {
    this.initialize();
    for (const provider of this.providers.values()) {
      if (provider.isUrlSupported(url)) {
        return provider;
      }
    }
    return undefined;
  }

  /**
   * Lista todos os providers disponíveis
   */
  static getAllProviders(): NovelProvider[] {
    this.initialize();
    return Array.from(this.providers.values());
  }

  /**
   * Verifica se uma URL é suportada por algum provider
   */
  static isUrlSupported(url: string): boolean {
    return this.getProviderForUrl(url) !== undefined;
  }
}
