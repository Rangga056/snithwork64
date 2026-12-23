/**
 * Fixed owner-supplied backdrop (dark silk motion study) behind the whole page.
 * A carbon wash keeps body text well above 4.5:1 wherever the highlights pass.
 */
export function PageBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-carbon"
    >
      <div
        className="absolute inset-0 bg-cover bg-center opacity-55"
        style={{ backgroundImage: "url('/brand/backdrop.png')" }}
      />
      <div className="absolute inset-0 bg-carbon/70" />
    </div>
  );
}
