"""Trains the small picture model used in "Point a thousand eyes".

Input: OSIE eye tracking (Xu et al. 2014), 700 photos, 15 viewers each, packed by prep_gaze.py.
560 photos train (60 of them choose the stopping point), 140 are never seen until the final score.
"""
import sys, json, numpy as np, jax, jax.numpy as jnp, optax
from scipy.ndimage import gaussian_filter
SRC, OUT = sys.argv[1], sys.argv[2]
d = np.load(SRC); imgs = d['imgs'].astype(np.float32) / 255; fix = d['fix']
rng = np.random.default_rng(7); order = rng.permutation(700)
test, val, train = order[:140], order[140:200], order[200:]
H, W = 24, 32
def target(i):
    r = fix[(fix[:, 0] == i) & (fix[:, 2] > 0)]          # the first fixation starts at the centre for everyone
    m = np.zeros((H, W), np.float32)
    x = np.clip((r[:, 3] / 800 * W).astype(int), 0, W - 1); y = np.clip((r[:, 4] / 600 * H).astype(int), 0, H - 1)
    np.add.at(m, (y, x), 1); m = gaussian_filter(m, .85); return m / m.sum()
T = np.stack([target(i) for i in range(700)])
prior = T[train].mean(0); prior = gaussian_filter(prior, 1.2); prior /= prior.sum()
def coords(h, w):
    y, x = np.meshgrid((np.arange(h) + .5) / h * 2 - 1, (np.arange(w) + .5) / w * 2 - 1, indexing='ij')
    return np.stack([x * x, y, y * y], -1).astype(np.float32)
C = coords(96, 128)
SH = [(3, 6, 16), (3, 16, 24), (3, 24, 32), (3, 32, 48), (3, 48, 48), (3, 72, 24), (1, 24, 1)]
def init(k):
    out = []
    for i, (s, a, b) in enumerate(SH):
        k, q = jax.random.split(k); sc = np.sqrt(2 / (s * s * a)) * (.1 if i == len(SH) - 1 else 1)
        out.append([jax.random.normal(q, (s, s, a, b)) * sc, jnp.zeros(b)])
    return out
