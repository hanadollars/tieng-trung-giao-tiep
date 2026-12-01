#!/usr/bin/env python3
"""Tạo file MP3 phát âm cho "Bé Học Tiếng Trung" bằng edge-tts.

Cách chạy (ở thư mục gốc dự án):
    pip install edge-tts
    python tools/gen_audio.py            # tạo tất cả, bỏ qua file đã có
    python tools/gen_audio.py --jobs 8   # số luồng song song

Kết quả:
    audio/zh/<hash>.mp3   tiếng Trung (giọng mặc định + giọng vai trong hội thoại)
    audio/vi/<hash>.mp3   câu khen tiếng Việt
    audio/index.json      {"zh":{văn bản: hash}, "child":{...}, "man":{...}, "vi":{...}}

hash = md5 8 ký tự của văn bản (giọng mặc định) hoặc của "<vai>|<văn bản>" (giọng vai).
"""
import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
import time

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")

# nhóm -> (giọng, thư mục, tốc độ, cao độ)
VOICES = {
    "zh":    ("zh-CN-XiaoxiaoNeural", "zh", "-10%", "+0Hz"),   # giọng chuẩn + vai phụ nữ
    "child": ("zh-CN-XiaoyiNeural",   "zh", "-5%",  "+0Hz"),   # vai trẻ con
    "man":   ("zh-CN-YunjianNeural",  "zh", "-10%", "+0Hz"),   # vai đàn ông
    "vi":    ("vi-VN-HoaiMyNeural",   "vi", "+0%",  "+12Hz"),  # câu khen tiếng Việt
}
STRIP = re.compile(r'[“”"「」…]')


def h8(group, text):
    key = text if group in ("zh", "vi") else f"{group}|{text}"
    return hashlib.md5(key.encode("utf-8")).hexdigest()[:8]


def load_texts():
    out = subprocess.run(["node", os.path.join(ROOT, "tools", "export_texts.js")],
                         capture_output=True, check=True, cwd=ROOT)
    return json.loads(out.stdout.decode("utf-8"))


async def synth(group, text, path, retries=5):
    voice, _, rate, pitch = VOICES[group]
    spoken = STRIP.sub("", text).strip() or text
    tmp = path + ".part"
    for attempt in range(1, retries + 1):
        try:
            await edge_tts.Communicate(spoken, voice, rate=rate, pitch=pitch).save(tmp)
            if os.path.getsize(tmp) < 500:
                raise RuntimeError("file quá nhỏ")
            os.replace(tmp, path)
            return True
        except Exception as e:  # lỗi mạng / máy chủ bận -> chờ rồi thử lại
            if os.path.exists(tmp):
                os.remove(tmp)
            if attempt == retries:
                print(f"\n  ✖ {group} «{text}»: {e}", file=sys.stderr)
                return False
            await asyncio.sleep(1.5 * attempt)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--jobs", type=int, default=8)
    args = ap.parse_args()

    texts = load_texts()
    index = {g: {} for g in VOICES}
    todo = []
    for group in VOICES:
        folder = os.path.join(AUDIO, VOICES[group][1])
        os.makedirs(folder, exist_ok=True)
        for t in texts.get(group, []):
            h = h8(group, t)
            index[group][t] = h
            p = os.path.join(folder, h + ".mp3")
            if not os.path.exists(p):
                todo.append((group, t, p))

    total = sum(len(v) for v in index.values())
    print(f"Tổng {total} mục, cần tạo {len(todo)} file ({args.jobs} luồng)…")
    sem = asyncio.Semaphore(args.jobs)
    done = fail = 0
    t0 = time.time()

    async def worker(item):
        nonlocal done, fail
        async with sem:
            ok = await synth(*item)
        done += 1
        fail += not ok
        if done % 50 == 0 or done == len(todo):
            el = time.time() - t0
            eta = el / done * (len(todo) - done)
            print(f"\r  {done}/{len(todo)}  lỗi: {fail}  còn ~{eta/60:.1f} phút   ", end="", flush=True)

    await asyncio.gather(*(worker(x) for x in todo))
    if todo:
        print()

    # Chỉ ghi vào index những file thực sự có
    for group in VOICES:
        folder = os.path.join(AUDIO, VOICES[group][1])
        index[group] = {t: h for t, h in index[group].items()
                        if os.path.exists(os.path.join(folder, h + ".mp3"))}
    with open(os.path.join(AUDIO, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))

    have = sum(len(v) for v in index.values())
    print(f"Xong: {have}/{total} mục có MP3." + (f" {total - have} mục lỗi — chạy lại script để thử tiếp." if have < total else ""))


if __name__ == "__main__":
    if sys.platform == "win32":
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    asyncio.run(main())
