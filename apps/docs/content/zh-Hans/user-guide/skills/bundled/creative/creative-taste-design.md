---
title: "Taste Design 轻量版"
description: "用本地响应式模板设计品牌落地页和仪表盘。"
---

# Taste Design 轻量版

`taste-design` 是内置的网页视觉设计技能。新建对话后可以直接说「用 taste-design 做一页中文音乐节官网，展示海报和购票入口」。如果只需实现待办清单、计算器等基础功能，无需启用这套设计流程。

## 选择布局

| 布局 | 适合的页面 |
|---|---|
| `showcase` | 展示完整产品、作品或项目成果 |
| `broadside` | 突出活动标题、主视觉和主要操作 |
| `switchboard` | 在同一组筛选条件下切换数据视图 |
| `inbox` | 对照详情和相关材料处理单条请求 |

## 生成起始文件

独立页面生成器使用 Python 3.11 或更高版本，仅依赖标准库。在目标目录运行下列命令，将 `<skill-dir>` 替换为 `skill_view` 返回的技能目录。

```sh
python "<skill-dir>/scripts/start.py" broadside index.html --lang zh-CN --title "春季演出" --ticket "选购门票"
```

生成器只新建文件。已有项目沿用原先的框架和组件。`--ticket` 适用于前两种布局，按钮需要接入真实业务操作。生成的布局还需填入文案、素材和交互逻辑，并检查手机、桌面和键盘操作。

## 来源与许可

模板取自 [Taste Skill 2.6](https://github.com/Leonxlnx/taste-skill/tree/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb/skills/taste-skill) 的布局和按钮生成器，版权归 Leonxlnx 所有。生成器会在 HTML 中保留 MIT 许可声明。复制模板到现有项目时也应保留该声明。图片和字体请使用自有或另行获得授权的资源。
