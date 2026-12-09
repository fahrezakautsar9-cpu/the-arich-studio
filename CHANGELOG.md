# The Arich Studio

Nama produk aktif sejak 8 Desember 2026. Sebelumnya Portipitch Atelier; catatan tahap lama di bawah tetap disimpan sebagai riwayat.

# Portipitch Atelier — 7 Desember 2026

Buka [Studio Portipitch](http://127.0.0.1:8767/portipitch_atelier/index.html). Server workspace harus berjalan.

## Hasil yang bisa dicoba

1. **Bikin portofolio sendiri:** Studio Portofolio → Mulai dari brief. Isi masalah, peran, keputusan, hasil, dan bukti. Susun tiga slide dari brief; tambahkan visual sendiri. Hasil yang belum tersedia boleh kosong.
2. **Edit tanpa kehilangan versi:** Undo/Redo untuk perubahan brief dan deck dalam sesi aktif. “Simpan proyek” mengunduh JSON berisi brief, slide, gambar, dan narasi; “Buka proyek” memulihkannya. Riwayat Undo dimulai ulang setelah reload.
3. **FLO dengan konteks karya:** Konsul AI FLO membaca brief, teks slide aktif, naskah, dan percakapan sebelumnya. Coba “Belum punya angka hasil, nulis apa?”, lanjutkan “Contoh lebih singkat dong”, atau “Simulasi jadi recruiter untuk proyek ini”.
4. **Audit yang bisa ditindaklanjuti:** Minta FLO Audit Slide → lihat elemen terpotong, placeholder, visual yang belum ada, dan bukti yang belum dicatat. Tombol perbaikan membuka brief, upload, atau memilih elemen.
5. **Latihan dengan karya sendiri:** Panduan pitch dibuat dari brief. Navigasi memakai jumlah slide nyata. Masukkan ucapan setelah mulai; catatan FLO merujuk teks itu. Jawaban kritik dibahas tanpa skor sikap berdasarkan kata kunci.
6. **Ekspor:** Deck untuk PDF mengunduh HTML mandiri dengan gaya cetak. Buka file lalu pilih Cetak / Simpan PDF.
7. **Sesi lama dan layar kecil:** Deck contoh ditandai. Bug blur sidebar desktop yang menghalangi klik pada lebar di bawah 1024 px diperbaiki. Data sesi lama tidak dihapus; pengguna baru mulai tanpa identitas, hasil, atau skor rekaan.

## Pemeriksaan

- `node --test tools/test_atelier.cjs`: 15 pemeriksaan otomatis, termasuk konteks lanjutan, impor, narasi, riwayat, dan kondisi awal.
- `python tools/check_workspace.py`: tautan katalog, aset aplikasi, sintaks JavaScript, dan pembatasan preview privat.
- Browser: brief → tiga slide → upload, Undo/Redo, audit, chat lanjutan, reload, ekspor, impor, serta catatan latihan dari teks. Backup hasil browser berisi gambar dan narasi sendiri. Kamera dan mikrofon tidak diaktifkan.

## Batas yang masih ada

FLO lokal memakai aturan teks, sehingga belum dapat menanggapi semua topik seluwes LLM. Koneksi LLM opsional diperbaiki, tetapi belum diuji menggunakan API key dan model pengguna. FLO belum menganalisis gambar, gestur, atau intonasi; kamera berfungsi sebagai cermin latihan. Penyimpanan perangkat dapat hilang jika data browser dibersihkan, jadi unduh backup untuk karya penting. Aplikasi lokal ini belum dipublikasikan ke hosting.

## Referensi UX dan API

- [GOV.UK task list](https://design-system.service.gov.uk/patterns/complete-multiple-tasks/): urutan tugas dan status penyelesaian yang terlihat.
- [W3C modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): fokus dalam dialog, Escape, dan pengembalian fokus.
- [Google GenerateContent](https://ai.google.dev/api/generate-content): bentuk permintaan untuk integrasi Gemini opsional.

Sumber asli unduhan tetap disimpan. Snapshot sebelum perubahan ada di `.workspace-backups/2026-12-07/atelier-before-workflow/`. `tools/improve_atelier.py` mencatat migrasi awal satu kali; jangan dijalankan ulang untuk menimpa perubahan sesudahnya.


# Pengembangan lima alur — 8 Desember 2026

1. **Tujuan awal:** pilih Bikin portofolio, Perbaiki cerita karya, atau Latihan interview. Pengguna baru dapat langsung mengisi brief karya pertama; sesi lama tetap tersedia. Ganti tujuan dari beranda.
2. **Koleksi proyek:** menu Proyek & Susunan Deck menyimpan brief, slide, narasi dan chat FLO per proyek. Buat, duplikat, pindah, atur urutan, pilih isi deck, arsipkan/pulihkan dan cadangkan koleksi. Maksimal 15 proyek, 30 slide per proyek impor, 90 slide ekspor gabungan. Cadangan koleksi berisi percakapan pribadi; hasil lamaran melalui pratinjau ekspor.
3. **FLO dengan konteks:** revisi terbaru dari pengguna diprioritaskan, koreksi fakta ditanggapi, dan chat dipisahkan antarproyek. Tinjauan lokal tetap berbasis aturan teks. Hubungkan LLM dari pengaturan FLO untuk model generatif; API key tetap di RAM sesi. Koneksi live belum diuji memakai kredensial pengguna.
4. **Interview lengkap:** pilih posisi dan target durasi, siapkan pitch, jawab empat pertanyaan dari brief. Masukan mengutip jawaban; revisi perlu diperiksa ulang sebelum lanjut. Ringkasan, kembali merevisi, ulang latihan dan unduhan catatan tersedia. Sesi tetap berlabel karya asal saat berpindah proyek.
5. **Pratinjau sebelum ekspor:** lihat halaman aktual sesuai urutan proyek; isi judul/nama, periksa placeholder dan slot visual, lalu unduh HTML mandiri untuk cetak PDF. Catatan interview bersifat opsional dan awalnya tidak disertakan. Berkas deck tidak membawa chat atau konfigurasi model.

## UX dan keandalan

- Ruang kerja menunggu data perangkat selesai dibaca sebelum menerima edit, sehingga koleksi lama tidak tertimpa oleh interaksi saat pemuatan.
- Navigasi lama yang masih menunggu transisi dibatalkan ketika memilih tujuan baru.
- Halaman kembali terbuka langsung; animasi pembuka dapat diputar ulang lewat profil.
- Penyimpanan saat mengetik tidak menyalin ulang seluruh gambar proyek. Koleksi besar disimpan di IndexedDB; salinan sessionStorage dibatasi ukurannya.
- Status simpan memeriksa hasil transaksi. Jika hanya sessionStorage tersedia, status menyebut sementara di tab; jika keduanya gagal, ada arahan mengunduh cadangan.
- Tombol, formulir dan dialog baru bisa diakses dengan keyboard; koleksi dan pratinjau diperiksa pada lebar 390 px tanpa melebar horizontal.

## Hasil pemeriksaan

`node --test tools/test_atelier.cjs tools/test_interview.cjs tools/test_project_library.cjs tools/test_atelier_save.cjs`: 39 pemeriksaan lulus, termasuk migrasi, isolasi edit/chat, impor tidak valid, batas deck, konteks revisi, sesi interview dan kegagalan penyimpanan.

Browser: karya lama dimigrasi; proyek kedua dibuat dan disusun tiga slide; interview empat tahap dijawab, direvisi dan diringkas; dua proyek diurutkan menjadi enam halaman; deck serta koleksi diunduh; koleksi pulih setelah reload; impor dan pembatalan impor bekerja; percakapan masing-masing proyek terpisah. HTML hasil ekspor dibuka tersendiri, urutan enam halaman dan gambar terverifikasi; catatan pribadi tidak disertakan secara default.

Teks lokal memberi petunjuk, bukan penilaian profesional recruiter. Kamera/mikrofon belum diaktifkan saat pemeriksaan ini. Penyimpanan masih terikat perangkat dan salinan profil browser; belum publikasi ke hosting.

Snapshot sebelum pengembangan: `.workspace-backups/2026-12-08/portipitch-before-full-flow/`.


# Penyempurnaan lanjutan dan Niko — 8 Desember 2026

Nama asisten sekarang **Niko** pada navigasi, chat, panduan, audit studio dan interview. Rute serta kunci penyimpanan internal lama dipertahankan. Sumber masukan lama diberi label Niko saat ditampilkan; isi percakapan pengguna tidak ditulis ulang. Sapaan bawaan lama ditampilkan dengan nama Niko tanpa mengubah arsip pesan.

## Yang bisa diperiksa langsung

1. **Latihan Interview:** isi posisi, pitch, dan durasi; langsung reload. Versi terbaru pulih. Saat menyiapkan sesi lain, sesi sebelumnya masih dapat dibuka kembali.
2. **Revisi interview:** setelah masukan keluar, edit jawaban. Masukan lama ditandai dan tombol berikutnya menunggu pemeriksaan ulang. Hasil permintaan model yang terlambat tidak menimpa jawaban baru.
3. **Proyek & Susunan Deck:** koleksi lama dengan proyek kosong atau ID duplikat dipulihkan tanpa membuang karya. Jumlah slide dihitung tanpa menggandakan seluruh gambar.
4. **Pratinjau deck:** isi judul/nama, aktifkan sampul opsional, lalu muat ulang pratinjau. Pilihan tetap terisi. Sampul menambah satu halaman; catatan interview tetap opsional.
5. **Proyek & Susunan Deck → Cadangan & data:** ekspor workspace penuh. Buka cadangan lama atau baru untuk memulihkan koleksi, latihan dan versi naskah. Gunakan **Batalkan pemulihan workspace** untuk kembali selama sesi yang sama. Pemulihan mengganti workspace dan versi naskah dalam satu transaksi; kegagalan tidak menerapkan sebagian data.

## Pemeriksaan

**Hasil akhir: 92 pemeriksaan lulus, 0 gagal.** Seluruh 13 aset JavaScript/CSS tersedia di server preview dan sintaks JavaScript lolos.

Suite terfokus:

```powershell
node --test tools/test_atelier.cjs tools/test_interview.cjs tools/test_project_library.cjs tools/test_atelier_save.cjs tools/test_export_preview.cjs tools/test_workspace_backup.cjs
```

Browser pada origin localhost terpisah dari profil 127.0.0.1: draft interview diuji dengan reload segera setelah mengetik; perubahan jawaban menandai masukan lama dan perlu diperiksa ulang; sampul + enam slide diunduh dengan judul/nama terisi; refresh mempertahankan pilihan. Cadangan workspace lengkap dibuka dan dibatalkan; versi sebelum pemulihan tetap pulih setelah reload. Tidak memakai API key, kamera, atau mikrofon pengguna.

## Cloud dan batas

Template SQL lama memiliki policy publik terlalu luas. Template sekarang menyalakan RLS, menghapus policy lama yang diketahui, dan mencabut akses anon. **Perubahan hanya pada template lokal; tidak ada database jarak jauh yang diubah.** Kontrol kirim/ambil cloud dinonaktifkan sampai autentikasi pengguna dan kebijakan kepemilikan diterapkan. Untuk berpindah perangkat, gunakan JSON pribadi; berkas deck untuk lamaran tetap mengecualikan chat dan konfigurasi model.

Dasar: [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security). Template ini tidak mengaudit policy lain yang mungkin sudah dibuat di akun Supabase pengguna.

Pemulihan workspace penuh memerlukan IndexedDB yang berfungsi; file maksimal 45 MB. JSON koleksi berisi data pribadi dan bukan hasil untuk dibagikan. Peninjauan model live serta pagination cetak fisik belum diuji dengan kredensial/perangkat pengguna. Usulan nama produk **The Arich Studio** masih merupakan usulan; penggantian nama produk menyeluruh belum diterapkan.


## Rebranding — 8 Desember 2026

Nama aktif menjadi **The Arich Studio**, dengan asisten **Niko**. Judul halaman, navigasi desktop/mobile, pembuka, panduan, label impor, sampul deck, catatan interview, lembar kerja dan nama unduhan memakai nama baru. Katalog workspace ikut diperbarui. URL lokal dan format penyimpanan lama dipertahankan agar proyek, chat, dan cadangan Portipitch tetap kompatibel.
