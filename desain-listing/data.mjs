// Satu gambar berisi 4 listing. Foto dibaca dari foto/<id>.(jpg|jpeg|png|webp); kalau belum ada, slotnya kosong.
export const judul = 'Seera Property Listing';
export default [
  { id: 'cemagi', warna: '#0B4F63', muda: '#DCECEF', nama: 'Villa Cemagi',
    harga: [['Rp4,3 miliar', 'hak milik'], ['Rp3,8 miliar', 'sewa 25 tahun']],
    info: [['bed', '2 kamar tidur, kolam pribadi'], ['land', 'Tanah 167 m², bangunan 180 m²'], ['pin', '2 menit jalan kaki ke pantai']],
    fokus: '28% 50%', slot: 'Tampak depan + kolam' },
  { id: 'seminyak', warna: '#7A2348', muda: '#F5E1E8', nama: 'Villa Seminyak',
    harga: [['Rp6 miliar', 'sewa 25 tahun']],
    info: [['bed', '3 kamar tidur, kolam pribadi'], ['land', 'Tanah 280 m², bangunan 260 m²'], ['pin', '6 menit ke Pantai Petitenget']],
    fokus: '8% 50%', slot: 'Kolam + taman' },
  { id: 'ubud', warna: '#1D5136', muda: '#DDEBDD', nama: 'Villa Ubud', tanda: 'Bisa nego',
    harga: [['Rp4 miliar', 'hak milik'], ['Rp3,5 miliar', 'sewa 25 tahun']],
    info: [['bed', '3 kamar tidur, kolam pribadi'], ['land', 'Tanah 150 m², bangunan 180 m²'], ['pin', '10 menit ke pusat Ubud']],
    fokus: '50% 50%', catatan: 'Gambar 3D', slot: 'Tampak depan + kolam' },
  { id: 'silungan', warna: '#4F5A12', muda: '#EEEFC9', nama: 'Tanah Silungan', tanda: 'Tinggal 1 blok',
    harga: [['Rp650 juta', 'per are, bisa nego']],
    info: [['land', 'Kavling 7 x 22 m, siap bangun'], ['doc', 'Hak milik (SHM), zona kuning'], ['pin', '10 menit ke pusat Ubud']],
    fokus: '50% 35.8%', slot: 'Kavling + sawah' },
];
