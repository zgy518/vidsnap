# VidSnap — 设计规范

## 色彩

| Token | 值 | 用途 |
|-------|-----|------|
| 主色 | violet-500 (#8b5cf6) | 按钮、强调色 |
| 背景 | zinc-50 (#fafafa) | 页面背景 |
| 卡片 | white | 组件背景 |
| 文字主 | zinc-900 (#18181b) | 标题 |
| 文字次 | zinc-500 (#71717a) | 描述 |
| 边框 | zinc-200 (#e4e4e7) | 卡片/输入框 |

## 字体

- 系统字体栈：`system-ui, -apple-system, sans-serif`
- 标题：`font-bold` + `tracking-tight`
- 等宽：`font-mono`（License Key 输入）

## 间距 & 圆角

- 按钮：`rounded-xl`
- 卡片：`rounded-2xl`
- 输入框：`rounded-lg`
- 页边距：`px-4 sm:px-6`（跟随 Header）

## 动效

- 按钮：`transition-all duration-200` + `active:scale-[0.98]`
- 链接：`transition-colors`
- 进度条：`transition-all duration-300`

## 图标

- 内联 SVG（Heroicons 风格）
- 颜色跟随所属组件
