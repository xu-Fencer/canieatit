# 用 Cloudflare Workers 部署《能吃吗》

[打开 Cloudflare 版](https://canieatit.cloudcold.top/) · [原站](https://hhh.cloudcold.top/canieatit/) · [English](#english)

同桌的人请打开同一个站点，最简单的办法是直接分享房间邀请链接。两个站点使用独立的房间和数据库，浏览器也按域名分别保存身份和翻牌记录。

## 本地试玩

保留完整仓库，使用 Node.js 24（最低 22.19）。从仓库根目录执行以下命令，本地开发和测试都无需登录 Cloudflare。

```sh
cd workers
npm ci
npm test
npm run dev
```

在普通窗口和隐私窗口中分别打开 [http://127.0.0.1:8787/](http://127.0.0.1:8787/)，即可模拟两台设备。Wrangler 的本地存档位于 `.wrangler/`，与线上隔离。

## 部署到自己的域名

1. 在 Cloudflare 中选择托管目标域名的账号。第一次使用 Wrangler 时，在 `workers/` 运行 `npx wrangler login`，再用 `npx wrangler whoami` 核对账号。发布需要该账号的 Workers 和目标区域的域名管理权限。
2. 打开 [wrangler.jsonc](wrangler.jsonc)，将 `routes[0].pattern` 改为自己的空闲子域名，例如 `play.example.com`。只填主机名，保留 `custom_domain: true`。若要创建独立实例，将 `name` 改为该账号下未使用的 Worker 名。配置文件使用标准 JSON，请保留这一格式，静态资源构建也会读取它。
3. 在 `workers/` 运行下列命令。首次发布会按迁移配置创建 SQLite 类型的 Durable Object。[自定义域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)由 Cloudflare 创建 DNS 记录和签发 TLS 证书。等待域名解析和证书生效后再校验。

```sh
npm run deploy
npm run verify
```

`verify` 对照本地构建逐个校验静态文件，检查邀请链接、`/health` 和 WebSocket 握手，不创建玩家或战绩。也可运行 `npm run verify -- http://127.0.0.1:8787/` 检查本地实例。

后续更新沿用原来的 Worker 名、`GameLobby` 类、`LOBBY` 绑定和迁移历史，运行 `npm test` 后再发布。更换 Worker 名会得到独立存档。改动 Durable Object 类名或存储时，按 [Cloudflare 迁移指南](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/)追加迁移，保留旧标签。

## 运行方式

- [构建脚本](build-assets.mjs)把 [public/](../public/) 中的网页、字体和卡牌资源复制到 `.assets/`，统一更新引用版本并生成响应头。Workers Static Assets 直接返回匹配的文件。
- [Worker](worker.mjs)在 `/ws` 接收同源 WebSocket 连接。一个名为 `lobby` 的 Durable Object 统一分配四位房间号，沿用原版的 100 个玩家身份上限。新玩家到达上限时，只淘汰最久未上线的非活跃身份。
- [游戏规则](../game.mjs)和[战绩查询](../records.mjs)与 Node 版共用。房间快照、玩家资料、战绩都保存在该对象的 SQLite 中，无需另建 D1、KV 或常驻进程。
- [WebSocket 休眠](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)期间可保留连接，唤醒时从快照和连接信息恢复牌局。断线后保座 3 分钟，到期由持久化闹钟释放。翻牌排除记录始终保存在玩家设备上。

## 验证

`npm run build` 在本地执行 Wrangler 试构建。运行 `npm test` 会先构建，再用 Miniflare 测试页面、联机、强制休眠、掉线重连、接管身份和战绩。要实测完整的 3 分钟保座和房主交接，在 `workers/` 运行 `CHECK_EXPIRY=1 npm test`。

需要浏览器联机测试时，保持本地 Worker 运行，在仓库根目录另开终端执行以下命令。测试会创建本地身份和战绩。

```sh
npm ci
npx playwright install chromium
npm run test:ui -- http://127.0.0.1:8787/
```

## English

Keep the whole repository. With Node.js 24 (minimum 22.19), run `cd workers`, `npm ci`, `npm test` and `npm run dev`. Open [localhost](http://127.0.0.1:8787/) in two independent browser profiles. Local testing requires no Cloudflare credentials.

For a new deployment, sign in with `npx wrangler login`. Set an unused Worker name and a free hostname on your Cloudflare zone in [wrangler.jsonc](wrangler.jsonc). Keep the file valid JSON. Run `npm run deploy`, then `npm run verify` once DNS and TLS are active. This checks files, invitation links, health and the WebSocket handshake without creating a player.

Workers Static Assets serves the game. A single SQLite-backed Durable Object coordinates rooms, restores sessions after hibernation and holds disconnected seats for three minutes. Keep the Worker name and migration history on updates. The Cloudflare and Node sites have separate rooms, browser identities and results. Share a room link to keep everyone on the same site.
