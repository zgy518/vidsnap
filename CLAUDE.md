# VidSnap — Privacy-First Browser Video Toolkit

## 项目信息

- **产品**：VidSnap — 纯浏览器端视频处理工具
- **定位**："Your videos never leave your device"
- **目标用户**：海外英语市场的内容创作者（YouTuber、TikToker、社交媒体）
- **核心差异化**：压缩到精确目标文件大小（移植 Squish 的二分搜索算法）+ 绝对隐私
- **变现**：免费 10 次/天 + $14.99 终身买断；支持 ZGY 通用密钥
- **部署**：Vercel（主）+ GitHub Pages（备）

## 技术栈

- Next.js 16 + TypeScript + Tailwind CSS v4
- @ffmpeg/ffmpeg（FFmpeg.wasm，视频处理核心）
- Web Workers（后台处理，保持 UI 响应）
- localStorage（用量追踪 + License Key）
- 二分搜索算法（目标大小压缩，移植自 Squish）

## 项目结构

```
vidsnap/
├── CLAUDE.md              ← 本文件
├── docs/                  ← 需求/技术/设计/执行计划
├── dev-logs/              ← 每日开发日志
├── public/                ← robots.txt, sitemap.xml
├── src/
│   ├── app/               ← layout.tsx, page.tsx, globals.css, privacy/, thank-you/, demo/
│   ├── components/        ← React 组件
│   ├── lib/               ← 核心逻辑（ffmpeg, compress, license, storage, targetSize, analytics）
│   └── types/             ← TypeScript 类型定义
└── .github/workflows/     ← CI/CD
```

## 组件模式

- 所有状态集中在 `page.tsx`（`useState`），子组件纯展示/回调
- 每个组件有明确的 TypeScript props 接口
- 样式：Tailwind v4 `@theme inline`，zinc/violet/emerald 调色板
- 按钮：`rounded-xl` + `transition-all duration-200` + `active:scale-[0.98]`
- 卡片：`rounded-2xl border border-zinc-200 bg-white`

## 参考项目

| 项目 | 链接 | 说明 |
|------|------|------|
| ffmpeg.wasm | https://github.com/ffmpegwasm/ffmpeg.wasm | 核心 WASM 引擎 |
| ffmpeg-webCLI | https://github.com/tejaswigowda/ffmpeg-webCLI | 参考架构 |
| mat-sz/crop | https://github.com/mat-sz/crop | 视频裁剪 UI 参考 |
| Chop (自建) | ../项目1：chop/ | 音频处理，FFmpeg 经验 |
| Squish (自建) | ../项目2：squish/ | 目标大小算法来源 |

## License Key 系统

支持两种密钥类型：
1. **产品专用**：`VID-XXXX-XXXX-XXXX` — 仅 VidSnap 可用
2. **通用密钥**：`ZGY-XXXX-XXXX-XXXX` — 跨 Chop/Squish/Fold/VidSnap 四款产品

参见 [src/lib/license.ts](src/lib/license.ts)

## 约束

1. **零预算**：所有服务必须用免费层
2. **纯浏览器端**：核心计算在客户端完成，不上传文件到服务器
3. **英文界面**：目标用户是海外英语用户
4. **渐进开发**：每次只做一步，验证后再继续
5. **用户操作用户做**：注册账号、配置服务等由用户自己完成
6. **手术式修改**：只改必须改的，不顺手"优化"旁边代码

## FFmpeg.wasm 关键注意事项

- 需要 COOP/COEP 头部（已配置在 next.config.ts）
- 初始加载 ~25MB，首次使用需等待
- 不支持 4GB+ 文件，移动端限制更低
- 视频编码比原生慢 2-5x，trimmer 使用 stream copy 避免重编码
