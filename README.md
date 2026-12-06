# 知路 · 答案接力 Demo

无需构建工具的纯前端交互 Demo，可直接部署到 GitHub Pages、Vercel 或 Netlify。

## 本地运行

在 `demo` 目录启动任意静态服务器，例如：

```powershell
python -m http.server 8080
```

然后打开 `http://localhost:8080`。

## 部署到 GitHub Pages

1. 新建一个公开 GitHub 仓库；
2. 将本目录中的 `index.html`、`styles.css`、`app.js` 上传到仓库根目录；
3. 打开仓库 `Settings → Pages`；
4. 在 `Build and deployment` 中选择 `Deploy from a branch`；
5. Branch 选择 `main`，文件夹选择 `/ (root)`，保存；
6. 等待部署完成，使用 GitHub Pages 给出的公网 URL 作为“可运行体验链接”。

## 说明

- Demo 使用离线演示数据，不需要 API Key、数据库或登录；
- 所有答主名与引文均为界面示意，不对应真实知乎用户；
- 正式版本应接入经过核验的公开回答，并保留原文、答主、年份、原问题与链接；
- 自定义输入通过关键词选择最接近的演示场景，用于展示交互闭环，不表示已经实时检索知乎全站。
