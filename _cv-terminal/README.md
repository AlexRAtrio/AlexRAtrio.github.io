# Terminal-style CV (experiment)

A one-column, ATS-friendly CV styled like the site. Not linked from the site.

- `cv.html`: header over the Sentinel-2 image of Rome (`strip.jpg`).
- `cv-plain.html`: same CV with a plain dark header.
- Output: `assets/pdf/cv-variants/`.

Build: `CHROME=/path/to/chrome node build.js` (needs `playwright`).
Fonts: Inter and JetBrains Mono (SIL OFL). Logos: Mistral AI and NASA from simple-icons; ESA wordmark SVG.
The folder starts with `_`, so Jekyll does not publish it.
