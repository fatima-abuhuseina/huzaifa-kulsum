# Huzaifa & Kulsum — Muslim Card 1 invitation

A mobile-first Next.js invitation built with the supplied Muslim Card 1 artwork and its 48-frame ribbon animation. The opening uses the original frame sequence, with replacement lettering rendered over the artwork. A CSS curtain-opening transition using the first frame of the supplied emerald curtain video reveals the personalized invitation without displaying the sample couple's names.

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

