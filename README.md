# Psikologi Algoritma TikTok

Situs riset bertahap soal **sisi psikologi algoritma TikTok**: bagaimana sistem rekomendasi dirancang untuk membentuk kebiasaan, dan bagaimana otak kita meresponsnya.

Live: **https://paimonchan.github.io/tiktok-psikologi/**

## Apa ini, apa bukan

- **Ini:** catatan riset terbuka. Setiap temuan mencantumkan sumber dan tingkat keyakinan. Klaim yang belum terbukti ditandai, bukan disembunyikan. Koreksi ditulis terbuka.
- **Bukan:** lane praktis untuk menaikkan jangkauan akun. Untuk itu ada lane terpisah: [TikTok Growth Lab](https://paimonchan.github.io/tiktok-algo/).

## Struktur

```
index.html      Beranda: status, statistik, timeline ringkas, temuan terbaru
timeline.html   Enam tahap riset, pertanyaan, fokus, keluaran per tahap
temuan.html     Semua temuan + tingkat keyakinan + sumbernya
metode.html     Aturan sumber, tingkat keyakinan, catatan koreksi
sumber.html     Daftar sumber per kelompok kekuatan bukti
assets/         style.css (design tokens, light+dark), app.js (shell + renderer)
data/           riset, temuan, metode, sumber, semua isi dinamis
```

Situs ini **tanpa build** (HTML/CSS/JS tangan). Semua isi yang berubah dibaca dari `data/*.json`; halaman tidak perlu disentuh saat menambah temuan.

## Cara memperbarui (lewat Telegram)

1. Kirim temuan / tautan / koreksi ke chat.
2. Agent mengubah file yang sesuai:
   - temuan baru jadi `data/temuan.json`
   - tahap baru atau status tahap jadi `data/riset.json`
   - sumber baru jadi `data/sumber.json`
   - koreksi/metode jadi `data/metode.json`
3. Naikkan versi aset di semua halaman (`assets/app.js?v=N`, `assets/style.css?v=N`) supaya tidak tertahan cache GitHub Pages, lalu push ke `main`.

Hitungan yang tampil di situs (jumlah temuan, tahap, sumber, koreksi) **dihitung dari data saat render**, tidak ada angka tetap di HTML, jadi tidak bisa basi diam-diam.

## Deploy

Push ke `main` = Pages otomatis menyajikan ulang (branch/legacy, tanpa workflow CI). Verifikasi setelah push:

```bash
B="https://paimonchan.github.io/tiktok-psikologi"
for p in "" timeline.html temuan.html metode.html sumber.html assets/style.css assets/app.js data/riset.json; do
  printf '%-22s %s\n' "/$p" "$(curl -s -o /dev/null -w '%{http_code}' -m 20 "$B/$p")"
done
```

## Prinsip penulisan

1. Sumber primer lebih dulu; berita hanya penunjuk arah.
2. Bedakan **dirancang** dari **efek samping**.
3. Korelasi tidak dinaikkan pangkat jadi sebab.
4. Klaim lemah ditandai: `sebagian`, `belum terverifikasi`, `dibantah`.
5. Koreksi dicatat terbuka, tidak dihapus.
