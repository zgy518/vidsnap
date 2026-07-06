# VidSnap — 技术规范

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 框架 | Next.js 16 + TypeScript | SSR/SSG |
| 样式 | Tailwind CSS v4 | `@theme inline` |
| 视频引擎 | @ffmpeg/ffmpeg ^0.12 | FFmpeg WebAssembly |
| 打包 | JSZip | 批量下载 |
| 部署 | Vercel + GitHub Pages | 双部署 |
| 收款 | LemonSqueezy | 5% + $0.50 |
| 分析 | Google Analytics | 免费 |
| 付费墙 | localStorage | 无需数据库 |

## 核心算法

### 目标大小压缩（二分搜索）

```
输入：目标字节数 targetBytes
输出：最接近 targetBytes 的输出视频

1. 设定 quality ∈ [1, 100]
2. 二分搜索，每次用当前 quality 编码
3. 输出 > 目标 → 降低 quality
4. 输出 < 目标 → 提高 quality
5. 最多 8 次迭代，±8% 容差
```

### 视频裁剪（Stream Copy）

```
1. 使用 FFmpeg `-ss` + `-t` + `-c copy`
2. 从最近的关键帧开始复制，无需重编码
3. 如果 stream copy 失败，回退到重编码
```

### 视频转 GIF

```
1. 生成调色板（palettegen，diff 模式）
2. 使用调色板生成 GIF（paletteuse，bayer dithering）
3. 支持自定义 FPS、宽度、时长
```

## 文件大小限制

- 免费：500MB
- 许可：500MB
- FFmpeg.wasm 浏览器内存限制 ~2-4GB
