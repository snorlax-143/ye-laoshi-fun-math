"""Encode reviewed qinqin WAVs into individual, portable MP3 clips."""
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('script', type=Path)
    parser.add_argument('wav', type=Path)
    args = parser.parse_args()
    script = json.loads(args.script.read_text(encoding='utf-8-sig'))
    dest = Path(__file__).resolve().parents[1] / 'app' / 'voice'
    dest.mkdir(exist_ok=True)

    def encode(key):
        if not re.fullmatch('[0-9a-f]{16}', key):
            raise ValueError(key)
        src = args.wav / (key + '.wav')
        out = dest / (key + '.mp3')
        if out.exists() and out.stat().st_mtime_ns >= src.stat().st_mtime_ns:
            return
        tmp = out.with_suffix('.part.mp3')
        subprocess.run([
            'ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', str(src),
            '-map_metadata', '-1', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame',
            '-b:a', '48k', '-threads', '1', str(tmp),
        ], check=True)
        tmp.replace(out)

    with ThreadPoolExecutor(max_workers=6) as pool:
        for _ in pool.map(encode, script):
            pass
    print(f'{len(script)} clips in {dest}')


if __name__ == '__main__':
    main()
