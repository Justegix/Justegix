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

## Humanizer

[Humanizer](https://github.com/blader/humanizer) (v4.0.0, commit a32f244, lisensi MIT) terpasang di `.claude/skills/humanizer/`. Skill ini menulis ulang teks yang terdengar seperti buatan AI supaya terdengar seperti tulisan manusia, tanpa mengubah isinya (26 pola, berdasarkan panduan Wikipedia "Signs of AI writing").

Pakai dengan `/humanizer` lalu tempel teksnya, atau minta saja "humanize teks ini".
