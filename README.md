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
