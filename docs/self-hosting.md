# 把《能吃吗》架在自己的域名下

一台机器、一个 Node.js 进程就能开桌。Node 同时提供网页、WebSocket 联机和 SQLite 存档。前端无需构建，静态站点托管本身无法承担联机服务。

想让 Cloudflare 托管页面、联机和战绩，可以直接看 [Workers 部署指南](../workers/README.md)。下文介绍自建 Node 服务。

[本机试玩](#本机试玩) · [部署到域名](#部署到域名) · [备份与升级](#备份与升级) · [开发与测试](#开发与测试) · [English](#english)

## 本机试玩

推荐 Node.js 24，最低 22.13。在项目根目录安装依赖并启动服务。

```sh
npm ci
npm start
```

1. 用两个独立的浏览器配置文件打开 [本地游戏](http://127.0.0.1:3987/)。一个普通窗口加一个隐私窗口也可以。
2. 一方创建房间，另一方输入四位房间号。房主开始发牌。
3. 翻一张牌，检查桌友那边是否仍然朝上。每人应只看得到别人的答案。

同一浏览器配置文件内的标签页共享玩家 ID。用两个标签页模拟两个人时，后开的页面会接管身份。

## 部署到域名

下面以同一台服务器上的 Node 和 Caddy 为例。先把自己的域名解析到服务器，并按 [Caddy 自动 HTTPS 要求](https://caddyserver.com/docs/automatic-https)配置好证书和网络。客户端用浏览器的 [crypto.randomUUID()](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID) 生成身份，手机访问时请使用 HTTPS。

### 1. 配置并启动进程

在部署目录运行 `npm ci --omit=dev`，复制 [环境变量示例](../.env.example) 为 `.env`。把示例域名改成玩家实际打开的地址。以下设置适用于游戏首页为 `https://play.example.com/` 的场景。

```dotenv
NODE_ENV=production
PUBLIC_ORIGIN=https://play.example.com
PORT=3987
DB_PATH=./canieatit.sqlite
```

| 变量 | 如何填写 |
| --- | --- |
| `NODE_ENV` | 生产部署填 `production`，启用来源校验和连接、建房频率限制。 |
| `PUBLIC_ORIGIN` | 只填浏览器地址的协议、主机和非默认端口，例如 `https://play.example.com:8443`。即使游戏在子目录，也省略路径。配置后仅允许该来源的生产 WebSocket 请求。省略该项会沿用原站来源。 |
| `PORT` | 默认 `3987`。服务仅监听本机 `127.0.0.1`，修改端口时同步调整代理。 |
| `DB_PATH` | 默认落在工作目录下的 `canieatit.sqlite`。长期运行时建议使用持久化目录里的绝对路径，提前建立目录并授予服务用户写权限。设成 `:memory:` 可临时试玩，退出即清空。 |

用 Node 的 [环境文件选项](https://nodejs.org/api/cli.html#--env-filefile) 启动。普通的 `npm start` 只读取进程已设置的环境变量。

```sh
node --env-file=.env server.mjs
```

在另一个终端执行 `curl -fsS http://127.0.0.1:3987/health`，应返回 `ok`。需要长期运行时，将上述启动命令和项目工作目录交给进程管理器。房间和当前牌局在内存中，请保持单进程运行。

### 2. 代理网页和 WebSocket

在 Caddyfile 里使用你的域名。下面的 [反向代理](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) 同时处理页面和 WebSocket。代理覆盖客户端 IP 请求头，供应用计算连接频率。

```caddyfile
play.example.com {
    reverse_proxy 127.0.0.1:3987 {
        header_up X-Real-IP {remote_host}
    }
}
```

**已有站点，想放在子目录？** 将下面的片段放在站点块中，替代上面的根路径代理。末尾的斜杠用于解析相对资源和邀请链接。[handle_path](https://caddyserver.com/docs/caddyfile/directives/handle_path) 转发时会去掉路径前缀，因此 `/canieatit/ws` 到达 Node 时为 `/ws`。

```caddyfile
redir /canieatit /canieatit/ 308
handle_path /canieatit/* {
    reverse_proxy 127.0.0.1:3987 {
        header_up X-Real-IP {remote_host}
    }
}
```

使用 Nginx 时，给已配置 HTTPS 的站点加入下面两个 `location` 块即可。Nginx 需要显式转发 [WebSocket 升级请求](https://nginx.org/en/docs/http/websocket.html)。

```nginx
location = /canieatit {
    return 308 /canieatit/$is_args$args;
}

location /canieatit/ {
    proxy_pass http://127.0.0.1:3987/;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 90s;
}
```

### 3. 用两台手机验收

打开域名下的游戏地址，确认连接图标正常。一人创建房间并分享邀请链接，另一人加入。房主选择「轮流模式」再开局。两人依次点「下一轮」，检查两边的轮次是否同步。若一直重连，可从下面几项排查。

| 现象 | 优先检查 |
| --- | --- |
| 页面打开，WebSocket 返回 403 | 将浏览器地址的 `location.origin` 与 `PUBLIC_ORIGIN` 对照，检查协议、主机和端口，修改后重启进程。 |
| 能访问首页，但脚本或 `ws` 路径 404 | 检查首页地址末尾的斜杠和代理去掉的前缀。 |
| 反向代理返回 502 | 从服务器本机检查 `/health`，核对代理端口和服务进程。 |
| 重启后战绩消失 | 检查 `DB_PATH` 是否指向持久化文件。切换浏览器或域名也会改变本机身份。 |

## 备份与升级

- SQLite 记录玩家资料和已结算对局，最多保留 100 个身份。新增身份达到上限时，服务淘汰最久未上线且没有活跃会话的身份，其他玩家的相关记录匿名保留。
- 当前牌局随进程退出而结束。升级前先等桌友结算，再备份、更新代码、运行 `npm ci --omit=dev` 并重启。数据库请放在 `public/` 和构建发布目录之外。
- 已安装 SQLite 命令行工具时，可用 [`.backup`](https://www.sqlite.org/cli.html) 获取一致的备份。把两个文件名替换为实际路径，备份文件名每次使用新名称。

```sh
sqlite3 canieatit.sqlite ".backup canieatit-backup.sqlite"
sqlite3 canieatit-backup.sqlite "PRAGMA integrity_check"
```

## 开发与测试

```sh
npm ci
npm test
npx playwright install chromium
npm run test:layout
npm run test:ui
```

- `npm test` 覆盖卡牌与头像、联机逻辑、SQLite 记录和来源配置，运行时无需浏览器。
- 两个浏览器脚本会分别启动临时本地服务，使用内存数据库，退出时释放端口。截图位于 `test-results/`。
- `npm run test:layout` 检查 10 种屏幕尺寸，包括横屏、竖屏和弹窗。
- `npm run test:ui` 依次模拟 2、3、4 人独立设备。只测四人可执行 `npm run test:ui -- 4`。安装 WebKit 后，可运行 `npm run test:ui -- 2 webkit`。已有浏览器可通过 `CHROMIUM` 或 `WEBKIT` 指定可执行文件。
- 若显式提供 URL，如 `npm run test:ui -- https://staging.example.com/canieatit/ 4`，脚本会在目标实例产生测试身份和战绩。请使用独立测试库。
- [CI](../.github/workflows/ci.yml) 在 Node.js 22 和 24 上运行单元和联机测试，并在 24 上补跑 Chromium 布局和多人流程。Linux 系统缺少浏览器依赖时，可参考 [Playwright 的 CI 指南](https://playwright.dev/docs/ci) 使用 `npx playwright install --with-deps chromium`。

## English

For serverless hosting, see the [Cloudflare Workers guide](../workers/README.md#english).

Use Node.js 24 (minimum 22.13). Run `npm ci` and `npm start`, then open [the game](http://127.0.0.1:3987/) in two separate browser profiles. Each profile represents one player.

For self-hosting, install with `npm ci --omit=dev`. Copy `.env.example` to `.env`, set `PUBLIC_ORIGIN` to the exact HTTPS browser origin without a path, and put `DB_PATH` on persistent storage. Start with `node --env-file=.env server.mjs`. Proxy both HTTP and WebSockets to `127.0.0.1:3987` using the examples above. Keep one Node process. Restarting ends active games. SQLite retains completed matches.

Run `npm test` for the core suite. Install Chromium with `npx playwright install chromium`, then run `npm run test:layout` and `npm run test:ui`. Both launch isolated servers by default.
