---
title: "Taste Design — Design branded landing pages and polished dashboard layouts"
sidebar_label: "Taste Design"
description: "Design branded landing pages and polished dashboard layouts"
---

<!-- This page is auto-generated from the skill's SKILL.md by apps/docs/scripts/generate-skill-docs.py. Edit the source SKILL.md, not this page. -->

# Taste Design

Design branded landing pages and polished dashboard layouts.

## Skill metadata

| | |
|---|---|
| Source | Bundled (installed by default) |
| Path | `skills/creative/taste-design` |
| Version | `1.0.0` |
| Author | Leonxlnx (Taste Skill), Mira contributors (adaptation) |
| License | MIT |
| Platforms | linux, macos, windows |
| Tags | `landing-page`, `dashboard`, `responsive`, `taste` |

## Reference: full SKILL.md

:::info
The following is the complete skill definition that Hermes loads when this skill is triggered. This is what the agent sees as instructions when the skill is active.
:::

# Taste Design Skill

Use a local responsive layout to build one visually distinctive page. Match the user's language, brand, content and project conventions.

## When to Use

Use for explicit visual design work on a landing page, portfolio or dashboard, or when asked for Taste. For a simple utility, game, code fix or HTML export without a visual brief, skip this workflow. Avoid stacking design skills unless the user requests a comparison.

## Prerequisites

The optional starter needs Python 3.11+ and its standard library. All layouts work offline. Use the skill directory returned by `skill_view` for the script path.

## How to Run

For a new standalone file, run the starter once through `terminal` in the requested output directory or current workspace. Substitute the actual path, layout, language and title. Keep user text out of shell syntax. For example:

```sh
python "<skill-dir>/scripts/start.py" showcase index.html --lang zh-CN --title "春季演出" --ticket "选购门票"
```

## Quick Reference

| Layout | Use | Main content |
|---|---|---|
| showcase | Product or portfolio | One complete object or work sample beside the offer |
| broadside | Event or campaign | Large headline, primary action and wide artwork |
| switchboard | Dashboard | Shared filters above a changing view |
| inbox | Review workspace | One item beside evidence and actions |

The optional `--ticket` adds a ticket-shaped button to the first two layouts. Wire it to the real action or replace it with a link to a valid destination.

## Procedure

1. Choose one layout. For an existing app, use its components and styling conventions. If needed, read only `templates/<layout>.html` with `skill_view`. Fill `$title` and `$action` with escaped text and suitable markup. Preserve the existing stack and navigation.
2. For a standalone starter, use `patch` to fill the semantic slots in the generated file. Leave the license comment intact. Replace placeholder comments and remove unused slots. Keep the main action near its result.
3. Use supplied or licensed assets. Base spacing, colors and type on the content. For Chinese text, use system CJK fonts, natural line breaks and short labels. Let the amount of useful material determine page length.
4. Implement requested interactions and keyboard access. Preserve focus and user input when views change.

## Pitfalls

A starter contains layout only. Avoid generating alternate versions, adding dependencies or researching unrelated sites. Keep the included MIT notice with copied template code, including when adapting it to an existing project.

## Verification

Use `browser_exec` when available to check the main action, keyboard focus and horizontal overflow at phone and desktop widths. Fix observed issues. Report the file path and any unverified behavior briefly.

## Attribution

Adapted from [Taste Skill 2.6](https://github.com/Leonxlnx/taste-skill/tree/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb/skills/taste-skill), copyright 2026 Leonxlnx. The templates use the upstream frame and button generators with simplified navigation. The MIT notice is in `LICENSE`.
