import { NovelProvider } from '../../domain/providers/NovelProvider';
import { ProviderFactory } from '../providers/ProviderFactory';

/**
 * Serviço de autenticação via WebView para bypass de Cloudflare
 * 
 * Este serviço utiliza um WebView interno para navegar até o site,
 * permitindo que o Cloudflare valide a sessão e capturando os cookies
 * gerados para uso nas requisições subsequentes.
 */
export class WebViewAuthService {
  private _isLoading = false;
  private _capturedCookies: Record<string, string> | null = null;

  /** Verifica se está carregando */
  get isLoading(): boolean {
    return this._isLoading;
  }

  /** Obtém os cookies capturados */
  get capturedCookies(): Record<string, string> | null {
    return this._capturedCookies;
  }

  /**
   * Navega para a URL e captura cookies
   * @param url - URL para navegar
   * @param onLoad - Callback quando a página carregar completamente
   * @param onError - Callback em caso de erro
   */
  async authenticateUrl(
    url: string,
    onLoad?: () => void,
    onError?: (error: string) => void,
  ): Promise<void> {
    this._isLoading = true;
    this._capturedCookies = null;

    // Obter o provider para a URL
    const provider = ProviderFactory.getProviderForUrl(url);
    if (provider) {
      // Se já tiver cookies, tentar usar
      if (provider.cookies && Object.keys(provider.cookies).length > 0) {
        this._capturedCookies = provider.cookies;
        this._isLoading = false;
        onLoad?.();
        return;
      }
    }

    // O WebView deve ser criado e controlado pela UI
    // Este serviço apenas gerencia a lógica de captura
    this._isLoading = false;
  }

  /**
   * Define cookies no provider
   * @param url - URL para identificar o provider
   * @param cookies - Map de cookies
   */
  setCookiesForProvider(url: string, cookies: Record<string, string>): void {
    const provider = ProviderFactory.getProviderForUrl(url);
    if (provider) {
      provider.setCookies(cookies);
      this._capturedCookies = cookies;
    }
  }

  /** Limpa cookies capturados */
  clearCookies(): void {
    this._capturedCookies = null;
  }
}
