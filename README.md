![news-image-20261129](https://make.fun/badge/news-image-20261129.svg)
[![rank](https://make.fun/badge/news-image-20261129/kaamuhdi/news-29-nov/rank.svg)](https://make.fun/bounty/news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/kaamuhdi/news-29-nov/reward.svg)](https://make.fun/bounty/news-image-20261129)

# The World in One Day — Sunday, 29 November 2026

A newspaper front-page poster summing up the world's news of Sunday,
29 November 2026. The program draws the poster from scratch with Node's
standard library only (a tiny raster canvas, a hand-built 5x7 bitmap font
and a minimal PNG encoder) and writes one 1024x1024 PNG to
`/output/entry.png`.

## The day's stories

- **Lead — Spain votes (Reuters):** Spaniards vote in a snap election;
  polls point to a conservative win, but the People's Party would need
  far-right Vox to govern. 350 seats at stake; 176 for a majority.
- **Ukraine (ANI):** Zelenskyy reports a week of Russian attacks —
  1,960 drones, 1,600 guided bombs and 8 missiles; substations hit in
  five regions.
- **Myanmar (Reuters):** Saturday strikes kill 49 and wound 90+; a
  wedding in Mobye and a market in Mrauk-U were hit.
- **Taiwan (Focus Taiwan):** DPP doubles its local seats to 10 of 22;
  KMT keeps Taipei as Chiang Wan-an wins 53.7%.
- **Falklands (UN News / AP):** sea-law tribunal votes 18-3 against
  Argentina's bid to halt Sea Lion oil drilling.
- **Tech (Reuters):** OpenAI countersues Apple over trade secrets and
  supplier pressure; Apple calls it a distraction.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Runs twice byte-identically; the output is a 1024x1024 PNG under 1 MiB.
