import { useState } from 'react';
import { QrCode, Copy, Download, Check, Share2, ExternalLink } from 'lucide-react';

interface QRCardProps {
  targetUrl: string;
}

export default function QRCard({ targetUrl }: QRCardProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  // Standard black-on-white QR for maximum scanability across all phones
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?format=png&size=400x400&data=${encodeURIComponent(targetUrl)}&color=000000&bgcolor=ffffff&margin=4&qzone=1`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = targetUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch(qrSrc);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leaderboard-qr-code.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      window.open(qrSrc, '_blank');
    } finally {
      setTimeout(() => setDownloading(false), 800);
    }
  };

  const handleWhatsApp = () => {
    const msg = `Check our live Sales Leaderboard: ${targetUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-slate-800 p-5">

      {/* Header */}
      <div className="relative flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15">
          <QrCode className="h-5 w-5 text-amber-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-white sm:text-base">Instant Mobile Access QR Code</h3>
          <p className="text-[11px] text-slate-400">Scan to open the live dashboard on any phone</p>
        </div>
      </div>

      {/* QR Code — centered with white background */}
      <div className="relative mt-4 flex flex-col items-center">
        <div className="relative">
          <div className="rounded-2xl bg-white p-3 shadow-xl shadow-black/30 ring-1 ring-white/10">
            <img
              src={qrSrc}
              alt="Scan to open leaderboard"
              className="h-52 w-52 rounded-lg sm:h-56 sm:w-56"
              width={224}
              height={224}
            />
          </div>
          {/* Corner accents */}
          <div className="absolute -left-1.5 -top-1.5 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-amber-400/60" />
          <div className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-amber-400/60" />
          <div className="absolute -bottom-1.5 -left-1.5 h-5 w-5 rounded-bl-lg border-l-2 border-b-2 border-amber-400/60" />
          <div className="absolute -bottom-1.5 -right-1.5 h-5 w-5 rounded-br-lg border-r-2 border-b-2 border-amber-400/60" />
        </div>

        {/* Download button — directly below QR */}
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="mt-4 flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-5 py-3 text-sm font-bold text-slate-900 shadow-lg shadow-amber-500/20 transition-all hover:from-amber-400 hover:to-yellow-400 hover:shadow-amber-500/30 disabled:opacity-70"
        >
          {downloading ? <Check className="h-5 w-5" /> : <Download className="h-5 w-5" />}
          {downloading ? 'Saved to Device!' : 'Download & Save QR'}
        </button>

        <p className="mt-2 text-center text-[11px] text-slate-500">
          Saves as PNG image to your device
        </p>

        {/* Share row */}
        <div className="mt-4 flex w-full gap-2">
          <button
            onClick={handleWhatsApp}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-500/20"
          >
            <Share2 className="h-4 w-4" />
            WhatsApp
          </button>
          <button
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-2.5 text-xs font-semibold text-slate-200 transition-all hover:bg-slate-800"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-700/40 pt-4">
        <button
          onClick={() => window.open(targetUrl, '_blank', 'noopener,noreferrer')}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-2.5 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
        >
          <ExternalLink className="h-4 w-4" />
          Open Dashboard Link
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-500">This QR always opens the public live dashboard.</p>
      </div>
    </div>
  );
}
