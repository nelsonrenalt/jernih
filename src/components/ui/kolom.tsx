import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";

const dasarInput =
  "w-full rounded-md border border-line-strong bg-surface px-3.5 text-base text-ink placeholder:text-ink-3 transition-colors focus:border-water focus:outline-none focus:ring-3 focus:ring-water/20 aria-[invalid=true]:border-flag";

export function Label({ htmlFor, children, bantuan, wajib }: { htmlFor: string; children: ReactNode; bantuan?: ReactNode; wajib?: boolean }) {
  return (
    <div className="mb-1.5">
      <label htmlFor={htmlFor} className="font-semibold text-ink">
        {children}
        {wajib === false && <span className="ml-1.5 text-sm font-normal text-ink-3">(boleh dikosongkan)</span>}
      </label>
      {bantuan && <p className="mt-0.5 text-sm text-ink-3">{bantuan}</p>}
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${dasarInput} h-12 ${props.className ?? ""}`} />;
}

export function AreaTeks(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${dasarInput} min-h-32 py-3 leading-relaxed ${props.className ?? ""}`} />;
}

export function Pilihan(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${dasarInput} h-12 pr-8 ${props.className ?? ""}`} />;
}

export function PesanGalat({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-semibold text-flag">
      {children}
    </p>
  );
}
