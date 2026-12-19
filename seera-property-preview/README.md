# Seera Property — preview

Preview offline website listing villa Seera Property. Semua listing di sini data contoh.

**Cara membuka:** klik dua kali `index.html`. Peta dan foto contoh butuh koneksi internet.

- Ganti nomor WhatsApp di `src/app.html` (`const WHATSAPP = ...`), lalu jalankan `./build.sh`.
- Lokasi villa ditampilkan sebagai lingkaran radius 50 m di sekitar titik yang sudah digeser.
  Di versi asli (Next.js + Supabase), koordinat asli hanya tersimpan di database dan tidak pernah dikirim ke browser.

Peta: Leaflet (BSD-2, `vendor/leaflet/LICENSE`) + tile CARTO/OpenStreetMap.
