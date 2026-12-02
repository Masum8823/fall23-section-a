import React from 'react';
import { Download, ExternalLink, FileText, Image as ImageIcon, Search, X } from 'lucide-react';
import { triggerDownload } from '../utils/fileHelpers';

export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">{subtitle}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
      />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl py-12 px-6 text-center">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function LoadingRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 bg-white border border-slate-200 rounded-xl animate-pulse"
        />
      ))}
    </div>
  );
}

export function FileActionButton({
  url,
  fileName,
  label = 'Download File',
  variant = 'secondary',
}: {
  url?: string;
  fileName?: string;
  label?: string;
  variant?: 'primary' | 'secondary';
}) {
  if (!url) return null;
  const isExternal = !url.startsWith('data:') && !url.startsWith('/src/');
  const classes =
    variant === 'primary'
      ? 'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <button
      type="button"
      onClick={() => triggerDownload(url, fileName || 'resource')}
      className={classes}
    >
      {isExternal ? (
        <ExternalLink className="w-3.5 h-3.5" />
      ) : (
        <Download className="w-3.5 h-3.5" />
      )}
      <span>{label}</span>
    </button>
  );
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-4 ${className}`}
      >
        <ImageIcon className="w-7 h-7 mb-2 text-slate-400" />
        <span className="text-xs font-medium text-center">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function MediaPreviewModal({
  item,
  onClose,
}: {
  item: { title: string; url: string; fileName?: string; type: 'image' | 'pdf' | 'link'; subtitle?: string } | null;
  onClose: () => void;
}) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-slate-900 truncate">{item.title}</h3>
            {item.subtitle ? (
              <p className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <FileActionButton
              url={item.url}
              fileName={item.fileName || item.title}
              label="Download"
              variant="primary"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
          {item.type === 'image' ? (
            <ImageWithFallback
              src={item.url}
              alt={item.title}
              className="max-h-[72vh] w-auto object-contain rounded-lg"
            />
          ) : item.type === 'pdf' && item.url.startsWith('data:application/pdf') ? (
            <iframe
              src={item.url}
              title={item.title}
              className="w-full h-[72vh] rounded-lg bg-white border border-slate-200"
            />
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center max-w-md">
              <FileText className="w-10 h-10 text-blue-700 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-900 mb-1">{item.fileName || item.title}</p>
              <p className="text-xs text-slate-500 mb-5">
                Click the button below to open or download this resource.
              </p>
              <FileActionButton
                url={item.url}
                fileName={item.fileName}
                label="Open Resource"
                variant="primary"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
