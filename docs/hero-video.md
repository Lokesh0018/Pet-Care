# Cinematic hero video

The first section of the home page (`src/components/hero/CinematicPetHero.tsx`) plays a background video of a golden retriever. This note covers how the files are made and how playback works.

## Source

`Golden_Retriever_in_pet_studio_12ee65fc_1080p_gwr_video_mvp.mp4` is H.264 High at 1920×1080, 24 fps, 10.0 s (240 frames), with full-range `yuvj420p` BT.709 colour and an AAC audio track (dropped). The source file is not committed (`/*.mp4` is in `.gitignore`).

## Generated files (`public/video/`)

| File | What | Size |
| --- | --- | --- |
| `pet-hero-intro.webm` | Full clip 0 s → end, 1920×1080 | 2.2 MB |
| `pet-hero-loop.webm` | 5 s → end, then end → 5 s reversed, 1920×1080 | 2.2 MB |
| `pet-hero-intro-mobile.webm` | Intro, 4:5 crop centred on the dog, 720×900 | 1.1 MB |
| `pet-hero-loop-mobile.webm` | Loop, 4:5 crop, 720×900 | 1.3 MB |
| `*.mp4` (same four names) | H.264 fallbacks for browsers without VP9 WebM | 1.3–2.8 MB |
| `pet-hero-poster[-mobile].webp` | First frame, shown while the intro loads (preloaded in `index.html`) | 19–43 KB |
| `pet-hero-still[-mobile].webp` | Last frame, for reduced motion and blocked autoplay | 41–69 KB |

Rebuild everything with:

```bash
bash scripts/encode-hero-video.sh path/to/source.mp4 public/video
```

### Encoding settings

- **VP9:** `libvpx-vp9`, two-pass constant quality `-crf 31` (desktop) or `32` (mobile), `-b:v 0`, `-deadline good -cpu-used 2`, `-row-mt 1 -tile-columns 2`, `-g 48`, `-auto-alt-ref 1 -lag-in-frames 25`, no audio.
- **Colour:** converted from full range to limited range with BT.709 tags, so every browser shows the same colours (and the posters match the video).
- **Frame rate:** kept at 24 fps; no frames are dropped or duplicated by the conversion.
- **Loop keyframe:** a forced keyframe at 5 s in the loop file makes the first seek instant.
- **MP4 fallbacks:** `libx264 -crf 24 -preset slow`, `+faststart`.

### Loop construction

```
[0:v]trim=start=5,setpts=PTS-STARTPTS,<scale>,split=2[f][r];
[r]trim=start_frame=1:end_frame=119,setpts=PTS-STARTPTS,reverse,setpts=PTS-STARTPTS[b];
[f][b]concat=n=2:v=1:a=0,fps=24[v]
```

- **Forward half:** source frames 120–239 (5 s → end, 120 frames).
- **Reverse half:** frames 238 → 121 (118 frames). The reversed copy drops its first and last frame, so neither the turnaround at the end nor the wrap back to 5 s shows a frame twice.
- **Total:** 238 frames, 9.917 s.
- **Check:** the boundary frames were compared against the source (PSNR 47–49 dB against the matching source frame, versus 29–36 dB against a wrong one).

## Playback sequence

1. **Intro** plays 0 s → end once.
2. When it ends, the **loop** file takes over at 5.0 s into the file, which is its turnaround frame (source frame 238, the one right after the intro's last frame). So the hand-over has no jump.
3. From there it plays end → 5 s → end → 5 s … using the native `loop` attribute.

The 0–5 s part of the clip never plays again.

> Starting the loop at its turnaround rather than at its first frame is deliberate: starting at the first frame would cut from the end of the intro straight back to the 5 s frame, a visible jump. To change this, edit `video.loopEntry` in `src/data/cinematicHero.ts` (0 = start of the loop file).

## Controller (`src/components/hero/HeroVideo.tsx`)

- **Two stacked `<video>` elements.** The intro is on top; the loop sits underneath. Each lists a WebM source first and the MP4 fallback second. Both are muted, `playsInline` and hidden from assistive technology (the video is decorative).
- **Loading order.** The loop file is only downloaded once the intro is playing. It is then parked on its entry frame (`seeked`).
- **Hand-over.** On the intro's `ended` event the loop starts. The intro fades out over 150 ms only after the loop's `play()` resolves, so the screen never shows black.
- **No restarts.** The playback phase is kept in a ref, so re-renders and React StrictMode double-mounts can't restart the intro.
- **Desktop or mobile files.** The set is chosen once on mount with `(max-aspect-ratio: 1/1)`: portrait screens get the 4:5 crop. Resizing never downloads a second set.
- **Off-screen.** An IntersectionObserver pauses playback when the hero is off-screen and resumes it on return.
- **Blocked autoplay.** If the browser refuses autoplay (`NotAllowedError`), the still frame is shown and playback retries on the visitor's first tap or keypress.
- **Reduced motion.** With `prefers-reduced-motion`, only the still image renders; no video is downloaded.

## Replacing the video

1. Run `scripts/encode-hero-video.sh` on the new clip. If it isn't 10 s at 24 fps, or the subject sits elsewhere in the frame, adjust `FPS`, `LOOP_START`, the 240-frame assumption (`LOOP_FRAMES`) and the mobile `crop=` window at the top of the script.
2. Update `video.fps` and `video.loopEntry` (the length of the forward half in seconds) in `src/data/cinematicHero.ts`.
3. Tune `object-[…]` positions in `HeroVideo.tsx` so the subject stays clear of the copy.
4. The text, buttons and trust line are all in `src/data/cinematicHero.ts`.
