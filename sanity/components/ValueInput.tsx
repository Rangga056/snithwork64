import { Suspense, type CSSProperties, type ReactNode } from 'react';
import {
  set,
  unset,
  type NumberInputProps,
  type StringInputProps,
  type TextInputProps,
} from 'sanity';

type SchemaLike = {
  initialValue?: unknown;
  title?: string;
  options?: { placeholder?: string };
  rows?: number;
  type?: { name?: string };
};

function placeholderFor(schemaType: unknown): string {
  const schema = (schemaType ?? {}) as SchemaLike;
  if (typeof schema.options?.placeholder === 'string' && schema.options.placeholder.trim()) {
    return schema.options.placeholder;
  }
  if (typeof schema.initialValue === 'string' && schema.initialValue.trim()) {
    return schema.initialValue;
  }
  if (typeof schema.initialValue === 'number') return String(schema.initialValue);
  const title = (schema.title ?? 'value').replace(/\s*\(.*\)\s*$/, '').toLowerCase();
  return `Enter ${title}`;
}

const fieldStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '0 0.75rem',
  border: '1px solid #555',
  borderRadius: 0,
  background: 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: 14,
};

function FieldFallback({ height = 44 }: { height?: number }) {
  return <div aria-hidden="true" style={{ ...fieldStyle, height, opacity: 0.35 }} />;
}

function WithFallback({ children, height = 44 }: { children: ReactNode; height?: number }) {
  return <Suspense fallback={<FieldFallback height={height} />}>{children}</Suspense>;
}

/**
 * Native text input that shows the stored value and uses the schema
 * initialValue as its placeholder, so defaults stay visible when empty.
 */
function ValueInputInner(props: StringInputProps | TextInputProps) {
  const { value, onChange, elementProps, schemaType } = props;
  const schema = (schemaType ?? {}) as unknown as SchemaLike;
  const text = typeof value === 'string' ? value : '';
  const placeholder = placeholderFor(schemaType);
  const handleChange = (next: string) => onChange(next.length > 0 ? set(next) : unset());

  if (schema.type?.name === 'text' || typeof schema.rows === 'number') {
    return (
      <textarea
        {...(elementProps as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        rows={schema.rows ?? 3}
        value={text}
        placeholder={placeholder}
        onChange={(event) => handleChange(event.currentTarget.value)}
        style={{ ...fieldStyle, minHeight: 88, paddingTop: 10, paddingBottom: 10, resize: 'vertical' }}
      />
    );
  }

  return (
    <input
      {...(elementProps as React.InputHTMLAttributes<HTMLInputElement>)}
      type="text"
      value={text}
      placeholder={placeholder}
      onChange={(event) => handleChange(event.currentTarget.value)}
      style={fieldStyle}
    />
  );
}

function NumberValueInputInner(props: NumberInputProps) {
  const { value, onChange, elementProps, schemaType } = props;
  const text = typeof value === 'number' ? String(value) : '';
  return (
    <input
      {...(elementProps as React.InputHTMLAttributes<HTMLInputElement>)}
      type="number"
      inputMode="decimal"
      step="any"
      value={text}
      placeholder={placeholderFor(schemaType)}
      onChange={(event) => {
        const raw = event.currentTarget.value;
        if (raw === '') {
          onChange(unset());
          return;
        }
        const next = Number(raw);
        if (Number.isFinite(next)) onChange(set(next));
      }}
      style={fieldStyle}
    />
  );
}

export function ValueInput(props: StringInputProps | TextInputProps) {
  const schema = (props.schemaType ?? {}) as unknown as SchemaLike;
  const multiline = schema.type?.name === 'text' || typeof schema.rows === 'number';
  return (
    <WithFallback height={multiline ? 88 : 44}>
      <ValueInputInner {...props} />
    </WithFallback>
  );
}

export function NumberValueInput(props: NumberInputProps) {
  return (
    <WithFallback>
      <NumberValueInputInner {...props} />
    </WithFallback>
  );
}
