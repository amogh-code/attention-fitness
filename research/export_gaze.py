"""Packs the trained network for the page, and the photos and glances for research/scan.mjs."""
import sys, json, numpy as np
net, osie, docs, tmp = sys.argv[1:]
z = np.load(net); d = np.load(osie); SH = [(3, 6, 16), (3, 16, 24), (3, 24, 32), (3, 32, 48), (3, 48, 48), (3, 72, 24), (1, 24, 1)]
layers, out = [], b''
for i, (k, a, b) in enumerate(SH):
    w = z[f'w{i}']; s = np.abs(w).max((0, 1, 2)) / 127; out += np.round(w / s).astype(np.int8).tobytes()
    layers.append(dict(k=k, a=a, b=b, scale=[float(f'{v:.6g}') for v in s], bias=[round(float(v), 5) for v in z[f'b{i}']]))
open(docs + '/gaze.bin', 'wb').write(out); json.dump(dict(layers=layers), open(docs + '/gaze.json', 'w'), separators=(',', ':'))
d['imgs'].tofile(tmp + '/imgs.u8'); z['P'].astype(np.float32).tofile(tmp + '/python_maps.f32')
people = {}
for i, w, k, x, y, t in d['fix']: people.setdefault(int(i), {}).setdefault(int(w), []).append([round(x / 800, 4), round(y / 600, 4), int(t)])
json.dump(dict(test=z['test'].tolist(), people={i: list(v.values()) for i, v in people.items()}), open(tmp + '/people.json', 'w'))
print(len(out), 'weights')
