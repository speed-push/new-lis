(function () {
  if (typeof window === "undefined") return;

  var SCRIPT_ID = "lis-assistant-sdk-script";
  var IFRAME_ID = "lis-assistant-iframe";
  var BUTTON_ID = "lis-assistant-toggle-button";

  function ensureStyles() {
    if (document.getElementById(SCRIPT_ID)) return;
    var style = document.createElement("style");
    style.id = SCRIPT_ID;
    style.textContent =
      "#" +
      BUTTON_ID +
      "{position:fixed;z-index:2147483646;width:56px;height:56px;border-radius:9999px;border:none;background:#2563eb;color:#fff;box-shadow:0 12px 28px rgba(37,99,235,.4);cursor:pointer;font-size:24px;line-height:1}" +
      "#" +
      IFRAME_ID +
      "{position:fixed;z-index:2147483645;width:380px;height:520px;border:1px solid #e5e7eb;border-radius:12px;box-shadow:0 24px 48px rgba(0,0,0,.2);background:#fff;display:none;overflow:hidden}";
    document.head.appendChild(style);
  }

  function resolvePosition(position) {
    if (position === "left") {
      return { button: { left: "24px", bottom: "24px" }, frame: { left: "24px", bottom: "92px" } };
    }
    return { button: { right: "24px", bottom: "24px" }, frame: { right: "24px", bottom: "92px" } };
  }

  function buildUrl(serverUrl) {
    var base = String(serverUrl || "").replace(/\/$/, "");
    return base + "/embed/chat";
  }

  function normalizeOrigin(url) {
    try {
      return new URL(url).origin;
    } catch (_err) {
      return "";
    }
  }

  function init(config) {
    if (!config || !config.serverUrl) {
      throw new Error("LISAssistant.init(config) 缺少必填参数 serverUrl");
    }

    ensureStyles();

    var existingBtn = document.getElementById(BUTTON_ID);
    var existingFrame = document.getElementById(IFRAME_ID);
    if (existingBtn) existingBtn.remove();
    if (existingFrame) existingFrame.remove();

    var position = resolvePosition(config.position || "right");
    var expectedOrigin = normalizeOrigin(config.serverUrl);
    var iframe = document.createElement("iframe");
    iframe.id = IFRAME_ID;
    iframe.title = "LIS AI Assistant";
    iframe.src = buildUrl(config.serverUrl);
    iframe.allow = "clipboard-read; clipboard-write";
    iframe.style.width = (config.width || 380) + "px";
    iframe.style.height = (config.height || 520) + "px";
    Object.assign(iframe.style, position.frame);

    var button = document.createElement("button");
    button.id = BUTTON_ID;
    button.type = "button";
    button.setAttribute("aria-label", "打开 AI 助手");
    button.textContent = "AI";
    Object.assign(button.style, position.button);

    button.addEventListener("click", function () {
      var visible = iframe.style.display === "block";
      iframe.style.display = visible ? "none" : "block";
    });

    function onMessage(event) {
      if (expectedOrigin && event.origin !== expectedOrigin) return;
      if (event.source !== iframe.contentWindow) return;
      var data = event.data || {};
      if (data.type === "lis-assistant:ready") {
        if (config.token || config.serverUrl || config.language || config.theme || config.initialPrompt) {
          iframe.contentWindow.postMessage(
            {
              type: "lis-assistant:config",
              payload: {
                token: config.token || "",
                serverUrl: config.serverUrl || "",
                language: config.language || "zh-CN",
                theme: config.theme || "light",
                prompt: config.initialPrompt || "",
              },
            },
            expectedOrigin || "*"
          );
        }
        return;
      }

      if (data.type === "lis-assistant:message" && typeof config.onMessage === "function") {
        config.onMessage(data.payload || null);
      }

      if (data.type === "lis-assistant:tool-call" && typeof config.onToolCall === "function") {
        config.onToolCall(data.payload || null);
      }
    }

    window.addEventListener("message", onMessage);

    document.body.appendChild(iframe);
    document.body.appendChild(button);

    return {
      destroy: function () {
        window.removeEventListener("message", onMessage);
        iframe.remove();
        button.remove();
      },
      open: function () {
        iframe.style.display = "block";
      },
      close: function () {
        iframe.style.display = "none";
      },
    };
  }

  window.LISAssistant = {
    init: init,
  };
})();
