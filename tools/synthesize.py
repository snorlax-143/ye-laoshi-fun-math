"""Batch synthesis for the installed local GPT-SoVITS V2ProPlus qinqin profile.

Input is a JSON object mapping clip ids to spoken Chinese. No model, reference
recording or uncompressed intermediate needs to be shipped with the game.
"""
import argparse
import contextlib
import os
from pathlib import Path
import sys
import time
import json
import re

import numpy as np
import soundfile as sf
import torch


def load_voice(helper):
    sys.path.insert(0, str(helper.resolve().parent))
    from infer_local import DEFAULT_REPO, profile_defaults

    repo = DEFAULT_REPO
    profile = profile_defaults(repo, 'qinqin')
    # Some installations keep only the original qinqin lesson slices.
    if not Path(profile['ref']).is_file():
        manifest = repo / 'datasets' / 'qinqin_asr' / 'qinqin_slicer.list'
        if manifest.is_file():
            def words(text):
                return re.sub(r'[^\u4e00-\u9fff]', '', text)
            for row in manifest.read_text(encoding='utf-8-sig').splitlines():
                source, _, _, caption = row.split('|', 3)
                if words(caption) == words(profile['prompt']):
                    candidate = repo / 'datasets' / 'qinqin_slicer' / Path(source).name
                    if candidate.is_file():
                        profile['ref'] = str(candidate)
                        break
    os.chdir(repo)
    sys.path.insert(0, str(repo))
    from GPT_SoVITS.TTS_infer_pack.TTS import TTS, TTS_Config

    models = repo / 'GPT_SoVITS' / 'pretrained_models'
    device = 'cuda' if torch.cuda.is_available() else 'cpu'
    config = TTS_Config({'custom': {
        'device': device, 'is_half': False, 'version': 'v2ProPlus',
        't2s_weights_path': profile['gpt'], 'vits_weights_path': profile['sovits'],
        'bert_base_path': str(models / 'chinese-roberta-wwm-ext-large'),
        'cnhuhbert_base_path': str(models / 'chinese-hubert-base'),
    }})

    # Keep the model loaded. Capture individual waveforms before the usual
    # concatenation, retaining the exact order without splitting on silence.
    class ClipTTS(TTS):
        def audio_postprocess(self, audio, sr, batch_index_list, speed_factor,
                              split_bucket, fragment_interval, super_sampling):
            assert not split_bucket and not super_sampling
            return sr, [clip.float().cpu().numpy() for batch in audio for clip in batch]

    return ClipTTS(config), profile


def finish(samples, sr):
    if not np.isfinite(samples).all() or np.max(np.abs(samples)) < .007:
        raise ValueError('Empty or invalid waveform')
    # Trim only leading / trailing silence and leave a short natural release.
    mask = np.flatnonzero(np.abs(samples) > .007)
    samples = samples[max(0, mask[0]-int(.075*sr)):mask[-1]+int(.12*sr)].copy()
    gain = min(.9 / np.max(np.abs(samples)), .11 / np.sqrt(np.mean(samples**2)))
    samples *= gain
    fade = np.linspace(0, 1, min(len(samples)//2, sr//150))
    samples[:len(fade)] *= fade
    samples[-len(fade):] *= fade[::-1]
    return samples


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('script', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--helper', type=Path, default=Path.home()/'.codex/skills/gpt-sovits-inference/scripts/infer_local.py')
    parser.add_argument('--batch', type=int, default=16)
    parser.add_argument('--ref-audio', type=Path, help='Local copy of the qinqin reference WAV')
    parser.add_argument('--seed', type=int, default=226)
    args = parser.parse_args()
    if args.ref_audio:
        args.ref_audio = args.ref_audio.resolve(strict=True)
    script = json.loads(args.script.read_text(encoding='utf-8-sig'))
    dest = args.output.resolve()
    dest.mkdir(parents=True, exist_ok=True)
    jobs = []
    for key, line in script.items():
        if not re.fullmatch(r'[a-z0-9-]+', key) or '\n' in line or len(line) < 5:
            raise ValueError((key, line))
        if not (dest / (key+'.wav')).exists():
            jobs.append((key, line))
    jobs.sort(key=lambda x: len(x[1]))
    if not jobs:
        print('No missing clips')
        return
    print('Loading qinqin for', len(jobs), 'lines', flush=True)
    with open(os.devnull, 'w') as quiet:
        with contextlib.redirect_stdout(quiet):
            tts, profile = load_voice(args.helper)
        if args.ref_audio:
            profile['ref'] = str(args.ref_audio)
        failed = []
        start = time.perf_counter()
        for pos in range(0, len(jobs), args.batch):
            group = jobs[pos:pos+args.batch]
            inputs = {
                'text': '\n'.join(t for _, t in group), 'text_lang': 'zh',
                'prompt_text': profile['prompt'], 'prompt_lang': 'zh',
                'ref_audio_path': profile['ref'], 'text_split_method': 'cut0',
                'split_bucket': False, 'batch_size': min(args.batch, 16),
                'parallel_infer': True, 'top_k': 10, 'top_p': 1.,
                'temperature': .88, 'repetition_penalty': 1.35,
                # Independent decoder calls prevent neighboring clips from leaking.
                'speed_factor': 1.02, 'seed': args.seed + pos, 'fragment_interval': 0,
            }
            with contextlib.redirect_stdout(quiet), contextlib.redirect_stderr(quiet):
                results = list(tts.run(inputs))
            sr, clips = results[-1]
            if sr != 32000 or len(clips) != len(group):
                raise RuntimeError(f'Unexpected batch for {pos}: {len(clips)} / {len(group)}, {sr} Hz')
            for (key, text), samples in zip(group, clips):
                try:
                    samples = finish(samples, sr)
                except ValueError:
                    print('Invalid audio', key, text, len(samples), flush=True)
                    failed.append(key)
                    continue
                temp = dest / (key+'.part.wav')
                sf.write(temp, samples, sr, subtype='PCM_16')
                temp.replace(dest/(key+'.wav'))
            print(f'{pos+len(group)}/{len(jobs)}, {time.perf_counter()-start:.1f}s', flush=True)
        if failed:
            raise ValueError(f'Rerun to synthesize {len(failed)} missing clips with a new seed')


if __name__ == '__main__':
    main()
