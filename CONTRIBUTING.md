# 一起来做牌 · Contributing

最有用的反馈来自真实的一桌人。可以[提一个点子](https://github.com/xu-Fencer/canieatit/issues/new?template=idea.yml)，说说几个人玩、问了什么、哪一步让大家停下来了。也欢迎[报告故障](https://github.com/xu-Fencer/canieatit/issues/new?template=bug.yml)。请遮住邀请链接、房间号和本机 ID。

## 设计一组新牌

先画三张给同桌的人看。把牌缩到手机上的大小，遮住名字，他们还能认出来吗？比如同样是圆的，篮球靠弧线，西瓜靠瓜皮，闹钟靠两个铃铛。

1. 在 [全部卡牌](docs/media/deck.svg) 查重。只使用原创或有明确授权的作品，并记录作者、素材链接和许可。
2. 参考 [wildlife.js](public/wildlife.js) 的画法。画布为 64 × 56，黑色圆角描边、少量亮色和高光即可。不要在 SVG 中加入脚本或外部资源。
3. 在 [art.js](public/art.js) 的牌序末尾追加新组，再更新 [packs.js](public/packs.js)。每组至少 24 张，保证只选一组也能开局。已用过的 ID 关联历史战绩，请勿重排。
4. 运行 `node scripts/gallery.mjs` 刷新图鉴，检查字体覆盖，更新 [图案测试](test/art.test.mjs)、发牌范围和界面测试中的数量断言。
5. 运行下列检查。涉及布局的改动请附一横一竖两张图，说明测试设备或视口。

```sh
npm ci
npm test
npx playwright install chromium
npm run test:layout
npm run test:ui
```

## English

For a bug, tell us which seat tapped what, on which browser, and what the other players saw. Remove room codes and browser IDs. For a new theme, start with three original sketches in an issue. Keep card IDs stable, append packs of at least 24 cards, regenerate the gallery with `node scripts/gallery.mjs`, and run the checks above.
