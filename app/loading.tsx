import { WheelLoader } from '@/components/WheelLoader';

export default function Loading() {
  return (
    <main
      id="main"
      aria-busy="true"
      className="flex min-h-screen flex-col items-center justify-center gap-5 px-5 text-center"
    >
      <WheelLoader size={56} className="text-bone" />
      <p
        role="status"
        className="font-display text-xs font-bold uppercase tracking-[0.2em] text-steel"
      >
        Loading
      </p>
    </main>
  );
}
