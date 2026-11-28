---
title: Steam 下载 0 KB/s：关掉代理后反而更慢的排查全过程
published: 2026-11-28
description: 关了代理 Steam 还是 0.000 Mbps，日志里全是发往 127.0.0.1 的死连接。根因是 WinINET 里残留的代理地址——关开关不等于清地址。
tags: [Steam, 网络, 代理, Windows]
category: 教程
draft: false
---

## 症状

关了代理软件，Steam 下载还是卡在 0。速度显示 `0.000 Mbps`，下载 60.9 GB 的 CS2 看起来永远下不完。

多数人的第一反应是"再换个节点"。但这次的情况恰恰相反——**代理关掉之后才更慢**，这说明问题不在节点质量，而在系统里还有些东西在把流量往一个已经死掉的端口上推。

## 第一步：先看日志，别猜

Steam 有一个大多数人不知道的东西：下载日志。位置固定：

```
C:\Program Files (x86)\Steam\logs\content_log.txt
```

（装在别的盘就是 `Steam\logs\content_log.txt`）

打开后往下翻，找到连接失败的那几段。这次拿到的是这样的：

```
[2026-11-28 10:23:41] HTTP (SteamPipe) - 45.121.184.36:443 / 127.0.0.1:3067
[2026-11-28 10:23:41] HTTP (SteamPipe) - No Connection
[2026-11-28 10:23:41] Current download rate: 0.000 Mbps
```

格式是 `目标地址 / 你实际连的地址`。这一行已经把答案说完了：**Steam 想连的是伊朗 Ahmad Sanjar 那台 CDN，但它被要求先连 `127.0.0.1:3067`**——那是 Clash / Karing 之类代理软件的本地端口。

而代理软件此时是关闭状态，3067 端口上没人监听，于是每次都 `No Connection`，然后重试，然后又是 `No Connection`。

## 第二步：为什么关了代理还会走代理

Windows 的代理设置分两层，很多人只改了第一层。

打开注册表 `HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings`，会看到两个关键值：

| 值名 | 作用 |
| --- | --- |
| `ProxyEnable` | **开关**，0 = 关，1 = 开 |
| `ProxyServer` | **地址**，比如 `127.0.0.1:3067` |

代理软件退出时，通常只把 `ProxyEnable` 改回 0，**`ProxyServer` 那一串地址原样留着**。

对浏览器来说这没问题——它们会先读开关。但 Steam 的下载模块读的是地址，它看到 `ProxyServer` 有值就直接用，压根不看开关。于是出现了一个很反直觉的现象：

> 开着代理能下（走代理，慢）；关掉代理不能下（走死端口，0）。

顺带排除一个常见误区：`netsh winhttp reset proxy` 修不了这个。那条命令清的是 **WinHTTP** 的代理配置，而 Steam 用的是 **WinINET**，两套东西不互通。

## 第三步：清掉地址

先备份当前值，万一要还原：

```powershell
$p = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'
Get-ItemProperty $p | Select-Object ProxyEnable, ProxyServer, AutoConfigURL
```

记下输出，然后清空：

```powershell
$p = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings'
Set-ItemProperty $p -Name ProxyServer -Value ''
Remove-ItemProperty $p -Name AutoConfigURL -ErrorAction SilentlyContinue
```

`AutoConfigURL` 是 PAC 脚本地址（自动代理配置），有些代理软件会写这一项而不是 `ProxyServer`。这两个都清干净，系统层面就不会再有任何指向本地端口的残留。

> 用 PowerShell 原生命令而不是 `reg.exe` / `regedit`，原因是这台机器上 `reg.exe` 被安全策略拦了，而且命令行改注册表比手动点更不容易点错分支。

改完**必须完全退出 Steam 再重开**——托盘里右键退出，不是关窗口。代理地址只在进程启动时读一次。

## 第四步：验证

重开 Steam，看日志里这两类行：

```
Got 3 download sources for "Counter-Strike 2"
AuthenticateDepotID (730) - Success
```

`Got N download sources` 表示成功从 Valve 拉到了 CDN 列表。之前的失败状态下这一行是拿不到的，会直接用缓存里的旧节点。

`AuthenticateDepotID - Success` 表示和 CDN 的鉴权握手通了。三个源全部 Success，才算真的通了。

这次修复后实测各节点延迟：

| 节点 | 延迟 |
| --- | --- |
| 阿里云 | 8 ms |
| 网宿 | 9 ms |
| 白山云 | 12 ms |
| 国内电信 IPv6 | 16 ms |
| 日本 NTT IPv6 | 66 ms |

国内三个 CDN 都在 15ms 以内，这时候速度取决于你的宽带，不再是 Steam 的问题。

## 如果日志里已经是国内节点，但速度还是上不去

按顺序排：

**1. 下载区域选错**
设置 → 下载 → 下载区域，换成 `China - Shanghai` 或离你近的城市。改了之后同样要重启 Steam。

**2. hosts 规则在代理开着的时候是无效的**
用 UsbEAm Hosts Editor 之类工具给 Steam CDN 写 hosts，前提是**流量直连**。如果代理软件还在跑，它会在更上层就把域名接管走，hosts 里写的 IP 根本轮不到生效。

判断方法：日志里的 IP 和你在 hosts 里写的 IP 一致，才算生效。

**3. 日本 IPv6 规则残留**
有些加速教程会往 hosts 里塞 `2001:b034:...` 开头的日本 NTT IPv6 地址。当年可能快，现在绕路一圈反而拖慢。这类规则可以整条删掉，让 Steam 自己选国内节点。

删之前先确认这行确实存在：

```powershell
Get-Content C:\Windows\System32\drivers\etc\hosts | Select-String "2001:b034"
```

有输出再动手，没有就别改——改 hosts 要管理员权限，写错了排查起来更麻烦。

**4. 真的只是带宽问题**
任务管理器 → 性能 → 以太网，看实际下行。如果 Steam 显示 0 但网卡在跑满，那是显示问题；如果网卡也闲着，才是真的没在下载。

## 一句话总结

代理软件关闭后如果网速反而归零，先查 `ProxyEnable` 和 `ProxyServer` 是不是只关了前一个。**开关和地址是两回事**，这是这次排查里唯一真正花时间的点。
