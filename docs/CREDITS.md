# Lightbound · Credits & licensing

**Concept, direction, chapter text, interface and implementation** — [anticipate218](https://github.com/anticipate218). The four stories were made for Lightbound. The interaction takes its cue from turning a film reel by hand: the viewer can stop a scene without stopping the weather.

## Artwork

The scene pipeline used [Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo) for keyframes and [Wan2.2](https://github.com/Wan-Video/Wan2.2) for the motion between them. The original 832 × 480 frames were enlarged with [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) (`RealESRGAN_x4plus_anime_6B`) and resampled to two WebP sizes. The 3840-pixel edition is upscaled, not native 4K generation.

Each film joins four 81-frame shots, keeping shared endpoints only once. The cover uses the last shot of *Neon City*. The looping previews sample the browser UI at selected positions; their timing is compressed. The PowerPoint framebook edition (`Lightbound-Framebook.pptx`, distributed via GitHub Releases) renders the same 1,284 frames with deterministic weather layers and chapter titles; its preview image is rendered from the deck. No model weights, third-party movie clips or soundtrack files are included.

## Reuse

- **Code and documentation** — [MIT](../LICENSE).
- **WebP artwork, cover, preview images/GIFs and framebook slides** — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent rights apply. Credit the project, link the license and indicate changes. Suggested attribution: “[Lightbound · 循光而行](https://github.com/anticipate218/lightbound) by anticipate218, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).”
- **Brush lettering** — [Ma Shan Zheng](https://github.com/googlefonts/mashanzheng), © 2018 The Ma Shan Zheng Project Authors. A glyph subset is distributed under the [SIL Open Font License 1.1](../type/ma/OFL.txt). Keep this notice and the license when redistributing the font. Other interface fonts use the device’s system fonts.
