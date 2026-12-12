# Justegix

## Claude Code skills

Folder `.claude/skills/` berisi skill desain & visual yang otomatis dimuat Claude Code setiap kali repo ini dibuka:

- **canvas-design** — poster & karya visual statis (PNG/PDF)
- **algorithmic-art** — seni generatif dengan p5.js
- **frontend-design** — arahan desain UI/web yang berkarakter
- **theme-factory** — 10 tema warna & font siap pakai
- **slack-gif-creator** — GIF animasi untuk Slack (butuh `pip install -r .claude/skills/slack-gif-creator/requirements.txt`)
- **brand-guidelines** — contoh gaya brand Anthropic

Disalin dari [anthropics/skills](https://github.com/anthropics/skills) (commit c82f95b). Lisensi masing-masing skill ada di `LICENSE.txt` di foldernya.

## Claude Code plugin

`.claude/settings.json` mengaktifkan dua plugin, yang dipasang otomatis oleh Claude Code dari GitHub saat repo ini dibuka:

- [Ponytail](https://github.com/DietrichGebert/ponytail) — mode "lazy senior dev": solusi paling sederhana yang tetap benar.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — skill desain UI/UX: gaya, palet warna, pasangan font, chart, dan panduan per framework (termasuk Three.js). Skrip pencariannya butuh Python 3.

## three.js

`package.json` memasang [three.js](https://github.com/mrdoob/three.js) dari npm. Jalankan `npm install` sekali, lalu pakai di kode:

```js
import * as THREE from 'three';
```

## Impeccable

[Impeccable](https://github.com/pbakaus/impeccable) (commit b1f13fb) terpasang untuk Claude Code:

- `.claude/skills/impeccable/` — skill `/impeccable` (24 perintah: `init`, `critique`, `audit`, `polish`, `bolder`, `quieter`, `live`, dll.)
- `.claude/agents/impeccable-*.md` — subagent pendukung
- Hook di `.claude/settings.json` — detector desain otomatis setelah Edit/Write file UI dan saat Stop

Mulai dengan `/impeccable init` (menulis `PRODUCT.md`). Engine biner diunduh sekali dari GitHub releases ke `~/.impeccable/bin/`. Perbarui dengan `npx impeccable update`.

## HyperFrames

[HyperFrames](https://github.com/heygen-com/hyperframes) (HeyGen, Apache 2.0) — tulis HTML, render jadi video MP4/WebM.

- **Plugin Claude Code** — `.claude/settings.json` mendaftarkan marketplace `heygen-com/hyperframes` dan mengaktifkan `hyperframes@hyperframes`, jadi skill-nya (`/hyperframes`, `/hyperframes-cli`, `/hyperframes-registry`, `/media-use`, `/reverse-any-video`, `/style-sampling`, `/slideshow`, `/figma`, `/remotion-to-hyperframes`) terpasang otomatis saat repo dibuka.
- **CLI** — `hyperframes` ada di `devDependencies` (butuh Node ≥ 22.19). Setelah `npm install`:

```bash
npx hyperframes init my-video     # buat proyek komposisi baru
npx hyperframes preview           # buka studio preview
npx hyperframes render            # render ke MP4
```

Render butuh Chrome/Chromium dan FFmpeg di mesin.

## Whisper

[OpenAI Whisper](https://github.com/openai/whisper) (MIT) — ubah suara di audio/video jadi teks dan subtitle. Mendukung bahasa Indonesia. Butuh Python 3 dan FFmpeg.

Pasang sekali (unduhan PyTorch cukup besar, beberapa GB):

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

Transkripsi:

```bash
.venv/bin/python scripts/transcribe.py rekaman.mp3 --language id
```

Bahasa Indonesia sudah termasuk di model Whisper, tidak perlu dipasang terpisah. Selalu beri `--language id`, dan untuk nama atau istilah yang tidak umum tambahkan `--prompt` agar ejaannya benar (tanpa ini, "Justegix" bisa terbaca "duksa geeks"):

```bash
.venv/bin/python scripts/transcribe.py rekaman.mp3 --language id --prompt "Justegix, HyperFrames"
```

Hasilnya di folder `transcripts/`: `.txt`, `.srt`, `.vtt`, `.json`, dan `<nama>.words.json` (waktu per kata). Model diunduh otomatis saat pertama dipakai; pilih dengan `--model` (`tiny`, `base`, `small` (default), `medium`, `large-v3`, `turbo`) — makin besar makin akurat tapi makin lambat.

Untuk subtitle video HyperFrames, impor waktu per katanya ke proyek:

```bash
npx hyperframes transcribe transcripts/rekaman.words.json --dir my-video
```

HyperFrames juga punya Whisper bawaan (`npx hyperframes transcribe rekaman.mp3`), tapi modelnya diunduh dari huggingface.co.

## Humanizer

[Humanizer](https://github.com/blader/humanizer) (v4.0.0, commit a32f244, lisensi MIT) terpasang di `.claude/skills/humanizer/`. Skill ini menulis ulang teks yang terdengar seperti buatan AI supaya terdengar seperti tulisan manusia, tanpa mengubah isinya (26 pola, berdasarkan panduan Wikipedia "Signs of AI writing").

Pakai dengan `/humanizer` lalu tempel teksnya, atau minta saja "humanize teks ini".

## Marketing Skills

[coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) (commit 64d38bd) — 53 skill marketing disalin ke `.claude/skills/`: CRO, copywriting, SEO & AI SEO, ads, analytics, email, pricing, launch, dll. Lisensi MIT di `.claude/skills/MARKETINGSKILLS-LICENSE.txt`.

Mulai dengan skill **product-marketing** — skill lain membacanya dulu untuk memahami produk, audiens, dan positioning. Beberapa skill punya skrip Node/Python opsional di folder `scripts/`.

## OpenMontage

[OpenMontage](https://github.com/OpenMontageInc/OpenMontage) (commit 816c0f8, lisensi AGPLv3) ada di folder `OpenMontage/` — sistem produksi video berbasis agen AI (pipeline, 165+ tool, Remotion, HyperFrames, TTS Piper).

Setup sekali (butuh Python 3.10+, Node 22+, FFmpeg):

```bash
cd OpenMontage && make setup
```

Lalu buka folder `OpenMontage/` di Claude Code dan minta, misalnya: *"Buat video explainer animasi 60 detik tentang cara kerja neural network"*. Isi API key opsional di `OpenMontage/.env` (dibuat otomatis dari `.env.example`). Panduan agen: `OpenMontage/AGENT_GUIDE.md`.
