import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

/**
 * Serviço de exportação para PDF e EPUB
 * 
 * Este serviço fornece métodos para exportar conteúdo de novels
 * para formatos PDF e EPUB, permitindo compartilhamento e
 * leitura em outros aplicativos.
 */
export class ExportService {
  /**
   * Exporta conteúdo para PDF
   * 
   * @param title - Título do documento
   * @param content - Conteúdo textual a ser exportado
   * @param author - Nome do autor (opcional)
   * @returns Promise<void>
   */
  static async exportToPDF(
    title: string,
    content: string,
    author?: string,
  ): Promise<void> {
    try {
      // Criar HTML formatado para PDF
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: 'Georgia', serif;
              line-height: 1.6;
              color: #333;
              max-width: 800px;
              margin: 0 auto;
              padding: 40px 20px;
            }
            h1 {
              color: #2c3e50;
              border-bottom: 2px solid #3498db;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            h2 {
              color: #34495e;
              margin-top: 30px;
              margin-bottom: 15px;
            }
            p {
              text-align: justify;
              text-indent: 1.5em;
              margin-bottom: 1em;
            }
            .author {
              color: #7f8c8d;
              font-style: italic;
              margin-bottom: 20px;
            }
            .chapter {
              margin-top: 40px;
              page-break-before: always;
            }
          </style>
        </head>
        <body>
          <h1>${this.escapeHtml(title)}</h1>
          ${author ? `<p class="author">Por ${this.escapeHtml(author)}</p>` : ''}
          <div class="content">
            ${this.formatContentForPDF(content)}
          </div>
        </body>
        </html>
      `;

      // Gerar PDF
      const { uri } = await Print.printToFileAsync({ html });

      // Compartilhar arquivo
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Compartilhar ${title}.pdf`,
      });
    } catch (error) {
      throw new Error(`Erro ao exportar PDF: ${error}`);
    }
  }

  /**
   * Exporta conteúdo para EPUB (versão simplificada como HTML estruturado)
   * 
   * @param title - Título do documento
   * @param content - Conteúdo textual a ser exportado
   * @param author - Nome do autor (opcional)
   * @returns Promise<void>
   */
  static async exportToEPUB(
    title: string,
    content: string,
    author?: string,
  ): Promise<void> {
    try {
      // Criar HTML estruturado compatível com EPUB
      const epubContent = `
        <?xml version="1.0" encoding="UTF-8"?>
        <!DOCTYPE html>
        <html xmlns="http://www.w3.org/1999/xhtml">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>${this.escapeHtml(title)}</title>
          <style>
            body {
              font-family: serif;
              line-height: 1.6;
              color: #333;
              max-width: 800px;
              margin: 0 auto;
              padding: 20px;
            }
            h1 {
              color: #2c3e50;
              text-align: center;
              margin-bottom: 20px;
            }
            p {
              text-align: justify;
              text-indent: 1.5em;
              margin-bottom: 1em;
            }
            .author {
              text-align: center;
              color: #7f8c8d;
              font-style: italic;
              margin-bottom: 30px;
            }
          </style>
        </head>
        <body>
          <h1>${this.escapeHtml(title)}</h1>
          ${author ? `<p class="author">Por ${this.escapeHtml(author)}</p>` : ''}
          <div class="content">
            ${this.formatContentForEPUB(content)}
          </div>
        </body>
        </html>
      `;

      // Criar nome de arquivo seguro
      const safeTitle = title
        .replace(/[<>:"/\\|?*]/g, '')
        .replace(/\s+/g, '_');
      const fileName = `${safeTitle}.html`;
      const fileUri = FileSystem.documentDirectory + fileName;

      // Escrever arquivo
      await FileSystem.writeAsStringAsync(fileUri, epubContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Compartilhar arquivo
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/epub+zip',
        dialogTitle: `Compartilhar ${title}.epub`,
      });
    } catch (error) {
      throw new Error(`Erro ao exportar EPUB: ${error}`);
    }
  }

  /**
   * Exporta múltiplos capítulos para um único PDF
   * 
   * @param title - Título do documento
   * @param chapters - Array de capítulos com título e conteúdo
   * @param author - Nome do autor (opcional)
   * @returns Promise<void>
   */
  static async exportChaptersToPDF(
    title: string,
    chapters: Array<{ title: string; content: string }>,
    author?: string,
  ): Promise<void> {
    try {
      // Criar HTML com todos os capítulos
      const chaptersHtml = chapters
        .map(
          (chapter, index) => `
          <div class="chapter">
            <h2>Capítulo ${index + 1}: ${this.escapeHtml(chapter.title)}</h2>
            <div class="content">
              ${this.formatContentForPDF(chapter.content)}
            </div>
          </div>
        `,
        )
        .join('\n');

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: 'Georgia', serif;
              line-height: 1.6;
              color: #333;
              max-width: 800px;
              margin: 0 auto;
              padding: 40px 20px;
            }
            h1 {
              color: #2c3e50;
              border-bottom: 2px solid #3498db;
              padding-bottom: 10px;
              margin-bottom: 20px;
              text-align: center;
            }
            h2 {
              color: #34495e;
              margin-top: 40px;
              margin-bottom: 15px;
              page-break-before: always;
            }
            p {
              text-align: justify;
              text-indent: 1.5em;
              margin-bottom: 1em;
            }
            .author {
              text-align: center;
              color: #7f8c8d;
              font-style: italic;
              margin-bottom: 30px;
            }
            .chapter {
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <h1>${this.escapeHtml(title)}</h1>
          ${author ? `<p class="author">Por ${this.escapeHtml(author)}</p>` : ''}
          ${chaptersHtml}
        </body>
        </html>
      `;

      // Gerar PDF
      const { uri } = await Print.printToFileAsync({ html });

      // Compartilhar arquivo
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Compartilhar ${title}.pdf`,
      });
    } catch (error) {
      throw new Error(`Erro ao exportar capítulos para PDF: ${error}`);
    }
  }

  /**
   * Formata conteúdo para PDF (converte quebras de linha em parágrafos)
   */
  private static formatContentForPDF(content: string): string {
    const paragraphs = content.split('\n\n');
    return paragraphs
      .filter(p => p.trim())
      .map(p => `<p>${this.escapeHtml(p.trim())}</p>`)
      .join('\n');
  }

  /**
   * Formata conteúdo para EPUB (converte quebras de linha em parágrafos)
   */
  private static formatContentForEPUB(content: string): string {
    const paragraphs = content.split('\n\n');
    return paragraphs
      .filter(p => p.trim())
      .map(p => `<p>${this.escapeHtml(p.trim())}</p>`)
      .join('\n');
  }

  /**
   * Escapa caracteres HTML para evitar injeção
   */
  private static escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}
