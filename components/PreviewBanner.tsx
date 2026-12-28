import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';

async function exitPreview() {
  'use server';
  const draft = await draftMode();
  draft.disable();
  redirect('/');
}

/** Shown only while Draft Mode is active (Sanity Presentation preview). */
export async function PreviewBanner() {
  let enabled = false;
  try {
    enabled = (await draftMode()).isEnabled;
  } catch {
    enabled = false;
  }
  if (!enabled) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[90] flex items-center justify-center gap-4 border-b border-signal/60 bg-carbon/95 px-4 py-2 text-xs text-bone"
    >
      <span className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-signal">
        Draft preview
      </span>
      <span className="hidden text-steel sm:inline">Unpublished Sanity changes</span>
      <form action={exitPreview}>
        <button
          type="submit"
          className="inline-flex min-h-8 items-center border border-white/20 px-2.5 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-bone transition-colors hover:border-signal hover:text-signal"
        >
          Exit preview
        </button>
      </form>
    </div>
  );
}
