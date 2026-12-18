import React, { useEffect, useRef, useState } from 'react';
import { isSafeHttpUrl } from '../utils/urlHelpers';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          src?: string;
          alt?: string;
          poster?: string;
          loading?: 'auto' | 'lazy' | 'eager';
          'camera-controls'?: boolean;
          'auto-rotate'?: boolean;
        },
        HTMLElement
      >;
    }
  }
}

export function isSafe3dModelUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return Boolean(trimmed && isSafeHttpUrl(trimmed) && /^https:\/\//i.test(trimmed));
}

interface Model3dViewerProps {
  url?: string;
  title: string;
  posterUrl?: string;
  fallback: React.ReactNode;
}

export const Model3dViewer: React.FC<Model3dViewerProps> = ({
  url,
  title,
  posterUrl,
  fallback,
}) => {
  const hasSafeModel = isSafe3dModelUrl(url);
  const safePoster = posterUrl && isSafeHttpUrl(posterUrl) ? posterUrl : undefined;
  const [modelLoadFailed, setModelLoadFailed] = useState(false);
  const modelViewerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setModelLoadFailed(false);
  }, [url, title]);

  useEffect(() => {
    if (!hasSafeModel || modelLoadFailed || typeof document === 'undefined') return;
    const scriptId = 'studygrid-model-viewer-script';
    if (!document.getElementById(scriptId) && !customElements.get('model-viewer')) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'module';
      script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
      document.head.appendChild(script);
    }
  }, [hasSafeModel, modelLoadFailed]);

  useEffect(() => {
    const el = modelViewerRef.current;
    if (!el) return;
    const handleError = () => setModelLoadFailed(true);
    el.addEventListener('error', handleError);
    return () => el.removeEventListener('error', handleError);
  }, [hasSafeModel, url, modelLoadFailed]);

  if (!hasSafeModel || modelLoadFailed) {
    return <>{fallback}</>;
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B1324] p-4 flex flex-col items-center">
      <model-viewer
        ref={modelViewerRef}
        src={url!.trim()}
        alt={title}
        poster={safePoster}
        loading="lazy"
        camera-controls
        auto-rotate
        className="w-full h-[360px] sm:h-[420px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1324]"
      />
    </div>
  );
};
