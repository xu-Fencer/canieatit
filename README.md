<p align="center">
  <a href="https://hhh.cloudcold.top/canieatit/"><img src="docs/media/banner.png" width="100%" alt="能吃吗 · Can I Eat It? 一桌人，一人一部手机"></a>
</p>

<h1 align="center">全桌都知道你是谁，只有你不知道。</h1>

<p align="center">
  <strong>2–4 人面对面猜牌</strong>　·　每人一部手机　·　浏览器即开即玩
</p>

<p align="center">
  <a href="https://hhh.cloudcold.top/canieatit/"><strong>开一桌 ↗</strong></a>　 ·　
  <a href="https://github.com/xu-Fencer/canieatit/releases/latest">60 秒预告</a>　 ·　
  <a href="docs/media/deck.svg">翻看 280 张牌</a>　 ·　
  <a href="docs/self-hosting.md">自己部署</a>　 ·　
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/xu-Fencer/canieatit/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/xu-Fencer/canieatit/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Node.js 22.13+" src="https://img.shields.io/badge/Node.js-22.13%2B-28765e">
  <img alt="WebSocket and SQLite" src="https://img.shields.io/badge/WebSocket-SQLite-ffcf39?labelColor=292922">
</p>

> “我能吃吗？”　“能。”<br>
> “我会动吗？”　“会。”<br>
> “我有八只脚吗？”<br>
> 桌对面的人开始数了。

把手机立在桌上。你能看到朋友分别是西瓜、火箭和甜甜圈，轮到自己，只有一个问号。把问题留给桌友，把排除、猜牌和记分交给手机。

[![从提问到揭晓的动画片段，点击查看完整预告](docs/media/teaser.gif)](https://github.com/xu-Fencer/canieatit/releases/latest)

## 今晚第一局

可以在[原站](https://hhh.cloudcold.top/canieatit/)或 [Cloudflare 站](https://canieatit.cloudcold.top/)开桌。两个站点的房间、玩家身份和战绩各自独立。把邀请链接发给桌友，就能进到同一个站点。

1. **入座。** 一个人[创建房间](https://hhh.cloudcold.top/canieatit/)，其余人点邀请链接或输入四位房间号。按现实中的顺时针方向坐好。无需注册。
2. **问一句。** 房主选择牌组并发牌。每人面前是同样的 24 张候选牌，每个人要猜的答案不同。只能问桌友能用“是”或“不是”回答的问题。
3. **翻几张。** 点掉不符合线索的牌，再点就能恢复。排除动作只有自己看得见。
4. **大胆猜。** 点「我要猜！」再选一张。第一个猜中自己的人获胜。每人三颗心，猜错扣一颗，冷却 15 秒。全桌都用完则平局。

![游戏横屏。左侧是 24 张候选牌，右侧是顺时针座位、答案、爱心和胜场](docs/media/table.png)

**想随便聊就选自由模式。** 谁想到了谁就猜。**想按顺序来就选轮流模式。** 每轮只由高亮的玩家猜一次。有人提议换轮时，桌友点亮起的同方向按钮即可确认。发起人可以撤票。前进或后退后有 3 秒防误触。

房主可以在右上角「⋯」中途切换。牌面、翻牌、爱心、冷却和胜场都保留，尚未通过的投票会清空。

<details>
<summary><strong>看看竖屏和牌库</strong> · 8 个主题可以混着玩</summary>

<p align="center"><img src="docs/media/phone.png" width="28%" alt="竖屏下小麦排除了 20 张牌"><img src="docs/media/packs.png" width="70%" alt="浮窗中的八组牌"></p>

果蔬摊、日用百货、动物朋友、海底世界、美食小吃、甜点饮品、交通出行、运动玩具。默认全选，所有所选牌混匀后随机抽取 24 张，不按主题均分。想试试纯海洋局？只勾选「海底世界」即可。

</details>

## 在本机跑起来

推荐 Node.js 24，最低 22.13。前端无需构建，运行时仅依赖 `ws`。

```sh
git clone https://github.com/xu-Fencer/canieatit.git
cd canieatit
npm ci
npm start
```

打开 [本地游戏](http://127.0.0.1:3987/)。一个普通窗口加一个隐私窗口就能测试两人局。两个普通标签页共享同一个身份。要让朋友通过手机访问，请按[自托管指南](docs/self-hosting.md)配置 HTTPS 与 WebSocket。

也可以[部署到 Cloudflare Workers](workers/README.md)，用自定义域名开桌。页面由 Workers Static Assets 托管，联机和存档交给 Durable Objects，无需自备服务器。

## 一桌游戏背后

| 想看什么 | 从哪里读起 |
| --- | --- |
| 自己的答案怎么藏起来 | [共享游戏逻辑](game.mjs) 为每个座位分别生成状态，结算前自己的答案字段始终为空。 |
| 翻过的牌怎么找回来 | [app.js](public/app.js) 在本地保存随机身份和当前牌局的排除记录。清除站点数据会失去原身份。 |
| 换桌后还记得什么 | SQLite 保存玩家资料和已结束的对局。最多 100 个身份，满员时优先淘汰最久未上线且无活动会话的身份。 |
| 断线和重启有什么区别 | 两个版本都保座 3 分钟。[Node 服务](server.mjs)重启时会关闭房间。[Workers 版](workers/worker.mjs)会保存房间，休眠后能继续对局。 |
| 画一张自己的牌 | [图鉴](docs/media/deck.svg) 直接来自 [SVG 画稿](public/art.js)。先读[加牌指南](CONTRIBUTING.md)，保留历史战绩依赖的编号。 |

`npm test` 运行规则、发牌、联机和数据库测试。浏览器测试覆盖 10 种视口以及两人、三人、四人对局，详见[开发与测试](docs/self-hosting.md#开发与测试)。

## 制作与署名

中英文标题、卡名与昵称用[站酷快乐体](public/OFL.txt)，界面使用 [Noto Sans SC](public/Noto-OFL.txt)。预告片的两种角色拟声由 [animalese-js](https://github.com/moeru-ai/animalese-js) 自带的 Nova 和 Onyx 音库生成（AI 合成），搭配 Bryan Teoh 的音乐与 Kenney 音效。详见[素材和许可清单](docs/credits.md)。

第三方素材按各自许可使用。仓库未对原创代码、画稿或动画另行授予开放许可。

<p align="center"><a href="https://hhh.cloudcold.top/canieatit/"><strong>把手机立好，问出第一句 ↗</strong></a></p>
