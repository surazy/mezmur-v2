import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

import { Mezmur } from '@/types';
import { Asset } from 'expo-asset';

export interface PDFExportOptions {
  fontSize?: number;
  includeAudio?: boolean;
  includeMetadata?: boolean;
  darkMode?: boolean;
}

export class PDFService {
  // 🖼️ Load the watermark image from assets as base64
  private static async getBase64Watermark(): Promise<string> {
    try {
      const asset = Asset.fromModule(
        require('@/assets/images/iconer.png')
      );
      await asset.downloadAsync();

      const base64 = await FileSystem.readAsStringAsync(asset.localUri!, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return `data:image/png;base64,${base64}`;
    } catch (err) {
      console.warn('⚠️ Failed to load watermark:', err);
      return '';
    }
  }

  private static generateCSS(options: PDFExportOptions = {}, watermarkUri = '') {
    const { fontSize = 13, darkMode = false } = options;
    return `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Ethiopic:wght@400;600;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        @page {
          size: A4 portrait;
          margin: 14mm 12mm 14mm 12mm;
        }
        
        body {
          font-family: 'Noto Sans Ethiopic', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: ${fontSize}px;
          line-height: 1.65;
          color: ${darkMode ? '#F3F4F6' : '#1F2937'};
          background-color: ${darkMode ? '#0B0F19' : '#FFFFFF'};
          padding: 0;
          margin: 0;
          width: 100%;
        }
        
        /* 🌊 Centered subtle watermark */
        ${watermarkUri ? `
        body::before {
          content: "";
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 280px;
          height: 280px;
          background-image: url('${watermarkUri}');
          background-repeat: no-repeat;
          background-position: center center;
          background-size: contain;
          opacity: 0.05;
          z-index: -1;
          pointer-events: none;
        }` : ''}

        /* 📜 Header spanning full width */
        .doc-header {
          border-bottom: 1.5px solid ${darkMode ? 'rgba(147, 197, 253, 0.3)' : 'rgba(21, 49, 209, 0.2)'};
          padding-bottom: 10px;
          margin-bottom: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .app-brand {
          font-size: 18px;
          font-weight: 700;
          color: ${darkMode ? '#93c5fd' : '#1531d1'};
          letter-spacing: 0.5px;
        }
        
        .export-date {
          font-size: 11px;
          color: ${darkMode ? '#9CA3AF' : '#6B7280'};
        }
        
        .collection-banner {
          text-align: center;
          margin-bottom: 16px;
          padding: 8px 16px;
          background: ${darkMode ? 'rgba(59, 130, 246, 0.1)' : '#EEF2FF'};
          border: 1px solid ${darkMode ? 'rgba(59, 130, 246, 0.25)' : 'rgba(21, 49, 209, 0.2)'};
          border-radius: 8px;
        }
        
        .collection-title {
          font-size: 15px;
          font-weight: 700;
          color: ${darkMode ? '#93c5fd' : '#1531d1'};
        }

        /* 📰 Continuous 2-column layout */
        .columns-container {
          column-count: 2;
          column-gap: 26px;
          column-rule: 1px solid ${darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(21, 49, 209, 0.12)'};
          column-fill: auto;
          text-align: left;
        }

        .mezmur-block {
          margin-bottom: 16px;
          break-inside: auto;
        }

        .mezmur-header-block {
          text-align: center;
          margin-bottom: 10px;
          break-after: avoid;
          page-break-after: avoid;
        }
        
        .mezmur-title {
          font-size: ${fontSize + 2}px;
          font-weight: 700;
          color: ${darkMode ? '#93c5fd' : '#1531d1'};
          margin-bottom: 4px;
          line-height: 1.35;
          break-after: avoid;
        }

        .mezmur-badge {
          display: inline-block;
          font-size: 10px;
          font-weight: 600;
          color: ${darkMode ? '#93c5fd' : '#1531d1'};
          background: ${darkMode ? 'rgba(59, 130, 246, 0.15)' : '#EEF2FF'};
          border: 1px solid ${darkMode ? 'rgba(59, 130, 246, 0.3)' : 'rgba(21, 49, 209, 0.2)'};
          padding: 2px 8px;
          border-radius: 10px;
          margin-top: 2px;
          break-after: avoid;
        }
        
        .mezmur-content {
          white-space: pre-wrap;
          font-size: ${fontSize}px;
          line-height: 1.7;
          color: ${darkMode ? '#F3F4F6' : '#1F2937'};
          text-align: left;
          direction: ltr;
          font-family: inherit;
        }
        
        .audio-info {
          background: ${darkMode ? 'rgba(59, 130, 246, 0.12)' : '#F0F5FF'};
          color: ${darkMode ? '#93c5fd' : '#1531d1'};
          border: 1px solid ${darkMode ? 'rgba(59, 130, 246, 0.25)' : 'rgba(21, 49, 209, 0.2)'};
          padding: 3px 10px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 500;
          display: inline-block;
          margin-top: 8px;
          break-inside: avoid;
        }
        
        /* 🌈 Gradient divider between continuous mezmurs */
        .mezmur-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 22px 0 18px 0;
          break-inside: avoid;
          break-after: avoid;
          page-break-after: avoid;
        }

        .mezmur-divider-line {
          height: 2px;
          flex: 1;
          background: ${darkMode 
            ? 'linear-gradient(90deg, transparent 0%, rgba(147, 197, 253, 0.6) 50%, transparent 100%)' 
            : 'linear-gradient(90deg, transparent 0%, rgba(21, 49, 209, 0.5) 50%, transparent 100%)'};
          border-radius: 2px;
        }

        .mezmur-divider-icon {
          margin: 0 10px;
          font-size: 10px;
          color: ${darkMode ? '#93c5fd' : '#1531d1'};
          opacity: 0.8;
        }
        
        .footer {
          text-align: center;
          margin-top: 24px;
          padding-top: 12px;
          border-top: 1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)'};
          font-size: 11px;
          color: ${darkMode ? '#9CA3AF' : '#6B7280'};
        }
        
        @media print {
          body { margin: 0; }
        }
      </style>
    `;
  }

  private static generateSingleMezmurHTML(mezmur: Mezmur, options: PDFExportOptions = {}, watermarkUri = '') {
    const css = this.generateCSS(options, watermarkUri);
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const audioInfo = mezmur.audio_url && options.includeAudio !== false ? `
      <div class="audio-info">
        🎵 Audio Available${mezmur.audio_duration ? ` (${Math.floor(mezmur.audio_duration / 60)}:${String(mezmur.audio_duration % 60).padStart(2, '0')})` : ''}
      </div>
    ` : '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${mezmur.title}</title>
        ${css}
      </head>
      <body>
        <div class="doc-header">
          <div class="app-brand">ፈለገ መዝሙራት</div>
          <div class="export-date">Exported on ${currentDate}</div>
        </div>
        
        <div class="columns-container">
          <div class="mezmur-block">
            <div class="mezmur-header-block">
              <h1 class="mezmur-title">${mezmur.title}</h1>
            </div>
            
            <div class="mezmur-content">${mezmur.content}</div>
            ${audioInfo}
          </div>
        </div>
        
        <div class="footer">
          <p>Generated by ፈለገ መዝሙራት App</p>
        </div>
      </body>
      </html>
    `;
  }

  private static generateMultipleMezmurasHTML(mezmurs: Mezmur[], title: string, options: PDFExportOptions = {}, watermarkUri = '') {
    const css = this.generateCSS(options, watermarkUri);
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const mezmurasHTML = mezmurs.map((mezmur, index) => {
      const audioInfo = mezmur.audio_url && options.includeAudio !== false ? `
        <div class="audio-info">
          🎵 Audio Available${mezmur.audio_duration ? ` (${Math.floor(mezmur.audio_duration / 60)}:${String(mezmur.audio_duration % 60).padStart(2, '0')})` : ''}
        </div>
      ` : '';

      const divider = index < mezmurs.length - 1 ? `
        <div class="mezmur-divider">
          <div class="mezmur-divider-line"></div>
          <span class="mezmur-divider-icon">✦</span>
          <div class="mezmur-divider-line"></div>
        </div>
      ` : '';

      return `
        <div class="mezmur-block">
          <div class="mezmur-header-block">
            <h2 class="mezmur-title">${mezmur.title}</h2>
            <span class="mezmur-badge">#${index + 1}</span>
          </div>
          
          <div class="mezmur-content">${mezmur.content}</div>
          ${audioInfo}
        </div>
        ${divider}
      `;
    }).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        ${css}
      </head>
      <body>
        <div class="doc-header">
          <div class="app-brand">ፈለገ መዝሙራት</div>
          <div class="export-date">Exported on ${currentDate}</div>
        </div>
        
        ${title ? `
        <div class="collection-banner">
          <div class="collection-title">${title}</div>
        </div>
        ` : ''}
        
        <div class="columns-container">
          ${mezmurasHTML}
        </div>
        
        <div class="footer">
          <p>Generated by ፈለገ መዝሙራት • Total Mezmurs: ${mezmurs.length}</p>
        </div>
      </body>
      </html>
    `;
  }

  private static async generatePDF(
    html: string,
    fileName: string
  ): Promise<{ success: boolean; uri?: string; error?: string }> {
    try {
      const { base64 } = await Print.printToFileAsync({
        html,
        base64: true,
        margins: {
          left: 20,
          top: 20,
          right: 20,
          bottom: 20,
        },
      });

      const uri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(uri, base64!, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return { success: true, uri };
    } catch (error) {
      console.error('Error generating PDF:', error);
      return {
        success: false,
        error: 'Failed to generate PDF. Please try again.'
      };
    }
  }

  static async exportSingleMezmur(
    mezmur: Mezmur,
    options: PDFExportOptions = {}
  ): Promise<{ success: boolean; uri?: string; error?: string }> {
    const watermarkUri = await this.getBase64Watermark();
    const html = this.generateSingleMezmurHTML(mezmur, options, watermarkUri);
    const fileName = this.generateFileName(mezmur);
    return this.generatePDF(html, fileName);
  }

  static async exportMultipleMezmurs(
    mezmurs: Mezmur[],
    title: string,
    options: PDFExportOptions = {}
  ): Promise<{ success: boolean; uri?: string; error?: string }> {
    if (mezmurs.length === 0) {
      return { success: false, error: 'No mezmurs selected for export.' };
    }
    const watermarkUri = await this.getBase64Watermark();
    const html = this.generateMultipleMezmurasHTML(mezmurs, title, options, watermarkUri);
    const fileName = this.generateFileName(mezmurs);
    return this.generatePDF(html, fileName);
  }

  static async sharePDF(uri: string): Promise<{ success: boolean; error?: string }> {
    try {
      const isAvailable = await Sharing.isAvailableAsync();

      if (!isAvailable) {
        return {
          success: false,
          error: 'Sharing is not available on this device.'
        };
      }

      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Mezmur PDF',
      });

      return { success: true };
    } catch (error) {
      console.error('Error sharing PDF:', error);
      return {
        success: false,
        error: 'Failed to share PDF. Please try again.'
      };
    }
  }

