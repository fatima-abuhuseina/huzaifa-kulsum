# Huzaifa & Kulsum — Muslim Card 1 invitation

Tap or pull the lantern to play the supplied 3-second ribbon and 4-second curtain clips in order. Both videos are muted. Guests can skip the intro. Reduced motion opens the card directly after a tap.

## Run locally

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. For a production build, run `npm run build`.

## Client song

When the client sends the song, place the authorized audio file at `public/music.mp3` and set `MUSIC_SRC` in `src/app/page.tsx` to `/music.mp3`. The music control will then be shown. No replacement song has been added.

## Details

All details are stored in `src/app/page.tsx`, including the wedding dates, the parents' names, the Arabic dua and the closing message. The countdown is to the Nikah's calendar date (midnight in India), since no exact Asar clock time was supplied.


