"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect } from "react";

export type TitikPeta = {
  id: string;
  lat: number;
  lng: number;
  judul: string;
  keterangan?: string;
  href?: string;
  tautanLabel?: string;
  jenis: "normal" | "bendera" | "selesai" | "desa";
  label?: string;
};

function ikon(t: TitikPeta) {
  const warna = t.jenis === "bendera" ? "var(--flag)" : t.jenis === "selesai" ? "var(--ok)" : t.jenis === "desa" ? "var(--forest)" : "var(--water)";
  const isi =
    t.jenis === "desa"
      ? `<div style="display:flex;align-items:center;gap:6px;transform:translate(-14px,-14px)">
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="12" fill="#fff" stroke="${warna}" stroke-width="2.5"/><circle cx="14" cy="14" r="5.5" fill="${warna}"/></svg>
          <span style="background:#fff;color:#142420;font:700 12px/1 var(--font-atkinson),sans-serif;padding:5px 8px;border-radius:6px;box-shadow:0 2px 8px rgb(0 0 0/.18);white-space:nowrap">${t.label ?? ""}</span>
        </div>`
      : `<svg width="30" height="32" viewBox="0 0 30 32" style="transform:translate(-15px,-30px);filter:drop-shadow(0 2px 3px rgb(0 0 0/.3))" aria-hidden="true">
          <path d="M15 2.5a10 10 0 0 0-10 10c0 7.2 10 17.5 10 17.5s10-10.3 10-17.5a10 10 0 0 0-10-10Z" fill="${warna}" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="15" cy="12.5" r="3.6" fill="#fff"/>
        </svg>`;
  return L.divIcon({ html: isi, className: "", iconSize: [0, 0] });
}

function Bingkai({ titik }: { titik: TitikPeta[] }) {
  const map = useMap();
  useEffect(() => {
    if (titik.length > 1) {
      map.fitBounds(L.latLngBounds(titik.map((t) => [t.lat, t.lng])), { padding: [48, 48], maxZoom: 15 });
    }
  }, [map, titik]);
  return null;
}

export default function PetaDalam({ titik, tinggi = 420, zoom = 14 }: { titik: TitikPeta[]; tinggi?: number; zoom?: number }) {
  const pusat: [number, number] = titik.length ? [titik[0].lat, titik[0].lng] : [-7.2, 110.42];
  return (
    <MapContainer
      center={pusat}
      zoom={zoom}
      scrollWheelZoom={false}
      style={{ height: tinggi, width: "100%" }}
      attributionControl
    >
      <TileLayer
        url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
        maxZoom={17}
        attribution='Peta © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)'
      />
      <Bingkai titik={titik} />
      {titik.map((t) => (
        <Marker key={t.id} position={[t.lat, t.lng]} icon={ikon(t)} title={t.judul} alt={t.judul}>
          <Popup>
            <strong style={{ display: "block", marginBottom: 2 }}>{t.judul}</strong>
            {t.keterangan && <span style={{ color: "#43544d" }}>{t.keterangan}</span>}
            {t.href && (
              <a href={t.href} style={{ display: "block", marginTop: 6, fontWeight: 700, color: "var(--water)" }}>
                {t.tautanLabel ?? "Lihat detail"} →
              </a>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
