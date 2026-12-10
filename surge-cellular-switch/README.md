# Surge 三地卡自动直连

网络变化时自动判断：
- Wi-Fi：恢复规则模式
- 蜂窝出口在中国大陆（内地卡）：恢复规则模式
- 蜂窝出口不在中国大陆（三地卡）：切换为直连

## 安装

上传到 GitHub 后，把 `cellular-switch.sgmodule` 里的 `script-path=cellular-switch.js`
改成脚本的 raw 链接，例如：

    script-path=https://raw.githubusercontent.com/<用户名>/<仓库>/main/cellular-switch.js

然后在 Surge「首页 > 模块 > 安装新模块」里填入 sgmodule 的 raw 链接。

## 说明

- 出口归属地通过 ip-api.com 直连查询。
- 直连模式下 Surge 仍在运行，只是流量不走代理。
- 网络变化时会覆盖手动选择的出站模式。
