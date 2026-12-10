# Surge 三地卡自动直连

网络变化时自动判断：
- Wi-Fi：恢复规则模式
- 蜂窝出口在中国大陆（内地卡）：恢复规则模式
- 蜂窝出口不在中国大陆（三地卡）：切换为直连

附带一个面板：
- Wi-Fi 下显示 `📶 SSID`
- 蜂窝下显示出口国家代码和国旗，例如 `🇨🇳 CN`、`🇸🇬 SG`
- 同时显示当前出站模式，点击面板可手动刷新

## 安装

在 Surge「首页 > 模块 > 安装新模块」里填入：

    https://raw.githubusercontent.com/mryee2023/scripts/main/surge-cellular-switch/cellular-switch.sgmodule

## 说明

- 出口归属地通过 ip-api.com 直连查询。
- 直连模式下 Surge 仍在运行，只是流量不走代理。
- 网络变化时会覆盖手动选择的出站模式。
- 读取 Wi-Fi 名称需要 Surge 有定位权限。
