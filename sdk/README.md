# LIS Assistant SDK 接入文档

## 1. 概述

`assistant.js` 是一个纯 JavaScript SDK，可通过 `<script>` 标签直接引入，在任意网页右下角嵌入 LIS AI 助手。

SDK 对外暴露：

- `window.LISAssistant.init(config)`

## 2. 快速开始

```html
<script src="https://your-cdn-or-host/sdk/assistant.js"></script>
<script>
  const instance = window.LISAssistant.init({
    serverUrl: "https://your-lis-domain.com",
  });
</script>
```

> 本地调试可参考 `sdk/demo.html`，默认使用 `http://127.0.0.1:3000`。

## 3. 配置参数

`init(config)` 参数说明：

- `serverUrl` (`string`, 必填): LIS 服务地址（SDK 会自动拼接 `/embed/chat`）
- `token` (`string`, 可选): 预留鉴权 token，当前会通过 `postMessage` 下发给 iframe
- `position` (`"left" | "right"`, 可选): 悬浮按钮与窗口位置，默认 `right`
- `width` (`number`, 可选): iframe 宽度，默认 `380`
- `height` (`number`, 可选): iframe 高度，默认 `520`
- `language` (`string`, 可选): 语言标识，默认 `zh-CN`
- `theme` (`string`, 可选): 主题标识，默认 `light`
- `initialPrompt` (`string`, 可选): 初始自动发送消息
- `onMessage` (`function`, 可选): 接收 embed 页消息回调
- `onToolCall` (`function`, 可选): 接收工具调用回调（预留）

## 4. 返回实例 API

`init` 返回实例对象，支持：

- `open()`: 打开聊天窗
- `close()`: 关闭聊天窗
- `destroy()`: 销毁 iframe 与悬浮按钮，并移除消息监听

示例：

```html
<script>
  const instance = window.LISAssistant.init({
    serverUrl: "https://your-lis-domain.com",
  });

  // 程序化控制
  instance.open();
  // instance.close();
  // instance.destroy();
</script>
```

## 5. 安全说明

- SDK 仅处理前端注入与 `postMessage` 通信，不会在宿主页直接执行后端敏感操作。
- 生产环境建议在服务端配置 `ALLOWED_EMBED_ORIGINS`，限制允许嵌入的来源域名。
- 如传入 `token`，建议使用短时效 token，并在服务端进行二次校验。

## 6. Demo

- 打开 `sdk/demo.html`
- 确保 LIS 应用已运行（默认 `http://127.0.0.1:3000`）
- 页面右下角会出现 AI 按钮，点击即可打开聊天窗
