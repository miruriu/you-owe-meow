# You Owe Meow

Your personal debt collectpurr. Aplikasi web untuk mencatat utang bareng teman setelah belanja atau makan bareng.

## Fitur

- Catat belanja: tanggal, nominal, pakai duit siapa, dan siapa saja yang ikut split
- Bagi rata, custom, atau per item, lengkap dengan pajak, service, dan diskon
- Utang dua arah otomatis dipotong, jadi yang tampil tinggal selisihnya
- Calendebt: kalender belanja dengan total per hari dan per bulan
- Foto struk (JPG, PNG, HEIC)
- Rincian tiap utang: belanja apa saja, bisa dibayar sebagian
- Tandai lunas pakai cash atau transfer
- Info rekening, e-wallet, dan gambar QRIS tiap teman
- Teks tagihan siap kirim lewat WhatsApp
- Mode terang dan gelap
- Tampilan ramah HP

## Menjalankan

Tidak perlu instalasi atau proses build.

```bash
python3 -m http.server 8000
```

Lalu buka http://localhost:8000.

## Menayangkan di GitHub Pages

1. Buka **Settings**, lalu **Pages** di repo ini.
2. Di **Source**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu **Save**.

## Penyimpanan data

Versi ini menyimpan data di browser masing-masing: catatan di `localStorage`, gambar di IndexedDB. Artinya:

- Catatan **tidak terbagi** ke teman atau perangkat lain.
- Data hilang kalau data situs di browser dihapus.

Supaya bisa dipakai bersama, ganti isi `local.js` dengan backend seperti Firebase atau Supabase.

Baca struk otomatis hanya ada di versi artifact Claude, jadi di sini item diisi manual.

## Struktur

| File | Isi |
| --- | --- |
| `index.html` | Tampilan dan logika aplikasi |
| `local.js` | Penyimpanan lokal di browser |

## Pustaka

Dimuat dari jsDelivr hanya saat diperlukan: [heic-to](https://github.com/hoppergee/heic-to) untuk foto HEIC dan [jsQR](https://github.com/cozmo/jsQR) untuk memeriksa gambar QRIS. Font dari Google Fonts.

## Catatan keamanan

Jangan commit data asli seperti nomor rekening, foto struk, atau gambar QRIS ke repo ini.
