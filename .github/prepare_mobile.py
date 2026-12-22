"""Build the Pages copy from the verified release, without checking videos into Git."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib, json, os, shutil, subprocess, tempfile

# SHA-256 of the published 288p release files, in episode order.
DIGESTS = [
    '47b196c74f8cc8674dc9fde69715e9dba4dd62bed1f009c2ff8de1320ecfd1e6',
    '7bfd0c0c7b682983ae1f113315b8f7dc49887b2f873961d14b162a52ab418dc3',
    '8c68a324f17e815adfb0d90362c01d8f430d69020eb93274d2d5388f6651c5d2',
    '3b73e431770f94e839fe1280d43883c97b9f4b935bc4a1ca7a0ca619a2b5035d',
    '8f279bdc14c75f9a25f19e1f76feac3467fc6c301b53904c2a60121ba266b9af',
    '19e1d9d43b1e9522f526b389413b938d9af1c879240d98f96d413cf18ab47045',
    '8cf71aad35d2e1fe0c9ae66ec4c8170efa6c7bca277c35723c03138b451c966e',
    '88826a9b5a7325341d21feb05637ccfb3ce869a14eaf8b59d5ab06da533724b7',
    'f5905f9d2f531f1d1533e2af5df2fc001821ab7252ef0c876e6d0428f69ab4ee',
    'dffd43e2f978fdcba6f2bf5b18139e783fa7c943c6cfe64d118617c5ab463ab7',
    '3531fe8fad162b7a9ef2fa8a0ac815d45f9f63e5084dff5a580d2a561e0e9dff',
    'eb2a16b1eee2cf6633751b3f0d1dd39460dfdc0444ba671a053ef0e72b727f53',
    '66e6c5bd75aa6774e7b34d9feea49d2961228a6b0c66bf274cd095708964b776',
    'bbb31280f5260128209c37daf49e352e010a456cec5284637d9de1df7297e416',
    '189041bea364a88db712b869682188be82519c47798b126631c9ac5993d9bd2e',
    '30f2302d1b83897672fff2edd689272210a7f530ab0f07fac7a78e399c9ea457',
    '0ad3eea41f8e76c97dbc49b16eeb9629d2ac9129e8f92454f9805c79c31e840e',
    'bea426462e871aabd59c47c999eb2128d435f9c24f999ff9d055f281fddf43d4',
    '5fc22b91ce33eb9f7f5532230c8ac32126f5eed1c77d6a3af666026fc688b590',
]
BASE = 'https://github.com/CesarComando/krepost/releases/download/film-19/'
OUT = Path('_site/film/mobile-v1')


def prepare(episode):
    name = f'{episode}-mobile.mp4'
    with tempfile.TemporaryDirectory() as work:
        source = Path(work) / name
        local = os.environ.get('FILM_LOCAL_RELEASE')
        if local:
            shutil.copyfile(Path(local) / name, source)
        else:
            subprocess.run(['curl', '--fail', '--location', '--silent', '--show-error',
                            '--proto', '=https', '--connect-timeout', '8', '--max-time', '45',
                            '--retry', '1', '-o', str(source), BASE + name], check=True)
        if hashlib.sha256(source.read_bytes()).hexdigest() != DIGESTS[episode-1]:
            raise ValueError(f'Checksum mismatch for {name}')
        packed = Path(work) / 'packed.mp4'
        use = source
        if shutil.which('ffmpeg') and shutil.which('ffprobe'):
            try:
                subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(source),
                                '-c', 'copy', '-movflags', '+faststart', '-chunk_duration',
                                '500000', str(packed)], check=True, timeout=30)
                def tracks(p):
                    info = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                        'stream=codec_name,nb_frames,duration', '-of', 'json', str(p)], timeout=15)
                    return [(v['codec_name'], v['nb_frames'], float(v['duration']))
                            for v in json.loads(info)['streams']]
                # Different FFmpeg versions can round the duration of the last AAC packet
                # differently. Require the exact same compressed streams and frame counts.
                def streams(p):
                    return subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(p),
                        '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy', '-f', 'streamhash',
                        '-hash', 'sha256', '-'], timeout=20)
                before, after = tracks(source), tracks(packed)
                valid = len(before) == len(after) == 2 and all(
                    a[:2] == b[:2] and abs(a[2] - b[2]) < 0.04 for a,b in zip(before, after))
                if valid and packed.stat().st_size < source.stat().st_size and streams(source) == streams(packed):
                    use = packed
                else:
                    print(f'::warning::Using verified source for {name}: {before} vs {after}')
            except (subprocess.SubprocessError, KeyError, ValueError) as e:
                print(f'::warning::Using verified release bytes for {name}: {e}')
        shutil.copyfile(use, OUT / name)
        print(f'{name} {use.stat().st_size} bytes')
        return episode


def safe_prepare(n):
    try:
        return prepare(n)
    except (OSError, ValueError, subprocess.SubprocessError) as e:
        (OUT / f'{n}-mobile.mp4').unlink(missing_ok=True)
        print(f'::warning::Episode {n} will use the fallback origin: {e}')
        return None


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        done = list(filter(None, pool.map(safe_prepare, range(1, len(DIGESTS)+1))))
    print(f'{len(done)}/{len(DIGESTS)} mobile videos prepared')
    if len(done) != 19:
        raise SystemExit(1)

