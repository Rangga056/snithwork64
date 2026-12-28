'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, LinkIcon, ShareIcon } from './icons';

type ShareState = 'idle' | 'copied' | 'error';

export function ShareButton({ title }: { title: string }) {
  const [state, setState] = useState<ShareState>('idle');
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const flash = (next: ShareState) => {
    setState(next);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  };

  const legacyCopy = (url: string): boolean => {
    const input = document.createElement('textarea');
    input.value = url;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(input);
    return ok;
  };

  const copyLink = async (url: string) => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        flash('copied');
        return;
      } catch {
        // Permission denied or insecure context: fall through to the legacy copy.
      }
    }
    flash(legacyCopy(url) ? 'copied' : 'error');
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        // Share sheet unavailable or blocked: fall back to copying the link.
      }
    }
    await copyLink(url);
  };

  const label = state === 'copied' ? 'Link copied' : state === 'error' ? 'Copy failed' : 'Share';

  return (
    <button type="button" onClick={share} className="btn btn-line w-full sm:w-auto">
      {state === 'copied' ? (
        <CheckIcon width={16} height={16} />
      ) : typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
        <ShareIcon width={16} height={16} />
      ) : (
        <LinkIcon width={16} height={16} />
      )}
      <span aria-live="polite">{label}</span>
    </button>
  );
}
