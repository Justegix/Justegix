// Satu gambar berisi 4 listing, masing-masing 3 foto: foto/<id>-1 (utama), -2, -3 (kecil).
export const judul = 'Seera Property Listing';
export default [
  { id: 'cemagi', nama: 'Villa Cemagi',
    harga: [['Rp4,3 miliar', 'hak milik'], ['Rp3,8 miliar', 'sewa 25 tahun']],
    info: ['2 kamar tidur, kolam pribadi', 'LT 167 m², LB 180 m²', '2 menit jalan kaki ke pantai'],
    fokus: ['33% 50%', '45% 50%', '72% 50%'] },
  { id: 'seminyak', nama: 'Villa Seminyak',
    harga: [['Rp6 miliar', 'sewa 25 tahun']],
    info: ['3 kamar tidur, kolam pribadi', 'LT 280 m², LB 260 m²', '6 menit ke Pantai Petitenget'],
    fokus: ['14% 50%', '88% 50%', '66% 50%'] },
  { id: 'ubud', nama: 'Villa Ubud', tanda: 'Bisa nego', catatan: 'Gambar 3D',
    harga: [['Rp4 miliar', 'hak milik'], ['Rp3,5 miliar', 'sewa 25 tahun']],
    info: ['3 kamar tidur, kolam pribadi', 'LT 150 m², LB 180 m²', '10 menit ke pusat Ubud'],
    fokus: ['55% 50%', '45% 50%', '12% 50%'] },
  { id: 'silungan', nama: 'Tanah Silungan', tanda: 'Tinggal 1 blok',
    harga: [['Rp650 juta', 'per are, bisa nego']],
    info: ['Kavling 7 x 22 m, siap bangun', 'Hak milik (SHM), zona kuning', '10 menit ke pusat Ubud'],
    fokus: ['50% 42%', '50% 42%', '50% 45%'] },
];
