"""Transkripsi audio/video dengan OpenAI Whisper.

Menulis .txt, .srt, .vtt dan .json di folder output, plus
<nama>.words.json: daftar kata [{text, start, end}] yang bisa langsung
dibaca `npx hyperframes transcribe <nama>.words.json`.

Pakai:  .venv/bin/python scripts/transcribe.py <file> [--model small] [--language id] [--prompt "Justegix"] [--out transcripts]
"""
import argparse
import json
from pathlib import Path

import whisper
from whisper.utils import get_writer

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("file")
p.add_argument("--model", default="small", help="tiny, base, small, medium, large-v3, turbo (default: small)")
p.add_argument("--language", default=None, help="kode bahasa, mis. id atau en (default: deteksi otomatis)")
p.add_argument("--prompt", default=None, help='petunjuk ejaan nama/istilah, mis. "Justegix, HyperFrames"')
p.add_argument("--out", default="transcripts", help="folder output (default: transcripts)")
a = p.parse_args()

model = whisper.load_model(a.model)
result = model.transcribe(a.file, language=a.language, word_timestamps=True, fp16=False, initial_prompt=a.prompt)

out = Path(a.out)
out.mkdir(parents=True, exist_ok=True)
get_writer("all", str(out))(result, a.file)

words = [
    {"text": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)}
    for seg in result["segments"]
    for w in seg.get("words", [])
    if w["word"].strip()
]
words_path = out / f"{Path(a.file).stem}.words.json"
words_path.write_text(json.dumps(words, ensure_ascii=False, indent=1))

print(result["text"].strip())
print(f"\nBahasa: {result['language']} · {len(words)} kata · output di {out}/")
