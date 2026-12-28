import { Suspense } from 'react';
import { set, unset, type StringInputProps } from 'sanity';

const HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Hex text input paired with a native color picker. The picker shows the
 * current value, and the text input keeps a placeholder with the default hex.
 */
function ColorInputInner(props: StringInputProps) {
  const { value, onChange, elementProps, schemaType } = props;
  const rawValue = typeof value === 'string' ? value.trim() : '';
  const isHex = HEX.test(rawValue);
  const initial = (schemaType as { initialValue?: unknown } | undefined)?.initialValue;
  const fallback = typeof initial === 'string' && HEX.test(initial) ? initial : '#RRGGBB';
  const placeholder = fallback.toUpperCase();
  const pickerValue = (isHex ? rawValue : HEX.test(fallback) ? fallback : '#000000').toLowerCase();

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
      <input
        type="color"
        aria-label={`Color picker for ${schemaType?.title ?? 'color'}`}
        value={pickerValue}
        onChange={(event) => onChange(set(event.currentTarget.value.toUpperCase()))}
        style={{
          width: 48,
          height: 44,
          padding: 0,
          border: '1px solid #555',
          borderRadius: 0,
          background: 'transparent',
          cursor: 'pointer',
          flex: '0 0 auto',
        }}
      />
      <input
        {...elementProps}
        value={rawValue}
        placeholder={placeholder}
        onChange={(event) => {
          const next = event.currentTarget.value.trim();
          onChange(next ? set(next.toUpperCase()) : unset());
        }}
        style={{
          flex: '1 1 auto',
          minWidth: 0,
          height: 44,
          padding: '0 0.75rem',
          border: '1px solid #555',
          borderRadius: 0,
          background: 'transparent',
          color: 'inherit',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 14,
          letterSpacing: '0.04em',
        }}
      />
    </div>
  );
}

export function ColorInput(props: StringInputProps) {
  return (
    <Suspense
      fallback={
        <div aria-hidden="true" style={{ height: 44, width: '100%', border: '1px solid #555', opacity: 0.35 }} />
      }
    >
      <ColorInputInner {...props} />
    </Suspense>
  );
}
