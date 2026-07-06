# VidSnap — 执行计划

## Phase 1: MVP ✅

- [x] 项目骨架搭建（Next.js + TS + Tailwind）
- [x] FFmpeg.wasm 集成
- [x] 视频压缩（质量 + 目标大小）
- [x] 视频裁剪
- [x] 视频转 GIF
- [x] License Key 系统（VID + ZGY）
- [x] 付费墙
- [x] 跨产品 footer
- [x] ZGY 通用密钥支持（Chop/Squish/Fold 同步更新）

## Phase 2: 扩展

- [x] 音频提取
- [x] 视频合并
- [x] 格式转换
- [ ] 批量处理
- [x] PWA 离线支持（manifest.json 已添加）

## Phase 3: 打磨

- [ ] LemonSqueezy 支付集成
- [x] GA4 分析（analytics.tsx 已添加，通过 NEXT_PUBLIC_GA_ID 控制）
- [ ] 性能优化（Worker 分离）
- [ ] 移动端适配
- [ ] SEO 优化

## 部署检查清单

- [ ] Vercel 项目创建
- [x] GitHub Pages 部署（GitHub Actions 已配置，push master 触发）
- [ ] 域名配置
- [ ] SSL 证书
- [x] robots.txt + sitemap.xml（已有）
