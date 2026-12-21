// Append new ranges without moving earlier IDs: saved match history uses card numbers.
export const packs = [
  { name: '果蔬摊', start: 0, size: 50, cover: [0, 2, 7] },
  { name: '日用百货', start: 50, size: 50, cover: [56, 50, 59] },
  { name: '动物朋友', start: 100, size: 30, cover: [100, 102, 101] },
  { name: '海底世界', start: 130, size: 30, cover: [130, 132, 131] },
  { name: '美食小吃', start: 160, size: 30, cover: [160, 161, 163] },
  { name: '甜点饮品', start: 190, size: 30, cover: [190, 191, 193] },
  { name: '交通出行', start: 220, size: 30, cover: [220, 221, 223] },
  { name: '运动玩具', start: 250, size: 30, cover: [250, 251, 253] },
]
export const allPacks = packs.map((_, id) => id)
export const livesPerGame = 3
