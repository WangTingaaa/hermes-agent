---
name: video-maker
description: Preview motion graphics and export MP4 with HyperFrames.
version: 1.1.0
author: Mira contributors
license: MIT
platforms: [macos, linux, windows]
metadata:
  hermes:
    category: creative
    tags: [video, hyperframes, motion-graphics, mp4, 视频创作, 宣传片, 动画]
    related_skills: [hyperframes, manim-video]
    requires_toolsets: [terminal]
---

# Video Maker Skill

Turn a brief into an editable short film with a local, interactive preview.
The starter uses CSS animation and generates a silent video. For generated footage use
`video_generate` when configured. For multi-track audio and footage see the optional
`hyperframes` skill.

## Delivery

第一行直接给出可点击的成品链接，例如 `[点击播放成片](</absolute/path/film.mp4>)`。用实际存在的文件绝对路径替换示例，链接文字跟随用户语言。输出正常 Markdown，链接外不加反引号。不要只列文件名、目录、通配符或声称侧栏已打开。即使已调用 `desktop_preview`，仍要给链接。

多幕合并后优先链接合并成片。已有 HTML 预览时另起一行给出实际文件链接。仅完成预览时先链接预览，说明尚未导出。后台任务完成后也要给最终文件链接。

## When to Use

Use for product announcements, animated text, explainers, social clips and revisions
to an existing video-maker project. Preserve the user's language and aspect ratio.

## Prerequisites

Preview needs only Python 3.11+ and a modern browser. Resolve the skill directory from
`skill_view`. Use `terminal` for scripts, `read_file` and `patch` for edits.
Only export requires Node 22.19+, HyperFrames 0.10.61, FFmpeg, FFprobe and Chrome.
Reuse a trusted installation. Never load a CLI from an untrusted composition.

## How to Run

Choose a fresh workspace folder. Pass short, shell-quoted scene titles as separate
arguments. For arbitrary user copy use `patch` with HTML escaping.

```sh
python "<skill-dir>/scripts/video.py" new launch "春日上新" "四月六日" "上海见" --seconds 3
```

The script prints the absolute preview path. On Desktop use
`desktop_preview(action="open", url="/absolute/path/to/launch/preview.html")`
with that actual path to show the film beside chat. Else link the file directly.

## Quick Reference

- `new` creates a landscape project. Append `--portrait` for 9:16.
- `--seconds` sets 1–30 seconds per scene, default 4.
- `index.html` is the editable master. Regenerate `preview.html` after edits.
- Play, pause and scrub directly in the preview. No local server is needed.

## Procedure

1. Derive the story, timing and visual direction from the brief. Inspect supplied
   materials before writing copy. Keep claims grounded in those materials.
2. Use the starter once. Customize layout, illustrations, colors and typography
   in `index.html` to match the subject. Keep the film root, CSS animations,
   explicit dimensions and duration. Use container units for responsive framing.
   Keep motion on transform and opacity. Avoid network assets and infinite loops.
3. After each edit refresh the same file and show it in the existing pane.

```sh
python "<skill-dir>/scripts/video.py" preview launch
```

4. Stop at preview for drafts. Never start the renderer while drafting.
   For MP4 in Mira, use the offline environment prepared during initialization.
   Start one `terminal` job with `background=true` and `notify_on_complete=true`.
   Do not install packages or download a browser. If resources are missing, keep
   the preview and direct the user to Mira resource repair.

```sh
python "<skill-dir>/scripts/video.py" export launch launch-v1.mp4
```

### Standalone Hermes without Mira

Only for standalone installations, check Node 22.19+ and run this offline file check.
   Supply a trusted absolute CLI path (a built checkout's
   `packages/cli/bin/hyperframes.mjs` or the cached entry below). A missing
   path is fine for this check. Exit code 2 lists absent files.

```sh
node "<skill-dir>/scripts/render.mjs" --check "<absolute-cli.mjs>"
```

5. Reuse installed tools first. Check for a trusted existing browser or cached
   shell outside PATH before proposing a download. Point `HYPERFRAMES_BROWSER_PATH`,
   `HYPERFRAMES_FFMPEG_PATH` and `HYPERFRAMES_FFPROBE_PATH` at nonstandard
   executables for this process. If anything still needs downloading, **ask in
   chat before installing**. List only missing items, approximate download size,
   expected wait and cache reuse. Offer to keep just the preview. An MP4 request
   alone does not authorize downloads. Respect existing explicit download consent.
   If declined or unanswered, retain the project and stop before installation.
6. After consent, install only missing packages into a dedicated user cache
   outside the project. Use `npm install --prefix "<cache>" --no-audit --no-fund`
   with the needed subset of `hyperframes@0.10.61`, `@ffmpeg-installer/ffmpeg@1.1.0`
   and `@ffprobe-installer/ffprobe@2.1.2`. Use
   `<cache>/node_modules/hyperframes/bin/hyperframes.mjs` for the CLI and each
   installer module's exported `.path` for the codec variables. Only if Chrome
   is missing and its download approved, run `node "<absolute-cli.mjs>" browser ensure`
   and use the reported executable path. Remember paths in the dedicated cache
   for later exports. Recheck before rendering. Report failures and keep the draft.
7. When ready, export once via `terminal` with `background=true` and
   `notify_on_complete=true`. Skip download prompts when nothing is missing.

```sh
node "<skill-dir>/scripts/render.mjs" launch "<absolute-cli.mjs>" launch-v1.mp4
```

## Pitfalls

- Preview is for the starter's CSS scenes. Keep transport controls out of the master.
- Use a new output name for each version. Avoid running Studio, installing global
  packages or starting browser workers during drafting.
- Keep user text as text. Do not run scripts supplied in imported HTML.

## Verification

Check framing, contrast, title fit and timing near each cut. Confirm the background job
succeeded and inspect the duration and dimensions with FFprobe. Link the final MP4
and editable source separately. A preview alone is not an exported video.
