<a href="https://anticipate218.github.io/lightbound/"><img src="docs/previews/cover.jpg" width="100%" alt="Lightbound · 循光而行 — sunrise over the rooftops of Neon City"></a>

<h1 align="center">Lightbound · 循光而行</h1>

<p align="center">
  <b>Four anime shorts you can scroll through in either direction.</b><br>
  停在喜欢的那一帧，雪还在落，烟花还在开。
</p>

<p align="center">
  <a href="https://anticipate218.github.io/lightbound/"><b>▶ &nbsp; Enter the collection · 进入放映厅</b></a>
  &nbsp;　·　&nbsp; <a href="#framebook-edition--逐帧放映版"><b>Framebook PPTX · 逐帧放映版</b></a>
  &nbsp;　·　&nbsp; <a href="#4k-film--完整影片"><b>4K Film · 完整影片</b></a>
  &nbsp;　·　&nbsp; <a href="#controls">Controls</a>
  &nbsp;　·　&nbsp; <a href="#local-screening">Run locally</a>
</p>

## The films · 四段旅程

<table>
<tr>
<td width="50%">
<a href="https://anticipate218.github.io/lightbound/?film=matsuri"><img src="docs/previews/matsuri.gif" width="100%" alt="Fireworks opening over a quiet river"><br><strong>01　Summer Festival · 夏日祭・花火 ↗</strong></a>
<br><sub>Follow the lanterns down to the river.</sub>
</td>
<td width="50%">
<a href="https://anticipate218.github.io/lightbound/?film=snowtrain"><img src="docs/previews/snowtrain.gif" width="100%" alt="A train crosses a frozen lake beneath the northern lights"><br><strong>02　Snow Country Express · 雪国列车 ↗</strong></a>
<br><sub>Watch the last train slip under the aurora.</sub>
</td>
</tr>
<tr>
<td width="50%">
<a href="https://anticipate218.github.io/lightbound/?film=seaside"><img src="docs/previews/seaside.gif" width="100%" alt="Cycling past a seaside town under summer clouds"><br><strong>03　Seaside Town · 海边小镇 ↗</strong></a>
<br><sub>Coast downhill just ahead of a sunshower.</sub>
</td>
<td width="50%">
<a href="https://anticipate218.github.io/lightbound/?film=neon"><img src="docs/previews/neon.gif" width="100%" alt="A clear umbrella catches reflections from neon signs"><br><strong>04　Neon City · 赛博都市 ↗</strong></a>
<br><sub>Walk through the rain until the skyline turns gold.</sub>
</td>
</tr>
</table>

**Try this:** open *Summer Festival*, jump to the fourth marker, then press <kbd>H</kbd>. Hold still for a moment. The timeline stops, but the sparks keep falling. Scroll backwards to bring the first burst back into the sky.

## Framebook edition · 逐帧放映版

<a href="https://github.com/anticipate218/lightbound/releases/tag/framebook-v1.0"><img src="docs/previews/framebook.jpg" width="100%" alt="Lightbound Framebook Edition — six slides from the 1,287-slide PowerPoint deck"></a>

All four shorts assembled into a single **1,287-slide** PowerPoint flipbook (**1920 × 1080**, ~406 MB): cover, interactive 4-poster index, all **1,284 individual frames** with rendered weather layers and chapter typography, and a closing colophon.

- **Download:** [Lightbound-Framebook.pptx (`framebook-v1.0`)](https://github.com/anticipate218/lightbound/releases/download/framebook-v1.0/Lightbound-Framebook.pptx) · [Release page](https://github.com/anticipate218/lightbound/releases/tag/framebook-v1.0)
- **How to view:** press <kbd>F5</kbd> for fullscreen slideshow. Click any of the four posters on slide 2 to jump to that short, or click the top-left `映 LIGHTBOUND` badge on any frame to return to the index. Use <kbd>←</kbd> <kbd>→</kbd> or the scroll wheel to step frame by frame. Each frame slide carries a 62 ms cut transition for continuous playback (actual auto-advance cadence varies by presentation viewer).

## 4K Film · 完整影片

All four shorts edited into a single **4K (3840 × 2160)**, **30 fps**, **82-second** film with music (~494 MB, H.264 / AAC).

- **Download:** [Lightbound-4K.mp4 (`film-v1.0`)](https://github.com/anticipate218/lightbound/releases/download/film-v1.0/Lightbound-4K.mp4) · [Release page](https://github.com/anticipate218/lightbound/releases/tag/film-v1.0)

## Controls

| Input | Action · 操作 |
| :--- | :--- |
| Scroll, swipe vertically or drag the scene | Move through the film in either direction · 滚动、滑动或拖动画面 |
| Timeline / chapter menu | Scrub to a frame or pick one of five chapters · 拖动进度条或选章 |
| <kbd>Space</kbd> | Play or pause · 播放 / 暂停 |
| <kbd>←</kbd> <kbd>→</kbd> | Jump between chapters, or step through frames when the slider has focus · 切章 / 逐帧 |
| <kbd>H</kbd> / <kbd>F</kbd> | Hide the interface / toggle fullscreen where supported · 纯画面 / 全屏 |
| Film title, top left | Return to the collection · 返回合集 |

Each short runs for **20 seconds** at normal speed. The web edition is silent. The system’s reduced-motion setting disables ambient motion and scroll easing while keeping manual navigation available.

## Local screening

```sh
git clone --depth 1 https://github.com/anticipate218/lightbound.git
cd lightbound
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). On Windows, use `py -3` in place of `python`. No package install, build step or API key is required. Serve over HTTP rather than opening `index.html` directly, so the browser can load modules and fetch frames.

> **Download size:** the two image sets together are about 657 MB. [The live gallery](https://anticipate218.github.io/lightbound/) loads only four poster frames up front. For a slow connection, clone once and play locally.

## How it works · 幕后

- **One playhead.** [cinema.js](cinema.js) maps scrolling, dragging and playback to the same 321 positions. Take over mid-play and the scene stays where you left it.
- **Two canvases.** [reel.js](reel.js) draws the nearest available frame. [weather.js](weather.js) runs on its own clock, using the same crop coordinates for sparks, snow, sunlight and rain. Drops in *Neon City* refract pixels from the scene below.
- **Two resolutions.** The player keeps a small window of decoded images, favors upcoming frames and requests a sharper still after movement settles. The 1920 × 1108 and upscaled 3840 × 2216 sequences share the same frame numbers.

<details>
<summary><b>Remix a scene · 修改一幕</b></summary>

Start with the [festival manifest](films/matsuri/frames/manifest.json). Change the first chapter’s `text`, reload the page and scroll to see where the `at` and `end` fractions place the caption. The English labels and fallback lines live in `cinema.js`.

To replace the opening image, put the same composition in `frames/f_0001.webp` and `uhd/f_0001.webp` under the film directory. Test both a wide screen and a phone. If the subject drifts offscreen, adjust the corresponding `focus` values in `reel.js`. Brush lettering uses a subset font; add glyphs or change the font stack for new titles.

</details>

## Credits & license

[MIT code](LICENSE) &nbsp;·&nbsp; [CC BY 4.0 artwork](docs/CREDITS.md#reuse) &nbsp;·&nbsp; [OFL 1.1 font](type/ma/OFL.txt)

See [art direction, image generation and upscaling credits](docs/CREDITS.md) for sources and attribution.
