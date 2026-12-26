---
title: Clash Verge 保姆级教程：电脑端从导入订阅到节点可用
published: 2026-12-05
description: Clash Verge 电脑端完整上手流程——下载安装、粘贴订阅、切全局选节点、开系统代理，以及节点全部 Timeout 时的 DNS 覆写修复法。
tags: [Clash Verge, 代理, 网络]
category: 教程
draft: false
---

Clash Verge 是目前电脑端用得最多的代理客户端，Windows 和 macOS 都能装，界面是中文的，导入一份机场订阅就能跑。这篇按顺序点一遍，每一步都有截图。

> 教程编写时最新版为 v2.5.10，后续版本界面可能与截图有差异，请以最新版为准。

## 1. 下载

链接复制到浏览器打开（走了 GitHub 加速，国内直接下）：

- **Windows**：[Clash.Verge_2.5.10_x64-setup.exe](https://gh-proxy.org/https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.5.10/Clash.Verge_2.5.10_x64-setup.exe)
- **macOS（Apple 芯片）**：[Clash.Verge_2.5.10_aarch64.dmg](https://gh-proxy.org/https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.5.10/Clash.Verge_2.5.10_aarch64.dmg)

装完打开，就是一个深色侧边栏的窗口，左边一排菜单：首页、代理、订阅、连接、规则、日志、测试、设置。

## 2. 从机场复制你的订阅链接

打开你买流量的机场网站，在「订阅」或「一键导入」页面复制订阅链接（通常是一个很长的一键订阅地址）。

![从机场复制订阅链接](/images/clash-verge-tutorial/01.webp)

## 3. 导入订阅

### 3.1 打开「订阅」页

点击左侧菜单的「订阅」。

![点击左侧订阅菜单](/images/clash-verge-tutorial/02.webp)

### 3.2 粘贴订阅地址并导入

把复制的订阅地址粘贴到顶部的「订阅栏」，点击右侧「导入」。

导入成功后，下方列表里会出现这条订阅配置，说明地址有效。

## 4. 选择节点

### 4.1 切到「代理」并选择「全局」

导入成功后切换到左侧「代理」，在右上角把模式切换为「全局」。

![切换到代理并选择全局](/images/clash-verge-tutorial/03.webp)

### 4.2 挑一个节点

在代理组里点一个延迟低的节点（后面标着数字的是延迟，毫秒），选中后这一项会高亮。

## 5. 打开系统代理

切换到左侧「设置」，把这三个开关打开：

- **系统代理**：让电脑上的软件自动走代理，必须开
- **IPv6**：机场支持 IPv6 时打开
- **统一延迟**：测速结果统一按 HTTP 延迟算，比较直观

![打开系统代理、IPv6、统一延迟](/images/clash-verge-tutorial/04.webp)

到这里就能用了。右下角流量曲线开始跳动、上方显示当前速率，就说明流量正在走代理。

## 6. 节点全部 Timeout 怎么办

有时候节点列表里一片红色的 `Timeout`，刷新也没用——多半是 DNS 解析被污染或走了直连 DNS。处理方法：

### 6.1 打开「DNS 覆写」

进入「设置」，在 Clash 设置里把「DNS 覆写」打开。

![打开 DNS 覆写](/images/clash-verge-tutorial/05.webp)

### 6.2 回「代理」页刷新延迟

返回「代理」页，点击顶部的 Wi-Fi 图标（刷新延迟按钮），等几秒，节点延迟就会重新测出来。

![点击刷新延迟按钮后节点恢复正常](/images/clash-verge-tutorial/06.webp)

## 7. 验证

当代理状态显示为开启后，Clash Verge 就会按当前选择的节点进行网络连接。此时可以打开浏览器测试网页访问，或者打开 YouTube、ChatGPT 等服务进行实际测试。

## 最后一句提醒

**千万不要向别人分享、在网上公开自己的订阅链接**——订阅链接就是你的账号凭证，别人拿到就能白嫖你的流量，机场发现异常共享会直接封号。

---

教程有看不懂的地方，或者哪一步的截图和你的界面对不上，欢迎[联系我](/about/)：微信号 **Pansq2011**（加好友请备注来意）。
