export default function Memuat() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-busy="true" aria-label="Memuat">
      <div className="kerangka h-9 w-64" />
      <div className="kerangka mt-4 h-5 w-96 max-w-full" />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="kerangka h-40" />
        <div className="kerangka h-40" />
        <div className="kerangka h-40" />
      </div>
    </div>
  );
}
