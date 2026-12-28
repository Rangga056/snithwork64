'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, LinkIcon } from './icons';

type CopyState = 'idle' | 'copied' | 'error';

export function CopyLinkButton() {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const flash = (next: CopyState) => {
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

  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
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

  const label = state === 'copied' ? 'Copied' : state === 'error' ? 'Copy failed' : 'Copy link';

  return (
    <button type="button" onClick={copy} className="btn btn-line w-full sm:w-auto">
      {state === 'copied' ? <CheckIcon width={16} height={16} /> : <LinkIcon width={16} height={16} />}
      <span aria-live="polite">{label}</span>
    </button>
  );
}
