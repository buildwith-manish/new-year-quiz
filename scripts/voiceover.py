"""Builds public/voiceover/*.mp3 with Kokoro-82M (Apache-2.0).
pip install kokoro-onnx soundfile   (ffmpeg needed)
Model files: github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Usage: python scripts/voiceover.py <model dir>
"""
import json, pathlib, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

VOICE = 'af_heart'
root = pathlib.Path(__file__).resolve().parent.parent
model = pathlib.Path(sys.argv[1])
tts = Kokoro(str(model / 'kokoro-v1.0.onnx'), str(model / 'voices-v1.0.bin'))
out = root / 'public/voiceover'
out.mkdir(exist_ok=True)

# name: (text, longest it may run in seconds)
lines = {
    'teaser': ("Can you name this movie? The answer's at question thirty-four!", 3.3),
    'hook': ("Guess the movie!", 2.0),
    'round1': ("Easy round!", 1.4),
    'round2': ("Round two. Medium. Seven seconds each.", 2.6),
    'round3': ("Final round. Hard. Ten seconds each!", 2.6),
    'bonus-card': ("Bonus game!", 1.3),
    'bonus1-ask': ("Letter drop! A boy, a guitar, and the Land of the Dead.", 6),
    'bonus2-ask': ("Real or fake? Cloudy with a Chance of Meatballs.", 6),
    'bonus3-ask': ("Finish the title. How to Train Your...", 6),
    'bonus4-ask': ("Unscramble the letters to find the movie.", 6),
    'bonus5-ask': ("Pause now! What you land on is your movie for twenty twenty-seven.", 6),
    'bonus1-answer': ("Coco!", 2.6),
    'bonus2-answer': ("It's real! It came out in two thousand nine.", 2.6),
    'bonus3-answer': ("How to Train Your Dragon!", 2.6),
    'bonus4-answer': ("Aladdin!", 2.6),
    'bonus5-answer': ("Comment your movie!", 2.6),
    'score16': ("How many out of sixteen?", 2.6),
    'score33': ("How many out of thirty-three?", 2.6),
    'outro': ("That's the quiz! What's your score? Tell us in the comments, and subscribe. Happy New Year!", 9),
}
SAY = {'Toy Story 5': 'Toy Story Five', 'Mortal Kombat II': 'Mortal Kombat Two', 'E.T.': 'E. T.',
       'GOAT': 'Goat', 'Zootopia 2': 'Zootopia Two', 'The Devil Wears Prada 2': 'The Devil Wears Prada Two'}
for i, title in enumerate(json.loads((root / 'episodes/movies.json').read_text())[:45], 1):
    lines[f'q{i:02d}'] = (SAY.get(title, title) + '!', 2.6)

for name, (text, limit) in lines.items():
    speed = 1.0
    while True:
        a, sr = tts.create(text, voice=VOICE, speed=speed, lang='en-us')
        loud = np.nonzero(np.abs(a) > 0.01)[0]
        a = a[max(0, loud[0] - sr // 50): loud[-1] + sr // 10]
        if len(a) / sr <= limit or speed >= 1.3:
            break
        speed += 0.05
    a = a * (0.89 / np.abs(a).max())
    with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
        sf.write(wav.name, a, sr)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav.name, '-ar', '48000', '-b:a', '192k', str(out / f'{name}.mp3')], check=True)
    print(f'{name:14} {len(a)/sr:5.2f}/{limit}s speed {speed:.2f}' + ('  TOO LONG' if len(a) / sr > limit else ''))
