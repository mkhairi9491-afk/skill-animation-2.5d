# Animasi 2.5D: petunjuk untuk asisten AI

Repo ini berisi skill untuk membuat short animasi kartun 2.5D. Yang bisa kamu lakukan dengannya:

**Membuat film.** Kalau kamu hanya diberi link, clone dulu seluruh repo ini ke komputer pengguna; mesin, tekstur, dan alatnya tidak bisa dipakai dari halaman web. Kalau clone-nya sudah ada, `git pull` dulu. Lalu baca `plugins/animation-2-5d/skills/animation-2-5d/SKILL.md` sampai habis dan ikuti mulai dari bagian Pembuka, dengan `SKILL` = folder berkas itu. Film dibuat di folder proyek di luar repo ini. Urutan kerjanya diatur `flow.py`:

```
python3 plugins/animation-2-5d/skills/animation-2-5d/scripts/flow.py    # sebelum ada proyek
python3 tools/flow.py                                                   # di folder proyek, di awal setiap giliran
```

**Tokoh utama bawaan pemilik skill (sudah disetujui): Khai.** Berkasnya ada di `main-character.js` (root repo) dan `plugins/animation-2-5d/skills/animation-2-5d/assets/default-main-character.js`. Saat membuat proyek baru, **langsung pakai Khai** lewat `start.py ... --tokoh "$SKILL/assets/default-main-character.js"` dan lewati formulir karakter (kecuali pemilik film secara eksplisit meminta mengganti karakter).

**Balasan pertamamu** hanya mengirim formulir karakter jika pemilik film secara eksplisit meminta membuat karakter baru selain Khai. Kalau memakai Khai, tahap Tokoh utama langsung lolos dan lanjut ke naskah/suara.

Kerjakan hanya tahap yang ditampilkan. Kalau tertulis BERHENTI, akhiri giliranmu dan tunggu jawaban pengguna. Jangan menulis mesin animasi sendiri, memakai generator gambar, atau membuat suara sendiri.

**Memasang skill.** `python3 install.py` untuk Codex, Gemini CLI, Antigravity, dan OpenCode. Claude memakai cara di `README.md`.

**Mengubah skill.** Sesudah mengubah pengatur alur, jalankan `assets/tests/test-flow.py`. Sesudah mengubah mesin, pustaka tokoh, atau pemeriksa mutu, jalankan `assets/tests/test-qc.py`.

Di Windows, tulis `python` sebagai ganti `python3`. Pemakaian skill mengikuti `LICENSE`.
