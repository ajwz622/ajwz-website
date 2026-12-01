# 部署 AI 聊天（不用终端，全程在网页上操作）

大约 10 分钟。需要：Anthropic API key（以 `sk-ant-` 开头），以及能收邮件的邮箱（注册 Cloudflare 用）。

## 第 1 步：注册并登录 Cloudflare
1. 打开 https://dash.cloudflare.com/sign-up ，注册免费账号（已有账号就直接登录）。
2. 验证邮箱。

## 第 2 步：新建一个 Worker
1. 左侧菜单点 **Workers & Pages**（新版可能叫 **Compute (Workers)**）。
2. 点 **Create**（创建），选 **Start with Hello World!** / **从 Hello World 开始**。
3. 名字填 `ajwz-chat-api`，点 **Deploy**（部署）。
   - 如果第一次用，它会让你选一个 `workers.dev` 子域名，随便起一个，比如 `ajwz`。

## 第 3 步：把代码换成我们的
1. 部署完成后点 **Edit code**（编辑代码）。
2. 左边文件列表里应该只有 `worker.js`。点进去，**全选**（⌘A）后**删除**。
3. 用文本编辑器打开我发给你的 `worker.js` 文件（右键 → 打开方式 → 文本编辑），⌘A 全选、⌘C 复制。
   - 文件有点大（约 470 KB），这是正常的。
4. 回到 Cloudflare 编辑器，⌘V 粘贴。
5. 点右上角 **Deploy**（部署），再确认一次。

## 第 4 步：放入 API key（只放在 Cloudflare，不要发给任何人）
1. 回到这个 Worker 的页面（左上角点 `ajwz-chat-api` 返回）。
2. 打开 **Settings**（设置）→ **Variables and Secrets**（变量和机密）→ **Add**（添加）。
3. **Type** 选 **Secret**（机密），**Variable name** 填 `ANTHROPIC_API_KEY`（必须一字不差），**Value** 粘贴你的 key。
4. 点 **Deploy** / **Save**（保存并部署）。

## 第 5 步：拿到网址并自检
1. 在 Worker 页面能看到它的网址，形如 `https://ajwz-chat-api.ajwz.workers.dev`。
2. 在浏览器打开这个网址后面加 `/chat`，例如 `https://ajwz-chat-api.ajwz.workers.dev/chat`。
3. 页面显示 `{"error":"method"}` 就说明部署成功了（这是正常的，因为浏览器直接打开不算聊天请求）。

## 第 6 步：把网址发给我
只发**网址**就行，**不要发 key**。我会把它接到网站上，用真模型测一轮你的语气，然后更新预览。

## 建议：设置花费上限
登录 https://console.anthropic.com → **Settings → Limits**，给每月花费设一个上限（比如 US$10），防止被人刷。

## 以后想关掉 AI 聊天
告诉我就行（我把 `content/chat.json` 的网址清空），或者在 Cloudflare 里删掉这个 Worker；网站会自动改回预先写好的回答。
