# 亚太与西欧联机中继

[部署到 Cloudflare Workers](https://deploy.workers.cloudflare.com/?url=https://github.com/valeryvalery-source/endless-fighting/tree/main/edge-relay)

此目录可单独部署。使用一个 Worker 和一个 SQLite 类型的 Durable Objects 命名空间，无需填写游戏服务器密钥。它仅转发本局输入，配对和临时凭证仍由原 PIN 服务管理。游戏仍在 [GitHub Pages](https://valeryvalery-source.github.io/endless-fighting/) 上运行。

## 启用步骤

1. 选用 Workers Free。导入本目录时保留 `wrangler.jsonc` 中的 `ROOMS` 绑定和首次迁移，部署完成后复制实际分配的 `https://应用名.子域名.workers.dev` 地址。若使用本地 Wrangler，在此目录执行 `npm ci`、`npm test`、`npm run deploy`。
2. 访问地址下的 `/health`，应返回 `{"ok":true}`。这一步仅验证入口服务。实际联机还需要通过凭证检查。
3. 原站的「自动」已包含内置 Cloudflare 区域服务，无需手动设置。使用自建节点时，所有玩家在对战或 MUGEN 联机大厅点击「线路」，选择 Cloudflare，填入同一个根地址并保存。只使用可信服务，运营者可以看到 IP 和操作数据。选择「自动」并保存即可清除自定义配置。
4. 建房试打一局。直连优先，无法直连时，所有玩家会分别连接 AP 和 EU 两个候选房间。游戏按队内最慢两名玩家经各节点的预估单程耗时选择线路。区域服务不可用时自动切回公共中继。

## 区域与用量

AP 和 EU 对应 `apac` 和 `weur` [区域偏好](https://developers.cloudflare.com/durable-objects/reference/data-location/)。Cloudflare 最终决定实际机房。一个房间在每个候选区域各有一个独立对象。对象只保留本局连接状态，收到有效操作就推送给其余玩家。两条路线各自使用 30 秒有效的一次性凭证，凭证经 WebSocket 子协议传送，不写入 URL。

[Workers Free 的 Durable Objects 限额](https://developers.cloudflare.com/durable-objects/platform/pricing/)涵盖请求数和运行时长。超过额度后请求可能失败。长期运行前请检查账号套餐和用量。无需开通付费计划即可使用 SQLite 类型的对象。