def conv(x, p, stride=1, dil=1):
    k = p[0].shape[0]; e = (k // 2) * dil
    return jax.lax.conv_general_dilated(x, p[0], (stride,) * 2, [(e, e)] * 2, rhs_dilation=(dil,) * 2, dimension_numbers=('NHWC', 'HWIO', 'NHWC')) + p[1]
R = jax.nn.relu
def net(p, x, key=None):
    a = R(conv(x, p[0], 2)); b = R(conv(a, p[1], 2)); c = R(conv(b, p[2], 2)); c = R(conv(c, p[3], 1, 2)); c = R(conv(c, p[4], 1, 4)) + c
    if key is not None: c = c * jax.random.bernoulli(key, .6, (c.shape[0], 1, 1, c.shape[3])) / .6
    c = jnp.repeat(jnp.repeat(c, 2, 1), 2, 2)
    return conv(R(conv(jnp.concatenate([b, c], -1), p[5])), p[6])[..., 0]
def nll(p, x, t, key=None):
    z = net(p, x, key).reshape(x.shape[0], -1); return -(t.reshape(x.shape[0], -1) * jax.nn.log_softmax(z)).sum(1).mean()
def pack(X): return np.concatenate([(X - .45) * 2, np.broadcast_to(C, X.shape[:3] + (3,))], -1)
PTS = [fix[(fix[:, 0] == i) & (fix[:, 2] > 0)][:, 3:5] / [800, 600] for i in range(700)]
def batch(ix):
    X = np.empty((len(ix), 96, 128, 3), np.float32); Y = np.empty((len(ix), H, W), np.float32); Q = np.empty_like(X)
    for j, i in enumerate(ix):                            # a random crop, with everyone's glances cropped to match
        z = rng.uniform(.6, 1); ox, oy = rng.uniform(0, 1 - z, 2)
        gy = np.clip(((oy + (np.arange(96) + .5) / 96 * z) * 96).astype(int), 0, 95); gx = np.clip(((ox + (np.arange(128) + .5) / 128 * z) * 128).astype(int), 0, 127)
        X[j] = imgs[i][gy][:, gx]; Q[j] = C[gy][:, gx]
        q = (PTS[i] - [ox, oy]) / z; q = q[((q > 0) & (q < 1)).all(1)]; m = np.full((H, W), 1e-4, np.float32)
        np.add.at(m, ((q[:, 1] * H).astype(int), (q[:, 0] * W).astype(int)), 1); m = gaussian_filter(m, .85 / z); Y[j] = m / m.sum()
        if rng.random() < .5: X[j] = X[j, :, ::-1]; Y[j] = Y[j, :, ::-1]; Q[j] = Q[j, :, ::-1]
        if rng.random() < .3: X[j] = X[j].mean(-1, keepdims=True) * .7 + X[j] * .3
        X[j] = np.clip((X[j] - .5) * rng.uniform(.75, 1.25) + .5 + rng.uniform(-.1, .1, 3), 0, 1)
    return np.concatenate([(X - .45) * 2, Q], -1), Y
STEPS = 5000
def fit(seed):
    opt = optax.adamw(optax.warmup_cosine_decay_schedule(0, 2.5e-3, 200, STEPS, 1e-5), weight_decay=6e-2)
    p = init(jax.random.PRNGKey(seed)); slow = p; s = opt.init(p); key = jax.random.PRNGKey(seed + 1)
    @jax.jit
    def step(p, s, x, y, k):
        l, g = jax.value_and_grad(nll)(p, x, y, k); u, s = opt.update(g, s, p); return optax.apply_updates(p, u), s, l
    ev = jax.jit(nll); best = (9e9, p); vx = pack(imgs[val])
    for i in range(STEPS):
        key, k = jax.random.split(key); x, y = batch(rng.choice(train, 24, replace=False)); p, s, l = step(p, s, x, y, k); r = min(.996, i / (i + 50)); slow = jax.tree.map(lambda a, b: a * r + b * (1 - r), slow, p)
        if i % 250 == 249:
            v = float(ev(slow, vx, T[val]))
            if v < best[0]: best = (v, slow)
            if i % 500 == 499: print(i + 1, float(l), v, flush=True)
    return best
def auc(sal, i, who=None):
    r = fix[(fix[:, 0] == i) & (fix[:, 2] > 0)]
    if who is not None: r = r[r[:, 1] == who]
    x = np.clip((r[:, 3] / 800 * W).astype(int), 0, W - 1); y = np.clip((r[:, 4] / 600 * H).astype(int), 0, H - 1)
    pos = sal[y, x]; allv = np.sort(sal.ravel()); lo = np.searchsorted(allv, pos, 'left'); hi = np.searchsorted(allv, pos, 'right')
    return ((lo + hi) / 2 / allv.size).mean(), ((pos - sal.mean()) / sal.std()).mean()
v, p = fit(3); P = np.asarray(jax.nn.softmax(net(p, pack(imgs[test])).reshape(140, -1))).reshape(140, H, W)
print('val', v, 'test nll', float(nll(p, pack(imgs[test]), T[test])), 'centre nll', float(-(T[test] * np.log(prior)).sum((1, 2)).mean()))
res = {}
res['model'] = np.mean([auc(P[j], i) for j, i in enumerate(test)], 0).round(3).tolist()
res['centre'] = np.mean([auc(prior, i) for i in test], 0).round(3).tolist()
def others(i, w):
    r = fix[(fix[:, 0] == i) & (fix[:, 2] > 0) & (fix[:, 1] != w)]; m = np.zeros((H, W))
    np.add.at(m, (np.clip((r[:, 4] / 600 * H).astype(int), 0, H - 1), np.clip((r[:, 3] / 800 * W).astype(int), 0, W - 1)), 1)
    m = gaussian_filter(m, 1.0); return m / m.sum() * .97 + prior * .03
res['other_people'] = np.nanmean([auc(others(i, w), i, w) for i in test for w in range(15) if ((fix[:, 0] == i) & (fix[:, 1] == w) & (fix[:, 2] > 0)).any()], 0).round(3).tolist()
print('AUC, NSS', res)
np.savez(OUT, test=test, P=P, prior=prior, **{f'w{i}': np.asarray(a[0]) for i, a in enumerate(p)}, **{f'b{i}': np.asarray(a[1]) for i, a in enumerate(p)})
json.dump(res, open(OUT + '.json', 'w'))
