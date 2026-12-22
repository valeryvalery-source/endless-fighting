# Endless Fighting 区域中继

双人对战和 2–3 人 MUGEN 使用同一套线路。默认优先 WebRTC 直连，三人局也可以通过队友转发。未配置区域节点时可直接用公共 WebSocket 中继，连接异常会回退到 HTTPS。PIN 配对、进度和伤害计算仍由原有服务与游戏处理。区域节点只在内存中转发对局操作，每个地区运行一个实例。

## Render Free 部署

1. 用 [Render Blueprint](https://render.com/deploy?repo=https://github.com/valeryvalery-source/endless-fighting) 导入仓库根目录的 [render.yaml](../render.yaml)。检查两个服务都选择 Free，分别位于新加坡和法兰克福。自动发布已关闭，后续版本可手动部署。
2. 记录两个实际分配的 `https://…onrender.com` 地址。分别访问 `/health` 应返回 `{"ok":true}`。不要从服务名猜域名。
3. 在对战或 MUGEN 联机大厅点「线路」，选择 Render。全员按相同顺序填入这两个服务的根地址，保存到本机，再组队。只部署一个时，另一个留空。只使用团队信任的节点，运营者可见 IP 和对局数据。
4. SG / FRA 会在全员接入后启用。每个节点取队内最慢两条往返延迟的平均值，估算这两名玩家经它转发的单程耗时。游戏优先选择估算较小的区域，小于 12 毫秒的优势不会引发频繁切换。WS / 中继的毫秒数是本机请求的往返时间，包括服务处理时间，两种数字不能直接比较。

[Render 免费额度](https://render.com/docs/free)按工作区共享，每月共 750 实例小时。两台同时运行一小时消耗两小时额度。免费实例空闲 15 分钟会休眠，唤醒期间仍可使用默认线路。留意出站流量和构建额度，部署前核对工作区用量和消费限制。

若 Render 要求验证付款信息，可选用 [Cloudflare Workers 区域中继](../edge-relay/README.md)。

## 本地验证

使用 Node.js 22 或更新版本，在本目录运行 `npm ci`、`npm test`、`npm start`。默认端口 10000，可通过 PORT 修改。生产环境由平台提供 TLS。WebSocket 路径为 `/play`，Origin 限定为游戏原站。客户端通过 PIN 服务领取 30 秒有效的一次性席位票据。区域服务器向原服务兑换票据，只取得房间标识、席位和人数，收不到 PIN 或长期房间密钥。节点掉线时客户端沿用原来的输入序号和确认位置。
