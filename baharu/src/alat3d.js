// Alat binaan kecil untuk kesan dan pentas konsert.
import * as T from 'three';
export const HURUF = 'system-ui, "Segoe UI", Roboto, sans-serif';
const simpanan = new Map();
export function bahan(w, o) { if (typeof w !== 'string') return w; const k = w + JSON.stringify(o || {}); if (!simpanan.has(k)) simpanan.set(k, new T.MeshStandardMaterial({ color: w, roughness: 0.85, metalness: 0, ...o })); return simpanan.get(k); }
export function kotak(g, l, t, d, m, x, y, z, ry = 0) { const j = new T.Mesh(new T.BoxGeometry(l, t, d), bahan(m)); j.position.set(x, y, z); j.rotation.y = ry; g.add(j); return j; }
export function silinder(g, a, b, t, m, x, y, z, n = 20) { const j = new T.Mesh(new T.CylinderGeometry(a, b, t, n), bahan(m)); j.position.set(x, y, z); g.add(j); return j; }
export function kump(g, x, z, ry = 0, y = 0) { const k = new T.Group(); k.position.set(x, y, z); k.rotation.y = ry; g.add(k); return k; }
export function satah(g, l, t, m, x, y, z, ry = 0) { const j = new T.Mesh(new T.PlaneGeometry(l, t), m); j.position.set(x, y, z); j.rotation.y = ry; g.add(j); return j; }
export function tambah(g, geo, m, x = 0, y = 0, z = 0) { const j = new T.Mesh(geo, m); j.position.set(x, y, z); g.add(j); return j; }
export const bahanBiasa = (w, o) => new T.MeshStandardMaterial({ color: w, roughness: 0.75, ...o });
export function kanvas(l, t, lukis, ulang) { const c = document.createElement('canvas'); c.width = l; c.height = t; lukis(c.getContext('2d'), l, t); const m = new T.CanvasTexture(c); m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; if (ulang) { m.wrapS = m.wrapT = T.RepeatWrapping; m.repeat.set(...ulang); } return m; }
export const cahayaBulat = () => kanvas(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
