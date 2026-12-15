# Speech-to-text check of every voice line with Whisper base.en (ONNX, sherpa-onnx), for machines where
# core/tts/asr_check.py can't reach huggingface.co. usage: python asr_check.py <model_dir> [lines.json] [voices_dir]
import sys, json, re, os
import numpy as np, soundfile as sf, sherpa_onnx
md = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
lines = json.load(open(sys.argv[2] if len(sys.argv) > 2 else f'{here}/tts/lines.json'))
vd = sys.argv[3] if len(sys.argv) > 3 else f'{here}/voices'
rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{md}/base.en-encoder.int8.onnx', decoder=f'{md}/base.en-decoder.int8.onnx', tokens=f'{md}/base.en-tokens.txt', language='en', task='transcribe')
NUM = {'zero':0,'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'eleven':11,'twelve':12,'thirteen':13,'fourteen':14,'fifteen':15,'sixteen':16,'seventeen':17,'eighteen':18,'nineteen':19,'twenty':20,'thirty':30,'forty':40,'fifty':50,'sixty':60,'seventy':70,'eighty':80,'ninety':90}
def norm(s):
    s = s.lower().replace('km/h', 'kilometres an hour').replace('é', 'e').replace('-', ' ').replace('kilometers', 'kilometres').replace('counter clockwise', 'counterclockwise')
    s = s.replace("'", '').replace('’', '').replace('+', ' plus ').replace('−', ' minus ')
    s = re.sub(r'(?<![a-z])([a-z]) (?=[a-z](?![a-z]))', r'\1', s)          # spelled letters: "u t c" → "utc", "a m" → "am"
    s = re.sub(r'(?<![a-z])([a-z]) (?=[a-z](?![a-z]))', r'\1', s)
    s = re.sub(r'(\d)s\b', r'\1', s); s = re.sub(r'(\d)([a-z])', r'\1 \2', s)
    w = re.sub(r"[^a-z0-9 ]", ' ', s).split()
    out = []
    for x in w:  # numbers as their words → digits are compared loosely: drop number words and digits alike
        if x in NUM or x in ('hundred', 'hundreds', 'thousand', 'million', 'and', 'point', 'plus', 'minus') or re.fullmatch(r'\d+s?', x) or x.replace(',', '').replace('.', '').isdigit(): continue
        out.append(x)
    return out
bad = 0
for l in lines:
    a, sr = sf.read(f"{vd}/{l['id']}.wav", dtype='float32')
    st = rec.create_stream(); st.accept_waveform(sr, a); rec.decode_stream(st)
    heard = st.result.text.strip(); exp = l.get('asr', l['text'])
    ok = norm(heard) == norm(exp)
    bad += not ok
    print(('ok  ' if ok else 'BAD '), l['id'], '|', heard)
print('mismatches:', bad); sys.exit(1 if bad else 0)