  static async exportAndShare(
    mezmurs: Mezmur | Mezmur[],
    title?: string,
    options: PDFExportOptions = {}
  ): Promise<{ success: boolean; error?: string }> {
    try {
      let result;

      if (Array.isArray(mezmurs)) {
        result = await this.exportMultipleMezmurs(mezmurs, title || 'Mezmur Collection', options);
      } else {
        result = await this.exportSingleMezmur(mezmurs, options);
      }

      if (!result.success) {
        return result;
      }

      const shareResult = await this.sharePDF(result.uri!);

      try {
        await FileSystem.deleteAsync(result.uri!, { idempotent: true });
      } catch (cleanupError) {
        console.warn('Failed to clean up temporary PDF file:', cleanupError);
      }

      return shareResult;
    } catch (error) {
      console.error('Error in exportAndShare:', error);
      return {
        success: false,
        error: 'Failed to export and share PDF. Please try again.'
      };
    }
  }

  static generateFileName(mezmur: Mezmur | Mezmur[], prefix: string = 'mezmur'): string {
    const timestamp = new Date().toISOString().split('T')[0];

    if (Array.isArray(mezmur)) {
      return `${prefix}_collection_${timestamp}.pdf`;
    } else {
      const cleanTitle = mezmur.title.replace(/[^a-zA-Z0-9አ-ፚ]/g, '_').substring(0, 30);
      return `${prefix}_${cleanTitle}_${timestamp}.pdf`;
    }
  }
}