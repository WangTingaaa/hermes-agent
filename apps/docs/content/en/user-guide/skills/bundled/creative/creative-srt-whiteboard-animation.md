---
title: "Srt Whiteboard Animation — Turn SRT subtitles into hand-drawn explainer videos"
sidebar_label: "Srt Whiteboard Animation"
description: "Turn SRT subtitles into hand-drawn explainer videos"
---

<!-- This page is auto-generated from the skill's SKILL.md by apps/docs/scripts/generate-skill-docs.py. Edit the source SKILL.md, not this page. -->

# Srt Whiteboard Animation

Turn SRT subtitles into hand-drawn explainer videos.

## Skill metadata

| | |
|---|---|
| Source | Bundled (installed by default) |
| Path | `skills/creative/srt-whiteboard-animation` |
| Version | `1.0.0` |
| Author | 江哥是老登啊 (geeklee), Mira contributors (adaptation) |
| License | MIT |
| Platforms | macos, windows, linux |
| Tags | `srt`, `whiteboard`, `animation`, `mp4`, `字幕`, `白板手绘`, `讲解视频` |
| Related skills | [`video-maker`](../../bundled/creative/creative-video-maker.md), [`manim-video`](../../bundled/creative/creative-manim-video.md) |

## Reference: full SKILL.md

:::info
The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.
:::

# SRT Whiteboard Animation Skill

把 SRT 字幕和插图编排为手绘短片，按叙事顺序落笔、上色、停留。字幕用于分镜和时序，默认输出无声 MP4，配音需另备。用中文呈现分镜、配置、预览和说明。

## When to Use

用户希望将字幕做成白板动画、手绘讲解、教学短片，或调整已有白板工程的分区、顺序和笔迹时使用。排版动画和产品宣传片可用 `video-maker`。

## Prerequisites

- 从 `skill_view` 获取技能目录。用 `terminal` 运行脚本，使用 `read_file` 读字幕，使用 `vision_analyze` 查看插图，使用 `write_file` 和 `patch` 创建或修改标注。
- Mira 初始化时准备独立的 OpenCV、NumPy、Pillow 和托管 FFmpeg。缺失时保留预览并提示修复资源。独立版 Hermes 可使用已有这些依赖的 Python 和 FFmpeg。
- 分镜和 HTML 预览只需 Python 3.11+，无需启动服务器。用户提供插图时优先复用。缺少插图时可按用户授权调用已配置的图像生成工具，说明可能产生的费用。

## How to Run

下文命令用技能目录下的脚本，工程文件使用实际工作区路径。先读字幕并给出分镜。

```sh
python -X utf8 "<skill-dir>/scripts/parse_srt.py" narration.srt --target-sec 30 --min-sec 25 --max-sec 35
```

## Quick Reference

| 步骤 | 用途 |
|---|---|
| preview | 单幕自包含 HTML 编辑器，可播放、拖动、关联字幕和调整区域 |
| mark | 编号、方向与分区检查图 |
| render | 真实连续笔迹，默认长边 1920、24 FPS |
| merge | 按给定顺序无损拼接编码参数一致的各幕 |

## Procedure

1. 按语义划分场景。列出每幕字幕范围、时间、核心事件、配图和落笔顺序。默认先让用户确认分镜和插图，再制作标注。尊重用户已经给出的授权和自动化流程。
2. 读取 `references/annotation.md`。默认用 16:9 暖米黄纸张、深灰轮廓和少量红橙蓝点缀，留出主体间距。不要把文字画进插图。
3. 结合原图像素尺寸和字幕，写同名 `scene-01.annotation.json`。按事件为每个元素设置区域、字幕、顺序、开始时间和时长。使用幕内相对毫秒，单笔顺序作画，末尾预留 500 毫秒。重叠物体用 `protectedRegions` 保护。
4. 生成预览，使用 `desktop_preview(action="open", url="/absolute/path/preview.html")` 打开输出的实际路径。其他客户端直接提供文件链接。用下列命令生成编号检查图。

```sh
python "<skill-dir>/scripts/whiteboard.py" preview scene-01.png preview.html
python "<skill-dir>/scripts/whiteboard.py" mark scene-01.png scene-01.annotation.json regions.png
```

5. 预览使用矩形揭示来检查时序。内嵌预览的“导出标注”会下载 JSON，确认导出时使用最新版本。需要直接写回时在 Chrome 或 Edge 中打开 `assets/preview.html`，选择工程目录并授予写入权限。多幕使用文件夹模式。
6. 用户只要草稿时停在预览。需要真实笔迹时可追加 `--cap-long-edge 1280 --fps 15` 输出低清样片。确认时序后用 `terminal` 的后台模式串行渲染，设置 `notify_on_complete=true`，各幕完成后再合并。

```sh
python "<skill-dir>/scripts/whiteboard.py" render scene-01.png scene-01.annotation.json scene-01.mp4
python "<skill-dir>/scripts/whiteboard.py" merge --inputs scene-01.mp4 scene-02.mp4 --output final.mp4
```

## Pitfalls

- 仅使用新的输出文件名。目录中的插图和标注必须同名。内嵌页是生成时的副本，修改标注后重新生成。
- 默认 `--ink-path grid` 适合块状图形。清晰细线可选 `--ink-path skeleton`，沿轨迹上色用 `--color-fill brush`，隐藏手部用 `--bare-tip`。
- 多幕使用一致的画幅、帧率和编码。需要与原始旁白对齐时把幕间空白计入分镜，避免拼接后时间漂移。

## Verification

核对首帧、分区交界和最后一帧，确认没有提前露线，最终画面完整。核对总时长和顺序，分开交付原图、标注、预览和成片。

改编自 [geeklee/srt-whiteboard-animation](https://github.com/geeklee/srt-whiteboard-animation)，保留原项目 MIT 许可和署名。
