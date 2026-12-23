# Attention Fitness

**[Follow the pea.](https://amogh-code.github.io/attention-fitness/)** Five magic tricks played on your own attention.

[Play](https://amogh-code.github.io/attention-fitness/play.html) · [How it works](https://amogh-code.github.io/attention-fitness/how.html)

![Three cups and a pea](docs/pictures/share.png)

Built by Amogh Sai Krishnan. [All my cool projects](https://amogh-code.github.io/)

## Run it

```
npm install
npm run build
npm test
npm start
```

`src/engine.js` holds all the maths and has no dependencies. `docs/` is the site.

## How well does the crowd match real people?

`research/` trains and scores the picture network on the OSIE eye-tracking set. 560 photos train it. The other 140 are never seen until the end.

| On 140 unseen photos | AUC | NSS |
|---|---|---|
| Always guess the middle | 0.727 | 0.80 |
| This network, 61,368 numbers | 0.855 | 1.94 |
| Other real people | 0.930 | 3.46 |

For a ring placed on those photos, the simulated share of people who looked inside within 3 seconds correlates 0.66 with the real share and is off by 22 points in 100 on average. It runs 10 points too high. One half of the real viewers predicts the other half at 0.87, off by 13 points.

To repeat it: `prep_gaze.py`, `train_gaze.py`, `export_gaze.py`, then `node research/scan.mjs <folder>`.

## Credits

- Eye tracking: [OSIE](https://github.com/NUS-VIP/predicting-human-gaze-beyond-pixels), copyright 2014 NUS VIP Lab, MIT licence. No photos from it are included.
- Two answers at once: summary numbers from [Self-Regulation Ontology](https://github.com/IanEisenberg/Self_Regulation_Ontology).
- Pictures: views cut from [Poly Haven](https://polyhaven.com/) panoramas (Pretville Street, Museum of Ethnography, Hall of Mammals), CC0.
- Type: Oi and Libre Franklin, SIL Open Font License.
