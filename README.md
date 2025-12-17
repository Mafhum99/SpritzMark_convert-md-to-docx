# 📝 SpritzMark: Markdown to DOCX Converter

✨ Selamat datang di **SpritzMark**, sebuah aplikasi konversi Markdown ke DOCX yang powerful dan mudah digunakan! 🚀

## 🎯 Fitur Utama

- 🔄 Konversi cepat dari file Markdown ke format DOCX profesional
- 🎨 Dua mode styling: Standard (Times New Roman) dan Stylist (Roboto)  
- 📁 Dukungan untuk konversi bulk (banyak file sekaligus)
- 💻 Dua mode penggunaan: Web Interface dan Command Line Interface
- 📦 Tidak memerlukan koneksi internet - semua berjalan offline
- 🛡️ Open source dibawah lisensi GNU GPL v3

## 🚀 Cara Menggunakan

### 🌐 Web Interface
1. Buka file `index.html` di browser
2. Pilih file .md menggunakan tombol browse atau drag & drop
3. Pilih mode styling (standard/stylist) 
4. Klik tombol "Convert to DOCX"
5. Download file hasil konversi

### 💻 Command Line Interface

#### Instalasi
Tidak diperlukan instalasi! Cukup jalankan perintah berikut:

#### Konversi Single File
```bash
node spritzmark.js input.md
```

#### Konversi Bulk
```bash
# Konversi beberapa file sekaligus
node spritzmark.js file1.md file2.md file3.md

# Konversi semua file .md dalam folder
node spritzmark.js *.md

# Konversi dengan mode styling tertentu
node spritzmark.js input.md -s stylist

# Konversi ke folder output khusus
mkdir output_folder
node spritzmark.js *.md -o ./output_folder/ -s stylist
```

## ⚙️ Opsi CLI

- `-v, --version` - Tampilkan informasi versi
- `-o, --output <filename>` - Tentukan nama file output atau folder
- `-s, --styling <style>` - Pilih mode styling: standard atau stylist
- `-h, --help` - Tampilkan pesan bantuan

## 💡 Tips untuk Temen-Temen

- Gunakan mode **stylist** untuk tampilan yang lebih modern dan menarik
- Gunakan mode **standard** untuk dokumen formal yang memerlukan format klasik
- Folder `tester/` berisi contoh file untuk dijadikan bahan uji coba
- Hasil konversi akan secara otomatis diberi nama sesuai file input
- Untuk konversi bulk, file output akan diberi nama sesuai input dengan tambahan ekstensi .docx

## 📁 Struktur Proyek

```
SpritzMark/
├── index.html          # Web interface
├── script.js           # Logika konversi utama
├── style.css           # Styling untuk web interface
├── spritzmark.js       # CLI tool
├── Assets/
│   ├── js/             # Library offline
│   │   └── lib/
│   │       ├── docx.browser.js
│   │       ├── marked.min.js
│   │       ├── jszip.min.js
│   │       └── FileSaver.min.js
├── tester/             # Folder contoh file
│   ├── test.md
│   └── bullet_test.md
├── LICENSE
└── README.md
```

## 📖 Tentang Format Markdown yang Didukung

✅ Headers (h1-h4)  
✅ Bold dan italic text  
✅ Lists (bullet dan numbered)  
✅ Code blocks  
✅ Blockquotes  
✅ Links (hanya teks yang akan ditampilkan)  
✅ Inline code

## 🛠️ Teknologi yang Digunakan

- JavaScript (ES6+)
- docx.js - Library untuk membuat dokumen Word
- marked.js - Parser Markdown
- JSZip - Kompresi file
- FileSaver.js - Simpan file di browser

## 🤝 Kontribusi

Kita sangat menghargai kontribusi dari temen-temen! Jika ingin berkontribusi:

1. Fork repositori ini
2. Buat branch untuk fitur baru
3. Commit perubahan
4. Push ke branch
5. Submit pull request

## 📄 Lisensi

Proyek ini dilisensikan di bawah GNU General Public License v3.0. Lihat file `LICENSE` untuk detail lebih lanjut.

## 🆘 Dukungan

Jika mengalami masalah atau punya pertanyaan, jangan ragu untuk membuka issue di repositori.

---

Made with 💙 and ☕ by Andi Almafhum for everyone who loves Markdown and Word! 🙌