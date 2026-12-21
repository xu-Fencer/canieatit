// Each card uses the shared 64 × 56 drawing space. Keep the order stable for saved matches.
const ink = '#292922',
  white = '#fffefa',
  light = '#fff7d6',
  coral = '#fa7265',
  red = '#e74d44',
  pink = '#ff97a2',
  orange = '#ffa446',
  gold = '#ffcd55',
  bread = '#f5b565',
  brown = '#c88b57',
  cream = '#ffe8c1',
  cocoa = '#935642',
  teal = '#64cbbb',
  green = '#5db470',
  leaf = '#8dce6e',
  blue = '#74bcee',
  lilac = '#ae90dd'
const shape = (fill, d, w = 2.85, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const line = (d, w = 2.55, c = ink) => shape('none', d, w, c)
const hi = (d) => line(d, 2.6, light)
const paint = (c, d) => shape(c, d, 0)
const dot = (x, y, r, c = ink, w = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`
const ring = (x, y, r, c) => dot(x, y, r, c, 2.85)
const oval = (x, y, rx, ry, c, w = 2.85) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`

export const meals = [
  [
    '汉堡',
    shape(bread, 'M9 35H55Q57 49 45 49L18 50Q6 49 9 35Z') +
      shape(cocoa, 'M11 27H53Q62 32 54 38Q29 41 10 38Q3 33 11 27Z') +
      shape(gold, 'M13 24L50 26L39 38Z') +
      shape(leaf, 'M10 21H54C63 29 54 34 46 28Q40 34 31 28Q23 34 17 29Q1 36 10 21Z') +
      shape(bread, 'M8 22C7 0 56 -2 56 22Q33 25 8 22Z') +
      hi('M17 16L20 14M29 11L32 10M41 15L44 16'),
  ],
  [
    '披萨',
    shape(gold, 'M7 14L53 25L15 51Z') +
      shape(bread, 'M6 16Q5 6 12 5Q41 1 58 22Q60 28 52 30Q36 12 6 16Z') +
      ring(21, 24, 4, coral) +
      ring(35, 30, 4, coral) +
      dot(20, 39, 3, red) +
      hi('M13 10Q22 8 29 10'),
  ],
  [
    '热狗',
    shape(bread, 'M10 29L37 8Q50 0 54 17L18 48Q0 47 10 29Z') +
      shape(coral, 'M7 37L45 7C55 -1 63 12 54 19L16 49C7 56 0 43 7 37Z') +
      shape(bread, 'M16 45L51 17C59 15 61 28 51 34L32 49Q19 56 16 45Z') +
      line('M11 39Q11 32 20 35Q23 35 22 29Q21 23 29 27Q34 27 32 21Q31 15 40 19Q44 20 44 13', 2.8, gold) +
      hi('M26 46L34 40'),
  ],
  [
    '薯条',
    shape(gold, 'M14 34L7 10L16 8L22 24L21 4H30L31 25L36 8L45 10L43 22L51 9L58 13L49 35Z') +
      shape(coral, 'M8 22L18 20Q29 32 45 21L56 22L49 51L15 50Z') +
      paint(gold, 'M31 29L34 35L42 36L36 41L37 47L31 44L25 47L26 40L21 36L28 35Z') +
      hi('M14 26L17 37'),
  ],
  [
    '鸡腿',
    shape(white, 'M34 33L23 45C26 52 14 55 12 48Q3 46 7 39Q9 36 15 38L27 26Z') +
      shape('#dc8446', 'M20 31C15 22 25 6 41 5C58 3 64 24 50 34Q32 46 20 31Z') +
      hi('M28 20Q31 14 38 13') +
      line('M43 28L44 27M49 20L50 19', 2.2),
  ],
  [
    '拉面',
    line('M15 10L53 4M16 10L53 11', 3) +
      shape(gold, 'M17 10V30H31L32 10Z') +
      line('M24 11L23 25', 2.2) +
      oval(32, 29, 26, 8, orange) +
      ring(42, 23, 9, white) +
      dot(42, 23, 4, gold) +
      shape(teal, 'M6 29Q29 33 58 28Q56 42 44 46L42 51H22L20 46Q9 43 6 29Z') +
      hi('M16 36Q28 39 49 35'),
  ],
  [
    '饺子',
    shape(
      cream,
      'M5 34Q4 26 11 23Q11 14 19 15Q24 6 31 12Q42 6 45 15Q53 15 54 24Q62 27 58 36Q54 47 30 45Q10 46 5 34Z',
    ) +
      line('M11 23L17 27M19 15L22 22M31 12L32 19M45 15L41 22M54 24L47 28', 2.6) +
      hi('M19 35Q26 39 37 37'),
  ],
  [
    '包子',
    shape('#fff1d7', 'M17 17Q17 8 25 10Q30 3 37 10Q47 6 48 17C69 38 49 50 31 49C11 50 -4 37 17 17Z') +
      line('M17 17L30 13L48 17M25 10L30 13L37 10M30 13Q22 16 20 26M30 13Q32 20 31 24M30 13Q40 16 42 24') +
      paint('#f3d197', 'M11 35Q28 48 54 33Q51 46 32 46Q14 46 11 35Z'),
  ],
  [
    '粽子',
    shape(leaf, 'M9 43Q4 42 9 33L27 7Q31 1 37 8L56 36Q60 42 53 45L29 51Z') +
      shape(green, 'M15 24Q31 36 49 25L57 38Q58 44 49 45L30 51L9 43Q4 41 8 34Z') +
      line('M29 50L34 32M11 30Q33 42 53 32', 3, cream) +
      shape(gold, 'M34 34Q10 21 18 36Q23 39 34 34Q48 22 48 33Q46 38 34 34Z', 2.1) +
      hi('M24 20L29 13'),
  ],
  [
    '饭团',
    shape(white, 'M6 38Q9 24 24 10Q33 1 42 11Q56 28 58 41Q58 49 49 49H14Q4 49 6 38Z') +
      shape('#40665c', 'M22 50L21 30Q31 28 43 30L42 50Z') +
      line('M15 34L17 31M24 21L26 20M35 15L36 17M46 25L44 23M50 36L51 39', 2.2) +
      line('M26 35V42', 2.3, teal),
  ],
  [
    '寿司',
    shape(white, 'M9 27H56V37Q54 48 46 45Q39 50 33 46Q25 50 20 45Q8 46 9 35Z') +
      shape(coral, 'M5 30Q7 7 33 10Q56 7 59 30Q33 24 5 30Z') +
      hi('M13 24L19 16M24 22L31 14M38 22L43 15M48 23L51 20') +
      shape('#40665c', 'M28 10Q33 8 38 10L39 46Q33 49 26 46Z') +
      line('M32 15V23', 2.4, teal),
  ],
  [
    '烤串',
    line('M7 50L55 4', 3.6) +
      shape(coral, 'M14 31L22 23L37 38L29 46Q24 47 14 31Z') +
      shape(leaf, 'M19 20L25 15L44 35L39 40Z') +
      shape('#e98c53', 'M25 19L36 10L50 24L41 35Z') +
      shape(gold, 'M35 9L43 4L57 18L52 25Z') +
      line('M19 33L23 29M30 22L35 17M35 27L40 22', 2.4),
  ],
  [
    '煎蛋',
    shape(white, 'M5 32Q2 21 15 17Q20 2 36 8Q44 10 49 20Q63 27 56 39Q51 49 35 45Q22 54 14 43Q6 42 5 32Z') +
      ring(31, 27, 12, gold) +
      hi('M24 26Q25 21 30 20'),
  ],
  [
    '牛排',
    shape(cocoa, 'M6 24L57 25Q62 44 42 47Q18 55 9 41Q5 37 6 24Z') +
      shape('#ef9786', 'M6 27Q6 8 25 7Q36 6 43 15C64 16 64 37 43 39Q5 49 6 27Z') +
      oval(43, 27, 8, 6, cream) +
      line('M14 25L23 16M16 34L31 18M25 36L32 29', 3, cocoa),
  ],
  [
    '三明治',
    shape(bread, 'M6 31L55 18L58 32L27 51L6 42Z') +
      shape(coral, 'M6 32L31 19L57 25L27 44Z') +
      shape(leaf, 'M5 25L40 14L57 21Q61 28 50 28Q47 36 40 34Q35 41 27 38Q21 41 16 34Q3 36 5 25Z') +
      shape(cream, 'M5 24L26 6L56 20L27 34Z') +
      line('M12 23L27 11L46 20', 2.8, bread),
  ],
  [
    '奶酪',
    shape(gold, 'M7 27L44 6Q57 10 57 19V41L7 50Z') +
      shape('#ffdf7b', 'M7 27L44 6Q56 10 57 19Z') +
      dot(22, 36, 5, orange) +
      dot(39, 39, 3, orange) +
      dot(48, 28, 4, orange) +
      dot(39, 16, 3, orange) +
      hi('M12 33V42'),
  ],
  [
    '蝴蝶结饼',
    line('M18 43C29 29 39 1 52 12C68 30 37 54 16 39C-2 25 13 0 26 15L45 42', 12) +
      line('M18 43C29 29 39 1 52 12C68 30 37 54 16 39C-2 25 13 0 26 15L45 42', 6.5, brown) +
      hi('M13 17L16 14M31 26L33 23M48 32L50 29'),
  ],
  [
    '培根',
    shape('#ef8478', 'M5 35Q28 36 24 22Q19 7 50 5L59 21Q41 24 43 32Q48 49 18 51Z') +
      line('M12 39Q34 40 31 25Q26 13 51 11M17 45Q42 44 37 29Q33 20 54 16', 3, cream),
  ],
  [
    '炸虾',
    shape(coral, 'M37 17Q35 1 48 4L47 12L57 12Q58 24 44 25Z') +
      shape(
        '#ffb64f',
        'M43 18Q51 22 45 30Q44 38 36 39Q33 46 24 45Q17 54 10 47Q3 40 10 34Q9 26 18 25Q17 19 26 18Q35 8 43 18Z',
      ) +
      line('M19 32L22 30M31 25L33 26M28 37L30 35', 2.3, brown) +
      hi('M14 40L16 38'),
  ],
  [
    '牛角包',
    shape(bread, 'M7 44C-3 4 63 -4 57 44L43 35Q32 27 20 36Z') +
      shape('#eda258', 'M11 20L21 13L24 34L15 39ZM41 13L52 18L49 39L40 34Z') +
      shape(bread, 'M19 10Q30 5 45 10L39 35L25 35Z') +
      hi('M26 15Q33 13 38 15'),
  ],
  [
    '玉米卷',
    shape(gold, 'M5 40Q6 6 29 9Q49 9 53 37Z') +
      shape(leaf, 'M5 34Q1 20 14 20Q15 7 26 14Q38 4 44 16Q55 13 55 27Q65 31 57 40L8 43Z') +
      ring(20, 26, 7, coral) +
      ring(44, 24, 6, coral) +
      shape('#ffda66', 'M9 45C6 12 55 10 59 45Q33 49 9 45Z') +
      dot(24, 34, 2, brown) +
      dot(34, 38, 2, brown) +
      dot(44, 31, 2, brown),
  ],
  [
    '爆米花',
    shape('#fff1b1', 'M11 28Q1 21 10 15Q7 7 20 10Q26 0 33 9Q43 1 46 10Q58 8 54 19Q62 23 52 30Z') +
      line('M17 18Q20 14 23 17M34 16Q38 11 42 16', 2.1, brown) +
      shape(coral, 'M10 23Q30 26 54 23L47 50H16Z') +
      paint(white, 'M18 25L25 26L27 49H21ZM38 26L46 25L42 49H36Z'),
  ],
  [
    '法棍',
    shape(bread, 'M8 38Q20 16 46 6Q63 0 55 19Q39 42 17 50Q1 54 8 38Z') +
      line('M17 32L26 41M27 23L36 32M38 15L47 24', 3, brown) +
      hi('M13 39L15 36M46 11L51 9'),
  ],
  [
    '火锅',
    shape(coral, 'M10 41L53 40L49 50L15 51Z') +
      line('M9 35Q-3 20 10 22M55 35Q66 19 54 22') +
      shape('#8aabc0', 'M8 25H56Q57 48 31 46Q8 46 8 25Z') +
      oval(32, 24, 24, 9, '#f58d48') +
      shape('#b8ced9', 'M23 26L27 6H37L41 26Q32 29 23 26Z') +
      line('M28 10H36', 2.2) +
      dot(16, 24, 3, leaf) +
      dot(47, 22, 3, cream) +
      hi('M16 36L22 39'),
  ],
  [
    '烧卖',
    shape('#ffdf9e', 'M15 10Q25 13 31 17Q43 8 49 12L45 24C55 42 46 49 31 49Q9 49 16 26L9 18Z') +
      shape(cream, 'M9 14L17 15L21 8L30 12L37 5L42 12L53 11L49 19Q45 26 33 22Q21 26 9 14Z') +
      dot(26, 15, 4, brown) +
      dot(39, 14, 4, leaf) +
      dot(33, 16, 5, orange) +
      line('M25 27L23 38M36 27L38 42'),
  ],
  [
    '鸡蛋',
    shape('#f3d3af', 'M18 38Q12 22 24 10Q36 -3 44 15C62 50 27 60 18 38Z') +
      hi('M22 24Q23 17 29 13') +
      dot(39, 38, 1.5, brown) +
      dot(42, 32, 1.4, brown),
  ],
  [
    '吐司',
    shape(brown, 'M15 47L14 24C-3 -2 67 -2 50 24L49 47Q33 52 15 47Z') +
      shape(cream, 'M20 43L20 22C4 6 60 5 44 22V43Z', 1.8) +
      shape(gold, 'M23 28L30 19L41 27L33 36Z', 1.5) +
      hi('M30 24L35 27'),
  ],
  [
    '章鱼烧',
    shape('#f5c686', 'M5 31L21 22L59 31L44 47L18 47Z') +
      ring(31, 18, 11, brown) +
      ring(18, 28, 11, bread) +
      ring(44, 28, 11, bread) +
      line('M24 15L34 19M29 11L38 14M11 25L21 30M15 22L26 27M37 25L47 30M41 22L51 26', 2.5, light) +
      dot(31, 12, 2, green) +
      dot(18, 26, 2, green) +
      dot(46, 23, 2, green),
  ],
  [
    '意面',
    oval(31, 36, 27, 12, white) +
      shape(gold, 'M11 35Q10 27 16 25Q14 12 33 14Q51 12 48 25Q55 27 52 35Q36 44 11 35Z') +
      line('M16 25Q36 32 48 25M16 31Q32 37 49 31', 2.2, brown) +
      shape(red, 'M17 20Q17 9 32 10Q48 10 47 19Q43 24 36 21Q29 29 24 21Z') +
      shape(leaf, 'M33 13Q35 2 48 5Q43 16 33 13Z', 2.1),
  ],
  [
    '麻花',
    line('M13 45Q11 31 30 30Q45 30 43 14Q43 8 50 8M9 39Q29 50 28 27Q26 9 46 18Q54 22 56 14', 10) +
      line('M13 45Q11 31 30 30Q45 30 43 14Q43 8 50 8M9 39Q29 50 28 27Q26 9 46 18Q54 22 56 14', 5, bread) +
      line('M28 34L28 22M39 27L43 18', 8.4) +
      line('M28 36L28 22M39 27L43 18', 4.8, gold),
  ],
]

export const sweets = [
  [
    '冰淇淋',
    shape(bread, 'M16 23L48 23L34 51Q32 54 30 51Z') +
      line('M24 31L35 43M39 31L28 42', 2.2, brown) +
      shape(pink, 'M13 26Q8 21 15 17Q15 4 31 4Q45 3 48 16Q57 22 50 27Q46 32 39 28Q33 34 27 27Q19 33 13 26Z') +
      hi('M21 16Q22 11 28 10') +
      dot(35, 14, 2, white) +
      line('M38 18L41 21', 2.4, red),
  ],
  [
    '甜甜圈',
    ring(32, 28, 23, bread) +
      shape(
        pink,
        'M11 25C12 -2 54 0 53 26Q47 25 48 33Q46 41 40 35Q35 31 32 40Q26 45 23 37Q23 27 17 32Q10 34 11 25Z',
        2.5,
      ) +
      ring(32, 26, 7, white) +
      hi('M19 20L22 17M36 14L39 16M41 30L44 28') +
      line('M27 11L29 14M45 19L47 22M19 25L22 27', 2.5, teal),
  ],
  [
    '蛋糕',
    shape(bread, 'M7 24L39 10L57 19V44L8 50Z') +
      paint(pink, 'M9 37L55 31V37L9 43Z') +
      shape(white, 'M7 24L38 9Q54 9 57 19Q54 34 45 25Q40 32 31 27Q28 40 21 30L7 33Z') +
      line('M7 24L57 19', 2.3) +
      ring(38, 11, 7, coral) +
      hi('M35 10L37 8'),
  ],
  [
    '奶茶',
    shape('#e2b383', 'M14 17H50L46 49Q34 53 19 50Z') +
      shape(cream, 'M14 18H50L49 26Q36 23 15 28Z', 0) +
      shape(teal, 'M11 13L52 12L53 19L12 20Z') +
      shape(teal, 'M31 13L37 3L44 4L39 13Z') +
      [
        [24, 44],
        [32, 45],
        [41, 43],
        [30, 37],
        [38, 35],
      ]
        .map(([x, y]) => dot(x, y, 3))
        .join('') +
      hi('M21 26L22 36'),
  ],
  [
    '冰棍',
    shape(bread, 'M19 32L26 37L17 51Q10 53 10 46Z') +
      shape(coral, 'M14 31L25 11C35 -6 62 10 49 27L37 44Z') +
      paint('#ffafb3', 'M20 30L30 13Q34 7 39 10L25 33Z') +
      hi('M40 26L44 19M24 24L30 14'),
  ],
  [
    '饼干',
    shape(bread, 'M53 26Q59 48 35 51Q11 51 9 29Q9 5 34 5Q32 15 41 15Q39 25 53 26Z') +
      [
        [20, 22],
        [31, 28],
        [18, 36],
        [34, 42],
        [45, 33],
        [27, 13],
      ]
        .map(([x, y]) => dot(x, y, 3.1, cocoa))
        .join('') +
      hi('M15 24L17 18'),
  ],
  [
    '棒棒糖',
    line('M13 50L31 32', 5) +
      ring(38, 21, 17, pink) +
      line('M53 23C51 32 35 39 27 26C19 11 43 3 47 19C50 28 36 32 33 23Q30 17 38 17Q42 17 41 22', 3.3, light),
  ],
  [
    '糖果',
    shape(teal, 'M18 25L3 21L7 31L4 41Q11 43 23 35ZM44 19L55 12L56 19L61 28L44 30Z') +
      shape(pink, 'M17 31Q15 20 28 16Q43 11 47 25Q50 37 36 41Q21 44 17 31Z') +
      line('M23 22L33 39M33 17L43 34', 3.5, light),
  ],
  [
    '巧克力',
    shape(cocoa, 'M12 31L34 4L55 19L32 49Z') +
      line('M23 18L44 33M29 11L50 26M44 12L21 39') +
      shape(cream, 'M10 27L22 24L24 30L34 30L37 42L28 48Z') +
      shape(coral, 'M7 37L15 27L31 35L32 44L26 52Z') +
      hi('M14 36L16 33'),
  ],
  [
    '布丁',
    oval(32, 42, 27, 8, teal) +
      shape('#ffdc7b', 'M12 39L18 14H46L52 39Q34 48 12 39Z') +
      shape(cocoa, 'M17 20L18 13Q31 6 46 13L48 23Q46 33 40 24Q36 20 31 24Q28 31 23 24Q22 22 17 20Z') +
      line('M19 14Q32 19 45 14', 2.2, bread) +
      hi('M21 29L19 35'),
  ],
  [
    '糖葫芦',
    line('M12 51L48 3', 3.4) +
      [
        [21, 38],
        [31, 25],
        [41, 12],
      ]
        .map(([x, y]) => ring(x, y, 8.7, red) + hi(`M${x - 4} ${y - 1}l3 -3`))
        .join(''),
  ],
  [
    '华夫饼',
    shape(bread, 'M8 23L37 5L57 28L25 50Z') +
      line('M14 20L32 44M23 14L41 38M31 10L49 33M12 30L42 11M17 37L48 18M22 43L53 24', 2.5, brown) +
      shape(gold, 'M23 23L33 17L41 26L31 33Z', 2.1) +
      hi('M28 23L32 21'),
  ],
  [
    '纸杯蛋糕',
    shape(lilac, 'M12 28L53 27L46 50H19Z') +
      line('M23 33L26 46M32 34L33 46M42 34L39 46', 2.2, light) +
      shape(
        '#fff3d4',
        'M9 26Q8 19 17 17Q14 11 25 11Q26 4 38 7Q34 11 43 12Q50 15 46 20Q56 21 55 28Q48 34 32 30Q13 33 9 26Z',
      ) +
      line('M17 17Q27 23 46 20M26 11Q34 15 43 12', 2.3, brown) +
      dot(23, 26, 2, red) +
      dot(37, 24, 2, teal),
  ],
  [
    '马卡龙',
    shape(pink, 'M6 34Q7 24 26 25Q48 25 47 38Q47 51 27 51Q5 51 6 34Z') +
      shape(white, 'M6 34Q28 38 47 34V41Q25 44 6 40Z', 2.3) +
      shape(teal, 'M17 17C13 1 59 0 58 15Q57 25 37 26Q19 27 17 17Z') +
      shape(white, 'M17 14Q37 17 58 11V17Q39 23 17 19Z', 2.3) +
      hi('M24 11L30 9M14 31L21 29'),
  ],
  [
    '蜂蜜',
    shape(gold, 'M19 14H45Q53 24 51 40Q50 51 42 51H22Q13 50 13 39Q11 24 19 14Z') +
      shape(brown, 'M15 6H48V15H15Z') +
      shape(cream, 'M14 25H50V42H14Z') +
      shape(orange, 'M32 27L39 31L39 37L32 40L25 37V31Z', 2.2) +
      hi('M20 10H31'),
  ],
  [
    '棉花糖',
    shape(white, 'M26 30L40 30L34 52H31Z') +
      shape(pink, 'M16 30Q4 26 12 15Q12 7 23 9Q32 -2 41 8Q54 6 52 17Q61 30 47 32Q42 41 32 35Q17 41 16 30Z') +
      hi('M18 18Q19 12 26 14M30 10L34 9'),
  ],
  [
    '松饼',
    oval(32, 39, 25, 10, bread) +
      oval(33, 32, 25, 10, bread) +
      oval(31, 24, 25, 11, bread) +
      shape('#d78944', 'M17 21Q24 13 45 17Q54 22 44 26Q42 39 38 39Q34 38 34 30Q27 33 25 26Q14 27 17 21Z', 2) +
      shape(gold, 'M22 15L34 10L43 17L30 22Z', 2.2) +
      hi('M29 15L33 14'),
  ],
  [
    '牛奶',
    shape(white, 'M14 17L21 9L21 4H43V9L50 16V51H14Z') +
      shape(blue, 'M14 18H37L43 10H21Z') +
      shape('#b6e0ef', 'M37 18L43 9L50 16V51H37Z') +
      line('M21 10H43M37 18L50 16') +
      paint(blue, 'M25 23Q41 41 25 43Q10 42 25 23Z') +
      hi('M22 37L23 33'),
  ],
  [
    '咖啡',
    line('M21 13Q16 9 21 4M31 13Q26 8 31 3M41 13Q36 9 41 4', 2.45) +
      shape(cream, 'M43 23Q61 16 58 29Q57 38 42 37Z') +
      shape(teal, 'M9 21L49 21Q49 44 30 45Q10 44 9 21Z') +
      oval(29, 21, 20, 5, cocoa) +
      line('M8 47Q30 53 56 46', 3) +
      hi('M16 30L20 36M20 21L30 20'),
  ],
  [
    '柠檬水',
    line('M31 30L39 7L53 5', 3.2) +
      shape('#dbf5f5', 'M15 14H48L44 51H20Z') +
      paint('#ffde61', 'M18 24L45 21L42 49H22Z') +
      ring(17, 16, 11, gold) +
      line('M9 16H25M17 8V24M11 10L23 22M11 22L23 10', 2, light) +
      hi('M26 33L27 42') +
      dot(36, 29, 2.5, light) +
      dot(34, 38, 2, light),
  ],
  [
    '可乐',
    shape('#b7ced9', 'M18 6H46L49 14V44L45 51H19L15 44V13Z') +
      shape(red, 'M15 13H49L49 45H15Z', 2.5) +
      paint(white, 'M16 32Q25 21 35 25Q44 28 48 19V26Q42 35 32 31Q24 28 16 38Z') +
      hi('M21 17V23'),
  ],
  [
    '绿茶',
    shape(leaf, 'M11 18L52 17L48 45Q29 53 16 46Z') +
      shape(cream, 'M12 25Q33 31 51 24L49 39Q32 46 15 40Z', 2.2) +
      oval(31.5, 17, 20.5, 7, '#bcd964') +
      shape(green, 'M25 34Q31 26 39 31Q34 40 25 34Z', 1.9) +
      line('M25 17Q33 11 38 16', 2.3, green),
  ],
  [
    '果冻',
    shape(
      '#dd8bca',
      'M7 40L15 16Q16 11 23 10Q31 4 39 10Q49 8 50 18L57 39Q56 47 47 46Q39 53 32 48Q20 53 16 46Q6 46 7 40Z',
    ) +
      line('M16 46L22 24M32 48L32 27M47 46L42 25M15 17Q32 25 49 17', 2.2, '#8d508f') +
      hi('M27 13L35 12M15 26L13 35'),
  ],
  [
    '蛋挞',
    shape('#acbfcb', 'M7 26L13 41Q33 52 52 41L57 26Z') +
      line('M18 35L21 43M30 35L31 46M42 35L40 45', 2.2) +
      oval(32, 24, 26, 14, bread) +
      oval(32, 24, 20, 9, gold, 2.1) +
      paint(brown, 'M25 19L36 20L30 25ZM39 24L46 21L43 26L38 27Z') +
      hi('M18 25L21 22'),
  ],
  [
    '月饼',
    shape(
      brown,
      'M8 25Q5 17 12 14Q12 7 21 8Q25 2 32 6Q39 2 44 8Q51 7 52 15Q60 18 56 26Q61 32 55 37Q55 45 46 45Q43 53 35 49Q28 54 21 49Q14 50 12 42Q5 40 9 33Q3 29 8 25Z',
    ) +
      ring(32, 28, 18, bread) +
      line('M24 39Q27 35 27 27V17H39V39L36 38M27 24H38M27 31H38', 2.7, cocoa) +
      hi('M20 22L23 18'),
  ],
  [
    '蛋糕卷',
    shape(bread, 'M6 31Q6 15 33 7Q57 1 59 26Q58 40 32 47Z') +
      ring(23, 31, 17, cream) +
      line('M36 32Q34 14 19 20Q6 26 16 38Q22 46 29 38Q32 28 23 28L22 33', 3.5, pink) +
      hi('M34 12L42 11'),
  ],
  [
    '姜饼人',
    shape(
      brown,
      'M25 23C8 4 53 -6 40 22C61 10 63 34 42 32Q56 52 43 51L32 42L21 52Q6 51 21 32Q3 35 7 23Q12 16 25 23Z',
    ) +
      dot(27, 12, 1.7) +
      dot(37, 12, 1.7) +
      line('M28 17Q32 21 36 17', 2, light) +
      dot(32, 27, 2.6, red) +
      dot(32, 35, 2.6, green) +
      hi('M16 24L14 28M48 23L50 28'),
  ],
  [
    '拐杖糖',
    line('M13 20Q13 -1 34 12L51 47', 11) +
      line('M13 20Q13 -1 34 12L51 47', 5.6, white) +
      line('M11 17L16 20M17 8L21 12M28 8L28 13M33 20L38 18M38 30L43 28M43 40L48 38M48 48L53 46', 3.7, red),
  ],
  [
    '刨冰',
    shape('#c8ebfc', 'M8 31Q3 21 12 19Q11 12 20 12Q28 0 37 7Q50 6 50 17Q62 22 55 30Z') +
      paint(coral, 'M14 20Q14 14 21 14Q29 4 38 9Q48 10 48 18Q42 24 38 18Q33 29 28 19Q21 15 14 20Z') +
      shape(blue, 'M6 29Q32 32 58 29Q55 42 37 43L39 48H45V51H20V48H25L27 43Q11 44 6 29Z') +
      hi('M16 35L23 38'),
  ],
  [
    '草莓派',
    shape(brown, 'M6 21L13 40Q32 48 52 40L58 21Z') +
      oval(32, 22, 26, 12, bread) +
      oval(32, 22, 21, 9, red, 2.2) +
      line('M14 19L30 30M25 14L45 28M39 14L51 22M13 24L30 14M23 29L45 16M37 30L51 20', 3.1, cream),
  ],
]
