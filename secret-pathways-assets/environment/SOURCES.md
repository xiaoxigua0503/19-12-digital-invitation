# Exterior environment assets

## hue-dusk-sky-2k-v1.hdr / hue-dusk-sky-4k-v1.hdr

- Original: **The Sky Is On Fire**, Greg Zaal, Poly Haven.
- Asset: https://polyhaven.com/a/the_sky_is_on_fire
- Download: https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/the_sky_is_on_fire_2k.hdr
- Desktop 4K download: https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/the_sky_is_on_fire_4k.hdr
- License: **CC0 1.0**, https://polyhaven.com/license and https://creativecommons.org/publicdomain/zero/1.0/
- Retrieved and license checked: 2026-11-30.
- Original RGBE HDR bytes are retained. Only the upper sky is sampled on the dome; the photographed ground is masked by a low haze horizon. Azimuth and sky exposure are set in `hue-courtyard.js`. It never replaces the architecture, trees, pools or court geometry.
- The HDR source and planar pond reflection remain scene-linear. The final page composite applies the only ACES curve and sRGB display encoding.

## RGBELoader

`../vendor/RGBELoader.js` is the official Three.js **r149** loader, matching the existing runtime. Its ES-module wrapper is adapted to global `THREE`; parser logic is unchanged. MIT license: `../vendor/THREE-LICENSE.txt`.
Source: https://github.com/mrdoob/three.js/blob/r149/examples/jsm/loaders/RGBELoader.js

All other courtyard geometry, bark/leaf/blossom cutout canvases and stone weathering are procedural project code; no external tree or railing model is used.

## Log-HDR WebP derivatives (first-load optimization)

`hue-dusk-log-{1k,2k,4k}-v1.webp` derives from the same CC0 4K HDR above. It stores
`log2(1 + linearRGB × 0.11) / 3` in RGB8, with lossless WebP compression. The sky
shader decodes `exp2(rgb × 3) - 1` **without sRGB texture decoding**. Exposure,
orientation, azimuth, the sky dome and linear pond reflections remain the same;
this is not a flat replacement of the scene. RGB8 quantization introduces a
small precision difference from the original half-float HDR.

Reproduce with `node scripts/encode-sky.mjs` (Python/Pillow required). Initial
1K sky: 118,890 bytes; deferred 2K mobile: 384,100 bytes; deferred 4K desktop:
1,286,608 bytes. The original HDR and RGBELoader stay available as source inputs;
they are no longer fetched by the website. Sky fetch/decode is bounded, and a
failed detail upgrade retains the initial sky rather than blocking the loader.
