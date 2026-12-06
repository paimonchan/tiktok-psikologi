# Riset Algoritma TikTok, catatan harian

Satu halaman riset. Pilih satu hari, lalu baca ringkasan dan detailnya. Kalau ada pernyataan atau hasil yang berbeda dari hari sebelumnya, perbedaannya ditandai di bagian atas hari itu.

Live: **https://paimonchan.github.io/tiktok-psikologi/**

## Isi halaman

- Daftar hari, terbaru di atas. Di HP berbentuk strip bergulir, di desktop jadi kolom di kiri.
- Isi hari terpilih: ringkasan, blok perbedaan dari hari sebelumnya, detail, lalu sumber hari itu.
- Alamat halaman bisa dibagikan per hari: `?hari=2026-12-06`.

## Struktur berkas

```
index.html        Satu halaman: pemilih hari + isi hari terpilih
assets/style.css  Tampilan (terang dan gelap), patokan baca 58ch dan badan 17 sampai 18px
assets/app.js     Membaca data/harian.json lalu menggambar pemilih hari dan isi hari
data/harian.json  Semua catatan riset, satu objek per hari
```

Tanpa proses build. Semua isi dibaca dari `data/harian.json`; halaman tidak perlu disentuh saat menambah catatan.

## Bentuk satu hari di data/harian.json

```json
{
  "tanggal": "2026-12-06",
  "judul": "Rumah riset dibuka",
  "ringkasan": ["poin singkat hari itu"],
  "beda": [
    {
      "pernyataan": "hal yang berubah",
      "sebelumnya": "yang diyakini sebelum hari ini",
      "sekarang": "yang berlaku sekarang"
    }
  ],
  "detail": [{ "judul": "judul catatan", "isi": "uraian", "keyakinan": "kuat" }],
  "sumber": [{ "judul": "nama sumber", "url": "https://...", "deskripsi": "catatan singkat" }],
}
```

Keterangan singkat:

- `ringkasan`: dua sampai empat poin, jadi yang pertama terbaca begitu hari dibuka.
- `beda`: hanya diisi kalau ada yang berbeda dari hari sebelumnya. Blok ini yang menandai perubahan, lengkap dengan kolom sebelumnya dan sekarang.
- `keyakinan`: `kuat`, `sebagian`, atau `lemah`. Dipakai untuk menandai temuan yang belum terverifikasi.
- `sumber`: daftar rujukan hari itu, boleh tanpa tautan kalau sumbernya dokumen internal.

## Cara menambah catatan

1. Tambah satu objek baru ke `data/harian.json` dengan tanggal ISO.
2. Kalau ada yang berbeda dari hari sebelumnya, isi `beda` supaya perbedaannya ikut ditandai.
3. Commit dan push ke `main`; GitHub Pages langsung memperbarui.

## Aturan yang berlaku

- Setiap klaim menyebut sumbernya.
- Klaim lemah ditandai, bukan disembunyikan.
- Kalau catatan lama ternyata salah, tulis perubahannya di `beda` hari itu, jangan dihapus dari sejarah.
