# Floor Set

Mobile-first gym logger with the TalktoFit 3D exercise player. Built for a Pixel phone in portrait: today's **Shoulders, Arms & Chest** session is on the home screen, with a library of 680 lifts and a workout builder.

## Run

```bash
npm install
npm run dev
```

Open the local URL on a phone-sized viewport (390×844). On Chrome for Android, use **Install app** / **Add to Home screen** for a standalone full-screen launch. Production:

```bash
npm run build
npm run preview
```

## 3D assets

The TalktoFit `data/` folder is about 300 MB. Floor Set vendors the MIT player (`src/player`) and `catalog.json`, then loads clips, rigs, skins, and equipment from:

`https://cihataykas.github.io/talktofit-3d-exercises`

GitHub Pages serves that tree at the site root with `Access-Control-Allow-Origin: *`. Override with `VITE_EXERCISE_DATA` if you host the files yourself.

## Credits

- Player, catalog, and body models: [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) by Mustafa Cihat Aykaş, MIT. See `LICENSE-TALKTOFIT.txt`.
- Gym machines and benches: [gym3d](https://github.com/devteamdrew/gym3d) by devteamdrew, MIT. See `LICENSE-GYM3D.txt`.
