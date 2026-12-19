import { Download, FileCode, Globe, ImageDown, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { MEDIA_ASSETS } from '../data/assets';
import { downloadTextFile, triggerFileDownload } from '../utils/canvasRenderer';
import { buildStandaloneWebsiteHtml, buildSvgExport } from '../utils/exportEngine';
import type { StudioDocument } from '../utils/studioEngine';

interface DownloadHubProps {
  studioDoc: StudioDocument;
  onExportPosterPng: () => Promise<string | null>;
}

export function DownloadHub({ studioDoc, onExportPosterPng }: DownloadHubProps) {
  const [downloadingMode, setDownloadingMode] = useState<'embedded' | 'compact' | 'png' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDownloadWebsite = async (mode: 'embedded' | 'compact') => {
    setDownloadingMode(mode);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const siteTitle = studioDoc.title || 'Alex Shreesh & Annu Tamang';
      const tagline = 'Creative archive featuring portraits, signature logos, and motion reels.';
      const posterDataUrl = mode === 'embedded' ? await onExportPosterPng() : null;

      try {
        const res = await fetch('/api/export-site', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            siteTitle,
            tagline,
            accentColor: studioDoc.accentColor,
            posterDataUrl: posterDataUrl ?? undefined,
          }),
        });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          triggerFileDownload(url, `alex-shreesh-annu-tamang-${mode}.html`);
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          setFeedback(
            mode === 'embedded'
              ? 'Downloaded offline website HTML with embedded photos, logos, and your studio design.'
              : 'Downloaded compact website HTML ready to share.',
          );
          return;
        }
      } catch {
        // Static host fallback below
      }

      const origin = window.location.origin;
      const urlMap: Record<string, string> = {};
      if (mode === 'embedded') {
        for (const asset of MEDIA_ASSETS) {
          if (asset.type === 'video') continue;
          try {
            const resp = await fetch(asset.url);
            if (!resp.ok) continue;
            const blob = await resp.blob();
            const dataUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(blob);
            });
            urlMap[asset.id] = dataUrl;
          } catch {
            urlMap[asset.id] = `${origin}${asset.url}`;
          }
        }
      } else {
        for (const asset of MEDIA_ASSETS) {
          urlMap[asset.id] = `${origin}${asset.url}`;
        }
      }

      const html = buildStandaloneWebsiteHtml({
        siteTitle,
        tagline,
        accentColor: studioDoc.accentColor,
        posterDataUrl: posterDataUrl ?? undefined,
        assets: mode === 'embedded' ? MEDIA_ASSETS.filter((a) => a.type === 'image') : MEDIA_ASSETS,
        urlMap,
      });
      downloadTextFile(html, `alex-shreesh-annu-tamang-${mode}.html`, 'text/html;charset=utf-8');
      setFeedback(
        mode === 'embedded'
          ? 'Downloaded offline website HTML with embedded photos, logos, and your studio design.'
          : 'Downloaded compact website HTML ready to share.',
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloadingMode(null);
    }
  };

  const handlePosterDownload = async () => {
    setDownloadingMode('png');
    setFeedback(null);
    setErrorMsg(null);
    try {
      const dataUrl = await onExportPosterPng();
      if (!dataUrl) throw new Error('Unable to render poster canvas.');
      triggerFileDownload(dataUrl, 'alex-shreesh-annu-tamang-poster.png');
      setFeedback('Exported high-resolution PNG poster from your current studio canvas.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setDownloadingMode(null);
    }
  };

  const handleSvgDownload = () => {
    const svg = buildSvgExport(studioDoc);
    downloadTextFile(svg, 'alex-shreesh-annu-tamang-design.svg', 'image/svg+xml');
    setFeedback('Exported vector SVG layout.');
  };

  return (
    <section
      id="download"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-20"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[var(--accent)]">Export &amp; Downloads</p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Download Website &amp; Assets
            </h2>
          </div>
          <p className="max-w-[52ch] text-sm text-[var(--text-secondary)]">
            Save a standalone animated HTML website featuring Alex Shreesh &amp; Annu Tamang,
            export your current studio design, or download every original file individually.
          </p>
        </div>

        {(feedback || errorMsg) && (
          <div
            role="status"
            className={`mt-6 rounded-xl border px-4 py-3 text-sm ${
              errorMsg
                ? 'border-red-500/40 bg-red-500/10 text-red-400'
                : 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--text-primary)]'
            }`}
          >
            {errorMsg ?? feedback}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6">
            <div>
              <Globe className="h-5 w-5 text-[var(--accent)]" />
              <h3 className="font-display mt-4 text-xl font-bold text-[var(--text-primary)]">
                Offline Website (HTML)
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Single standalone HTML file with scroll animations, Alex Shreesh &amp; Annu Tamang
                gallery, embedded photos, logos, and your latest studio poster.
              </p>
            </div>
            <button
              type="button"
              disabled={downloadingMode !== null}
              onClick={() => handleDownloadWebsite('embedded')}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-60"
            >
              {downloadingMode === 'embedded' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download Full Website
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6">
            <div>
              <ImageDown className="h-5 w-5 text-[var(--accent)]" />
              <h3 className="font-display mt-4 text-xl font-bold text-[var(--text-primary)]">
                Active Studio Poster
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Download your current editable canvas composition as a crisp 2× high-resolution PNG
                image or scalable SVG vector layout.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2">
              <button
                type="button"
                disabled={downloadingMode !== null}
                onClick={handlePosterDownload}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-60"
              >
                {downloadingMode === 'png' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export PNG
              </button>
              <button
                type="button"
                onClick={handleSvgDownload}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-hairline)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                SVG
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6">
            <div>
              <FileCode className="h-5 w-5 text-[var(--accent)]" />
              <h3 className="font-display mt-4 text-xl font-bold text-[var(--text-primary)]">
                Compact Web Template
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Lightweight HTML template including video reel tags and live asset paths for fast
                sharing or hosting on your own domain.
              </p>
            </div>
            <button
              type="button"
              disabled={downloadingMode !== null}
              onClick={() => handleDownloadWebsite('compact')}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-60"
            >
              {downloadingMode === 'compact' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Download Compact HTML
            </button>
          </div>
        </div>

        {/* Individual Original Assets Table */}
        <div className="mt-12">
          <h3 className="font-display mb-4 text-lg font-bold text-[var(--text-primary)]">
            Original Files ({MEDIA_ASSETS.length})
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                  <th className="px-5 py-3 font-medium">Asset</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Format</th>
                  <th className="px-5 py-3 font-medium">Size</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {MEDIA_ASSETS.map((asset) => (
                  <tr
                    key={asset.id}
                    className="border-b border-[var(--border-hairline)] last:border-b-0 hover:bg-[var(--bg-elevated)]/60"
                  >
                    <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                      {asset.title}
                      <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
                        {asset.creator}
                      </span>
                    </td>
                    <td className="px-5 py-3 capitalize text-[var(--text-secondary)]">
                      {asset.category}
                    </td>
                    <td className="px-5 py-3 uppercase text-[var(--text-secondary)]">
                      {asset.type === 'video' ? 'MP4' : asset.filename.split('.').pop()}
                    </td>
                    <td className="px-5 py-3 tabular-nums text-[var(--text-secondary)]">
                      {asset.sizeLabel}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => triggerFileDownload(asset.url, asset.filename)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
