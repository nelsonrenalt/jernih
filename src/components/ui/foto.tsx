import Image from "next/image";

type Props = { src: string; alt: string; className?: string; sizes?: string; priority?: boolean };

/** Foto bukti: gambar lokal (demo) maupun unggahan di Supabase Storage. */
export function Foto({ src, alt, className = "", sizes = "(max-width: 768px) 100vw, 50vw", priority }: Props) {
  return (
    <div className={`relative overflow-hidden bg-surface-2 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" priority={priority} />
    </div>
  );
}
