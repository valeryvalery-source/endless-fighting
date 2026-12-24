# 自动选区与房主手动切服

[部署到 Cloudflare Workers](https://deploy.workers.cloudflare.com/?url=https://github.com/valeryvalery-source/endless-fighting/tree/main/edge-relay)

此目录可单独部署。使用一个 Worker 和一个 SQLite 类型的 Durable Objects 命名空间，无需填写游戏服务器密钥。它仅转发本局输入，配对和临时凭证仍由原 PIN 服务管理。游戏仍在 [GitHub Pages](https://valeryvalery-source.github.io/endless-fighting/) 上运行。

## 启用步骤

1. 选用 Workers Free。导入本目录时保留 `wrangler.jsonc` 中的 `ROOMS` 绑定和首次迁移，部署完成后复制实际分配的 `https://应用名.子域名.workers.dev` 地址。若使用本地 Wrangler，在此目录执行 `npm ci`、`npm test`、`npm run deploy`。
2. 访问地址下的 `/health`，应返回 `{"ok":true}`。这一步仅验证入口服务。实际联机还需要通过凭证检查。
3. 原站的「自动」已包含内置 Cloudflare 区域服务，无需手动设置。使用自建节点时，所有玩家在对战或 MUGEN 联机大厅点击「线路」，选择 Cloudflare，填入同一个根地址并保存。只使用可信服务，运营者可以看到 IP 和操作数据。选择「自动」并保存即可清除自定义配置。
4. 建房试打一局。直连优先。自动模式先测 AP 和 EU，再按全队的网络接入地区追加候选。游戏根据队内最慢两名玩家的往返耗时、最慢一人的延迟和近期波动选线，延迟相近时保留当前线路。战斗界面显示的毫秒数是队内经该线路的单程延迟估计值。区域服务不可用时自动切回公共中继。

## 手动切换

联机大厅建房或加入后点击「服务器」。对战时也能点延迟显示或从暂停菜单打开。只有房主能切换全队线路，设置随该房间结束。手选区域接通前或故障时继续使用自动线路，接通后优先用手选中继。切回「自动选服」恢复直连优先。玩家应使用同一套中继服务。

打开面板时，未连接的内置地区每隔约 5 秒请求一次独立的 `/<region>/ping`，返回 204。标有 ≈ 的时间包括 HTTPS 请求开销，测速对象与实际房间可能分配在不同机房。关掉面板即停止这些请求。已连接线路每 2 秒由房间测量各自 WebSocket 往返耗时，只向本人回传个人数值。队伍栏无数据表示尚未形成全员连接。只允许持有 0 号席位的连接发送地区代号和递增版本号，其他玩家按版本去重。

## 区域与用量

中继根据 Cloudflare 请求中已有的粗略地区信息推荐候选区域，不请求设备 GPS，也不向其他队员传递城市或精确位置。队内共享去重后的候选区域，每位玩家最多补充一条。亚太细分为东北亚（NEA）和东南亚（SEA），其他候选包括东欧（EE）、大洋洲（OC）、北美东部（NA-E）和北美西部（NA-W）。未识别的地区保留两条基础线路。VPN 和运营商出口会影响候选区域。

AP 和 EU 对应 `apac` 和 `weur` [区域偏好](https://developers.cloudflare.com/durable-objects/reference/data-location/)。Cloudflare 最终决定实际机房。一个房间在每个候选区域各有一个独立对象。对象只保留本局连接状态，收到有效操作就推送给其余玩家。每条路线使用 30 秒有效的一次性凭证，凭证经 WebSocket 子协议传送，不写入 URL。

[Workers Free 的 Durable Objects 限额](https://developers.cloudflare.com/durable-objects/platform/pricing/)涵盖请求数和运行时长。超过额度后请求可能失败。长期运行前请检查账号套餐和用量。无需开通付费计划即可使用 SQLite 类型的对象。
