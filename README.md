# Memory Garden / 拾光花园

一个本地优先的家庭记忆网站模板。每段回忆会在花园里变成一朵花，页面包含照片墙、生日信件、许愿蜡烛、未来信和本地备份。

## 隐私说明

此公开版本只包含虚构示例文字，不包含真实家庭成员、照片、聊天记录或私人信件。照片和新增回忆默认保存在访客自己的浏览器 IndexedDB 中，不会上传到服务器。

使用时请从空白内容开始，只导入你拥有发布授权的照片和文字。

## 运行

```powershell
python -m http.server 4173
```

然后访问 <http://localhost:4173>。也可以直接在支持本地静态服务的环境中打开。

## 内容定制

- `js/config.js`：称呼、开场文案、家书、许愿文案和示例回忆。
- `js/app.js`：花园交互、照片存储、导出/导入和未来信逻辑。
- `js/art.js`：没有照片时生成的水彩插画。
- `icons/`：PWA 图标。

页面内可以新增回忆、上传照片、吹蜡烛、写未来信，并导出 JSON 备份。

## 部署

这是纯静态站点，可直接部署到 GitHub Pages、Cloudflare Pages、Netlify 或 Vercel。

## 技术栈

原生 HTML、CSS、JavaScript、IndexedDB、Web Audio、PWA。
