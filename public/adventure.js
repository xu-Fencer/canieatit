// Vehicle and play illustrations use the card deck's original 64 × 56 drawing area.
const ink = '#292922',
  white = '#fffefa',
  glass = '#b3e3f5',
  steel = '#aec6d6',
  blue = '#458aca',
  sky = '#74bcee',
  teal = '#64cbbb',
  green = '#5db470',
  lime = '#a1d66d',
  red = '#fa7265',
  gold = '#ffcd55',
  orange = '#ffa446',
  pink = '#ff97a2',
  purple = '#ae90dd',
  cream = '#ffe8c1',
  brown = '#c88b57'
const shape = (c, d, w = 2.85, s = ink) =>
  `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const line = (d, w = 2.65, c = ink) => shape('none', d, w, c)
const hi = (d) => line(d, 2.45, '#fff7d6')
const ring = (x, y, r, c, w = 2.8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`
const dot = (x, y, r = 1.8, c = ink) => ring(x, y, r, c, 0)
const wheel = (x, y, r = 6) => ring(x, y, r, '#596674') + dot(x, y, r * 0.44, white)
const wave = line('M4 48Q11 53 18 48Q25 53 32 48Q39 53 46 48Q53 53 60 48', 2.4, blue)

export const vehicles = [
  [
    '小汽车',
    shape(red, 'M5 38V29Q5 25 13 24L21 12Q24 8 38 10Q42 10 49 24Q59 25 59 32L58 40L6 41Z') +
      shape(glass, 'M15 24L22 13Q25 10 38 11Q42 11 48 24Z') +
      line('M31 12V24M33 30H37') +
      hi('M11 30H18') +
      dot(54, 31, 3, gold) +
      wheel(17, 41, 7) +
      wheel(46, 41, 7),
  ],
  [
    '飞机',
    shape(sky, 'M23 25L7 13L13 9L36 16Z') +
      shape(white, 'M15 31L46 8Q55 2 59 8Q63 13 53 20L19 41L9 45L4 29L9 26Z') +
      shape(sky, 'M31 30L35 51L42 47L44 23') +
      line('M50 8L54 14M6 35L13 33', 3, blue) +
      dot(42, 18) +
      dot(36, 22) +
      dot(30, 26),
  ],
  [
    '自行车',
    ring(14, 37, 10, white, 3.3) +
      ring(50, 37, 10, white, 3.3) +
      line('M14 37L25 20L44 20L31 37L14 37M31 37L22 14M50 37L41 9', 3.6, blue) +
      line('M18 13H26M41 9H48Q54 9 51 14M31 37L34 42H37', 3) +
      ring(31, 37, 3, gold, 2),
  ],
  [
    '热气球',
    shape(red, 'M24 38C5 26 11 3 32 3Q51 3 51 19Q51 29 40 38Z') +
      shape(gold, 'M29 38Q16 12 32 3Q48 11 35 38Z', 2.3) +
      line('M25 38L27 45M39 38L37 45') +
      shape(brown, 'M24 44H40L38 52H26Z') +
      hi('M17 20Q17 14 21 11'),
  ],
  [
    '火车',
    shape(teal, 'M6 29V17H26V39H7ZM26 23H50Q56 23 56 34V40H26Z') +
      shape(orange, 'M4 17L6 11H27L30 17ZM41 23L39 13H49L48 23ZM48 40H55L60 47H46Z') +
      shape(glass, 'M12 22H21V31H12Z', 2.2) +
      line('M34 25V37M44 7Q44 3 50 5Q56 9 60 4', 2.5) +
      ring(18, 42, 9, red) +
      dot(18, 42, 3) +
      wheel(39, 44, 6) +
      dot(53, 29, 2.5, gold),
  ],
  [
    '摩托车',
    wheel(14, 39, 10) +
      wheel(50, 39, 10) +
      line('M14 39L24 28H46M50 39L39 13H33', 4) +
      shape(red, 'M6 24Q13 15 25 23Q36 12 43 23L35 38H26Q21 24 6 24Z') +
      shape(ink, 'M10 18H24L26 23H12Z') +
      shape(gold, 'M42 15L51 13L52 23L43 22Z') +
      line('M25 40H15', 3.6, steel) +
      hi('M30 24L35 21'),
  ],
  [
    '轮船',
    shape(red, 'M18 22L17 8H27V22M37 22L36 7H46V22') +
      shape(white, 'M12 33V21H49L53 33Z') +
      shape(blue, 'M4 32L60 30L50 45H13Z') +
      line('M20 26H21M29 26H30M38 26H39', 3.3) +
      hi('M15 37H35') +
      wave,
  ],
  [
    '公交车',
    shape(gold, 'M5 39V14Q5 9 10 9H52Q58 9 59 18L60 40H6Z') +
      shape(glass, 'M10 15H39V27H10ZM46 13H56L59 28H46Z', 2.4) +
      line('M19 16V26M29 16V26M46 29V37', 2.25) +
      line('M8 33H39', 2.9, red) +
      wheel(16, 41) +
      wheel(49, 41) +
      hi('M31 18H36'),
  ],
  [
    '火箭',
    shape(orange, 'M17 34Q5 39 5 51Q19 50 23 40Z') +
      shape(red, 'M25 21L15 20L6 30L19 33M36 31L37 42L26 51L23 38') +
      shape(white, 'M16 30Q29 5 56 5Q56 27 27 41Z') +
      shape(red, 'M38 9Q45 5 56 5Q56 15 52 22Z') +
      ring(34, 25, 6, sky) +
      hi('M11 46L15 42'),
  ],
  [
    '帆船',
    line('M31 5L31 37', 3) +
      shape(gold, 'M26 10L8 32L26 31Z') +
      shape(white, 'M32 9Q49 16 55 32L32 31Z') +
      shape(red, 'M32 5L45 8L32 12Z') +
      shape(teal, 'M5 37L59 36L50 45H12Z') +
      hi('M15 40H26') +
      wave,
  ],
  [
    '直升机',
    line('M12 8L50 7M34 8V17M28 40L24 47M44 40L48 47M17 47L53 47L57 44', 3) +
      shape(orange, 'M22 25Q25 15 38 16Q53 17 59 31Q61 39 50 40H32Q26 40 21 33L6 29L4 17H9L13 25Z') +
      shape(glass, 'M40 16Q53 17 59 31H40Z') +
      hi('M27 25Q30 21 34 21') +
      dot(7, 22, 2.5),
  ],
  [
    '拖拉机',
    shape(green, 'M9 39L10 12L30 11L35 25L55 26V41Z') +
      shape(glass, 'M15 16H27L30 26H15Z', 2.3) +
      line('M46 25V14H49M7 11H32', 3.5) +
      wheel(18, 38, 13) +
      wheel(49, 42, 8) +
      hi('M37 30H45'),
  ],
  [
    '救护车',
    shape(white, 'M5 40V14Q5 11 10 11H39Q44 11 51 26Q59 27 59 32V40Z') +
      shape(blue, 'M30 11V5H40V11Z') +
      shape(glass, 'M37 16H44L51 26H37Z', 2.25) +
      line('M9 34H53', 2.9, red) +
      line('M15 23H27M21 17V29', 5, red) +
      wheel(16, 41) +
      wheel(47, 41),
  ],
  [
    '货车',
    shape(teal, 'M4 11Q4 8 9 8H37L37 38H4Z') +
      shape(orange, 'M37 17H49L59 29V41H37Z') +
      shape(glass, 'M43 21H52L59 30H43Z', 2.3) +
      line('M8 39H42M22 39H27', 4) +
      hi('M10 23V14H22') +
      wheel(14, 42) +
      wheel(28, 42) +
      wheel(50, 42),
  ],
  [
    '缆车',
    line('M4 16L59 4M31 11V21', 3.4) +
      line('M24 12L38 9', 6) +
      shape(red, 'M11 27Q12 21 20 21L46 20Q52 20 53 28L56 43Q55 51 45 51H19Q9 51 8 43Z') +
      shape(glass, 'M11 28L53 27L55 39L9 40Z', 2.6) +
      line('M24 28V39M40 28V39', 2.25) +
      hi('M17 45H31'),
  ],
  [
    '潜水艇',
    line('M33 18V7H42', 4.5) +
      shape(orange, 'M24 23L26 14H40L43 24Z') +
      shape(gold, 'M12 28Q18 20 33 21Q58 19 59 34Q59 48 34 47Q18 48 12 39L5 44L4 24Z') +
      [22, 35, 48].map((x) => ring(x, 34, 4.6, sky, 2.4)).join('') +
      hi('M19 27L31 25') +
      ring(51, 14, 2.8, glass, 1.8) +
      dot(56, 7, 2.3, sky),
  ],
  [
    '挖掘机',
    shape(gold, 'M24 29L39 7L46 8L55 29L49 30L41 16L30 35Z') +
      shape(orange, 'M47 30H57L60 39L43 38Z') +
      shape(gold, 'M5 38V26H12V16H26L31 37Z') +
      shape(glass, 'M16 20H25L27 28H16Z', 2.25) +
      shape('#596674', 'M10 37H33Q45 43 35 50H10Q-1 44 10 37Z') +
      dot(13, 43, 2.7, steel) +
      dot(30, 43, 2.7, steel),
  ],
  [
    '滑板车',
    wheel(12, 44, 6) +
      wheel(51, 44, 6) +
      line('M12 44H37L48 34M51 44L41 8', 4.6, teal) +
      line('M33 9L50 7', 4) +
      shape(gold, 'M13 40H38L35 46H12Z', 2.3) +
      line('M41 10L44 22', 3.3),
  ],
  [
    '独木舟',
    shape(orange, 'M3 26Q30 37 61 25L54 38Q35 48 11 39Z') +
      shape(brown, 'M39 16L43 6L54 6L55 16L44 20Z') +
      line('M42 17L22 37', 4) +
      shape(teal, 'M20 33L28 39L21 50L10 45Z') +
      hi('M33 36L48 33'),
  ],
  [
    '行李箱',
    line('M26 18L26 5H39V18', 3.4) +
      wheel(21, 49, 3.5) +
      wheel(44, 49, 3.5) +
      shape(purple, 'M13 20Q13 15 19 15L46 14Q51 15 51 20V42Q51 47 45 47L20 47Q13 47 13 42Z') +
      line('M22 16L22 46M42 16V46') +
      shape(gold, 'M27 24L36 21L39 28L30 31Z', 2.2) +
      hi('M17 21V30'),
  ],
  [
    '红绿灯',
    shape('#596674', 'M19 8Q20 4 25 4H39Q45 4 45 10V46Q45 52 39 52H25Q19 52 19 46Z') +
      [red, gold, green].map((c, i) => ring(32, 13 + 15 * i, 6, c, 2.1)).join('') +
      line('M12 9L18 15M12 24L18 30M12 39L18 45M52 9L46 15M52 24L46 30M52 39L46 45', 3.6),
  ],
  [
    '加油机',
    line('M39 23Q48 23 48 32V39Q49 48 55 43Q58 41 56 23', 3.1) +
      shape(steel, 'M48 11L57 20V27H52L50 19Z') +
      shape(red, 'M11 49V10Q11 6 16 6H35Q40 6 40 12V49Z') +
      shape(glass, 'M16 12H35V25H16Z') +
      line('M7 50H44M18 33H25', 3.6) +
      hi('M20 20L24 16'),
  ],
  [
    '方向盘',
    ring(32, 28, 23, '#596674', 3.1) +
      ring(32, 28, 16.5, white, 2.25) +
      shape(steel, 'M15 23L49 23V30L37 35L36 44H28L27 35L15 30Z', 2.35) +
      ring(32, 29, 6, gold, 2.3) +
      hi('M16 17Q20 10 27 9'),
  ],
  [
    '地图',
    shape(cream, 'M6 13L23 7L40 13L57 7L59 43L41 49L23 43L5 49Z') +
      shape(lime, 'M6 13L23 7L26 20L18 26L6 24ZM39 36L48 33L58 36L59 43L41 49Z', 0) +
      line('M9 43L31 26L54 19', 4, sky) +
      line('M23 8V43M40 13L41 49', 2.15) +
      shape(red, 'M40 33Q20 10 39 6Q58 7 40 33Z', 2.4) +
      dot(40, 16, 3.6, white),
  ],
  [
    '路锥',
    shape(orange, 'M13 44L26 7Q32 3 38 7L51 44Z') +
      shape(white, 'M19 28H45L48 37H16ZM24 15H40L42 21H21Z', 2) +
      shape(orange, 'M10 43H54L60 50H4Z') +
      hi('M29 10H33'),
  ],
  [
    '帐篷',
    shape(gold, 'M6 47L30 9L43 9L59 44L41 48Z') +
      shape(orange, 'M6 47L30 9L41 48Z') +
      shape('#596674', 'M14 47L28 27L32 48Z', 2.6) +
      line('M5 26L6 24M11 18L14 15M30 10L34 4M30 9L26 4') +
      hi('M38 15L46 33'),
  ],
  [
    '指南针',
    ring(32, 8, 5, steel) +
      ring(32, 30, 21, teal) +
      ring(32, 30, 16, white, 2.25) +
      shape(red, 'M43 19L36 34L21 41L28 26Z', 2.25) +
      shape(sky, 'M28 26L36 34L21 41Z', 2.25) +
      dot(32, 30, 2.2, ink) +
      hi('M18 17L22 14'),
  ],
  [
    '护照',
    shape(cream, 'M15 8L49 7L52 49L16 51Z') +
      shape(blue, 'M14 6L46 5L49 46L16 49Z') +
      ring(32, 24, 10, gold, 2.3) +
      line('M22 24H42M32 14Q23 24 32 34Q41 24 32 14', 1.9) +
      line('M26 40L39 39', 3, gold) +
      hi('M19 11L27 10'),
  ],
  [
    '救生圈',
    ring(32, 28, 22, white) +
      shape(
        red,
        'M23 8Q32 4 41 8L36 20H28ZM24 48Q32 52 41 48L36 36H28ZM12 19Q8 28 12 37L23 32V24ZM52 19Q56 28 52 37L40 32V24Z',
        2.2,
      ) +
      ring(32, 28, 10, white) +
      hi('M26 11L33 10'),
  ],
  [
    '路牌',
    shape(brown, 'M28 8H36V51H28Z') +
      shape(teal, 'M12 8H47L56 16L47 23H12Z') +
      shape(gold, 'M18 26H52V40L17 41L7 33Z') +
      line('M25 15H44M40 12L44 15L40 18M37 33H17M21 30L17 33L21 36', 2.5, white),
  ],
]

export const toys = [
  [
    '足球',
    ring(32, 28, 23, white) +
      shape(
        ink,
        'M32 17L42 24L38 35H26L22 24ZM12 17L18 17L25 7Q15 11 12 17ZM39 7L46 17L52 17Q48 10 39 7ZM10 34L19 39L19 47Q11 42 10 34ZM54 34L45 39L45 47Q53 41 54 34ZM25 49L32 44L39 49Q32 53 25 49Z',
        1.9,
      ) +
      line('M32 17V8M22 24L17 17M42 24L46 17M26 35L19 39M38 35L45 39M32 44V36', 2.05),
  ],
  [
    '篮球',
    ring(32, 28, 23, orange) +
      line('M14 14Q33 22 47 45M15 43Q30 27 49 13M26 6Q25 15 17 21L10 23M53 32Q40 33 35 50') +
      hi('M29 10Q34 9 38 11'),
  ],
  [
    '乒乓球',
    shape(brown, 'M25 26L34 35L16 51Q9 52 7 43Z') +
      shape(red, 'M21 35Q14 23 23 12C38 -4 65 11 50 33Q39 45 21 35Z') +
      shape(cream, 'M19 25L32 38L25 41L16 32Z', 2.2) +
      hi('M24 21Q26 14 34 11') +
      ring(49, 44, 7, white),
  ],
  [
    '羽毛球',
    shape(white, 'M13 31L27 6L35 9L44 5L46 14L56 17L52 25L57 32L26 43Z') +
      line('M19 34L35 9M22 37L46 14M25 40L52 25', 2.2) +
      shape(teal, 'M12 30L17 26L31 41L26 46Z') +
      shape(gold, 'M12 30Q1 45 12 50Q19 53 26 46Z'),
  ],
  [
    '棒球',
    shape(brown, 'M10 42L42 8Q51 0 56 8Q62 14 51 20L17 46ZM5 41L11 38L20 48L15 52Z') +
      hi('M36 22L49 10') +
      ring(42, 39, 12, white) +
      line('M36 30Q43 37 33 45M50 31Q42 36 49 48M34 35L38 33M35 40L39 40M46 36L50 38M45 43L49 42', 1.8, red),
  ],
  [
    '网球',
    ring(32, 28, 23, lime) +
      line('M30 6Q37 32 11 35M53 21Q28 25 35 50', 3.7, white) +
      hi('M17 23Q19 17 24 14'),
  ],
  [
    '橄榄球',
    shape(brown, 'M6 47Q4 6 57 8Q56 51 6 47Z') +
      shape(white, 'M7 36L11 25L31 46L19 48ZM36 10L46 8L56 19L52 29Z', 2.1) +
      line('M23 34L40 21M25 28L30 34M29 24L34 30M34 20L39 26', 2.25, white),
  ],
  [
    '哑铃',
    shape(steel, 'M4 24L59 23L60 33H4Z') +
      shape(blue, 'M8 17L17 16V40L8 39ZM47 17H56L56 40H47Z') +
      shape(sky, 'M15 11Q19 8 24 11L25 46Q19 48 14 46ZM40 11Q44 9 50 11L50 45Q46 47 40 46Z') +
      hi('M18 15V26M44 15V25'),
  ],
  [
    '滑板',
    wheel(20, 41, 5) +
      wheel(47, 35, 5) +
      shape(teal, 'M4 34Q8 16 18 26L49 18Q55 8 60 16Q62 25 51 30L19 39Q5 42 4 34Z') +
      shape(gold, 'M21 26L29 24L36 34L28 36Z', 2.1) +
      hi('M9 32Q10 28 13 29M40 24L48 22'),
  ],
  [
    '轮滑鞋',
    wheel(18, 45, 6) +
      wheel(32, 45, 6) +
      wheel(46, 45, 6) +
      shape(pink, 'M12 7L32 6Q35 26 46 24Q58 25 55 38L9 39Z') +
      shape(purple, 'M11 16L33 14L32 6L12 7Z', 2.25) +
      line('M30 21L36 19M34 27L40 23M14 33H49', 2.5) +
      hi('M17 20L16 27'),
  ],
  [
    '跳绳',
    line('M10 34C-2 -5 59 -5 54 25Q53 36 43 37Q29 39 25 30C21 15 42 12 44 23Q49 31 35 40', 3.1, teal) +
      shape(red, 'M6 32L14 29L22 46Q18 52 13 51ZM37 33L43 39L30 51Q23 51 24 45Z') +
      hi('M11 35L15 43M37 38L30 45'),
  ],
  [
    '泳镜',
    line('M10 20Q11 4 24 11Q32 15 39 11Q55 5 54 22', 3.8) +
      line('M24 30Q32 26 40 30', 5) +
      shape(
        sky,
        'M6 20Q15 17 25 23Q33 28 24 41Q17 48 9 42Q0 34 6 20ZM58 20Q46 17 39 23Q32 27 40 41Q46 48 55 42Q63 34 58 20Z',
      ) +
      hi('M10 30L15 25M41 33L48 26') +
      line('M11 41L20 43M44 43L51 42', 2.3, blue),
  ],
  [
    '奖杯',
    shape(gold, 'M21 13H6Q5 30 24 31L24 26Q13 25 12 18H22ZM43 13H58Q59 30 40 31L40 26Q51 25 52 18H42Z') +
      shape(gold, 'M16 7H48Q48 31 36 34L36 43H28V34Q16 32 16 7Z') +
      shape(brown, 'M20 43H44L47 51H17Z') +
      shape(orange, 'M32 14L34 18L39 19L35 23L36 27L32 25L28 27L29 23L25 19L30 18Z', 1.7) +
      hi('M21 12V19'),
  ],
  [
    '风筝',
    line('M27 37C22 56 57 55 55 33', 2.4) +
      shape(gold, 'M7 17L28 4L49 17L27 41Z') +
      shape(red, 'M7 17L28 4V17ZM28 17H49L27 41Z', 2.25) +
      shape(teal, 'M36 44L40 49L45 44V53L40 49L35 53ZM50 38L55 39L56 33L60 41L55 39L54 45Z', 1.85),
  ],
  [
    '魔方',
    shape(red, 'M9 15L31 4L55 14L54 40L33 51L9 41Z') +
      shape(gold, 'M9 15L31 4L55 14L33 25Z') +
      shape(sky, 'M33 25L55 14L54 40L33 51Z') +
      line(
        'M17 11L40 21V47M24 7L48 18V43M18 44V18L39 7M26 47L25 21L47 11M9 24L33 34L55 23M9 33L33 42L54 31',
        2.05,
      ),
  ],
  [
    '拼图',
    shape(
      teal,
      'M11 14H25C17 0 45 0 37 14H51V27C65 19 65 46 51 38V50H37C46 36 18 36 25 50H11V38C25 45 25 19 11 27Z',
    ) + hi('M17 19H29M29 11Q30 8 33 9'),
  ],
  [
    '骰子',
    shape(white, 'M10 16L31 5L54 15L54 40L32 51L10 40Z') +
      shape(cream, 'M32 26L54 15V40L32 51Z', 2.4) +
      line('M10 16L32 26', 2.55) +
      dot(32, 15, 4, red) +
      dot(17, 26, 2.2) +
      dot(25, 39, 2.2) +
      dot(21, 33, 2.2) +
      dot(39, 30, 2.2) +
      dot(48, 26, 2.2) +
      dot(39, 40, 2.2) +
      dot(48, 36, 2.2),
  ],
  [
    '陀螺',
    shape(gold, 'M8 25L33 50L56 25Z') +
      shape(teal, 'M8 20Q8 13 32 13Q56 13 56 20V28Q56 35 32 35Q8 35 8 28Z') +
      line('M8 21Q30 33 56 20') +
      shape(red, 'M27 6Q32 3 37 6V20H27Z') +
      hi('M14 19L21 17') +
      line('M7 42Q12 47 20 47M47 45L54 41', 2.3, blue),
  ],
  [
    '机器人',
    line('M32 14V7M7 21V31M57 21V31', 4.1) +
      ring(32, 6, 3.5, red) +
      shape(steel, 'M10 19Q10 13 16 13H48Q54 13 54 19V41Q54 47 48 47H16Q10 47 10 41Z') +
      ring(22, 26, 5, glass) +
      ring(42, 26, 5, glass) +
      shape(gold, 'M21 36H44V41H21Z', 2.3) +
      line('M28 37V41M36 37V41', 1.7) +
      hi('M15 18H23'),
  ],
  [
    '积木',
    shape(red, 'M16 27L31 6L48 27Z') +
      shape(sky, 'M9 28H31V49H9Z') +
      shape(gold, 'M32 28H54L55 49H32Z') +
      hi('M14 40V33H20M38 33H47M24 23L30 15'),
  ],
  [
    '气球',
    line('M31 35C43 41 19 45 33 52', 2.35) +
      shape(red, 'M30 37L27 42H37L34 37C50 30 52 3 32 3C11 2 13 30 30 37Z') +
      hi('M22 19Q21 11 29 9'),
  ],
  [
    '纸飞机',
    shape(glass, 'M4 24L60 6L43 49L25 36L17 46L18 30Z') +
      shape(blue, 'M18 30L60 6L25 36L17 46Z', 2.3) +
      line('M25 36L43 49M5 38L10 34M4 47L11 42', 2.2) +
      hi('M15 24L28 20'),
  ],
  [
    '木马',
    shape(
      brown,
      'M14 44V32Q6 29 6 37Q1 25 13 21L33 23L40 5L51 6L59 19L54 25L45 21L46 43H40L37 35H24L21 44Z',
    ) +
      shape(red, 'M19 22H34L32 30H21Z', 2.4) +
      dot(48, 13) +
      line('M8 42Q32 58 56 41', 4.5) +
      hi('M15 25L16 30'),
  ],
  [
    '玩具熊',
    ring(17, 12, 8, brown) +
      ring(47, 12, 8, brown) +
      shape(brown, 'M24 24Q4 25 10 36Q13 39 19 36L17 45L47 45L45 36Q56 41 55 31L40 24Z') +
      ring(32, 20, 15, brown) +
      ring(18, 44, 7, brown) +
      ring(46, 44, 7, brown) +
      dot(26, 17) +
      dot(38, 17) +
      dot(32, 24, 6, cream) +
      dot(32, 23, 2.5) +
      shape(red, 'M25 35L32 38L39 35V44L32 40L25 44Z', 2.1),
  ],
  [
    '保龄球',
    shape(white, 'M12 17Q7 6 16 5Q25 4 21 17Q18 24 25 33Q30 42 24 50H8Q3 40 10 30Q15 23 12 17Z') +
      line('M13 15H20M14 21H19', 3, red) +
      ring(42, 34, 16, purple) +
      dot(37, 28, 2.2) +
      dot(45, 26, 2.2) +
      dot(43, 34, 2.2) +
      hi('M31 35L32 32'),
  ],
  [
    '飞盘',
    shape(orange, 'M5 33C3 21 51 1 58 19L60 25C63 38 10 55 6 39Z') +
      line('M5 33Q7 47 47 31Q59 25 58 19') +
      shape(gold, 'M13 32C9 26 50 11 50 20C51 25 17 40 13 32Z', 2.25) +
      hi('M18 30L28 25') +
      line('M7 18L19 13M43 45L53 41', 2.3, sky),
  ],
  [
    '游戏机',
    shape(teal, 'M5 18Q7 11 14 11H50Q59 11 59 19V38Q59 45 51 45H13Q5 45 5 37Z') +
      shape(red, 'M46 11H51Q59 11 59 19V38Q59 45 51 45H46Z') +
      shape(ink, 'M17 11H47V45H17Z') +
      shape(glass, 'M20 16H44V40H20Z', 1.4) +
      dot(11, 23, 2.8) +
      dot(53, 32, 2.8) +
      line('M9 33H13M11 31V35M51 22H55M53 20V24', 1.95) +
      hi('M24 27L31 20M27 33L37 23'),
  ],
  [
    '毽子',
    shape(teal, 'M31 43Q11 32 9 13L19 16L17 9Q32 12 31 43Z') +
      shape(gold, 'M31 43L24 6L32 10L37 4Q47 15 31 43Z') +
      shape(red, 'M31 43Q33 16 54 14L51 21L56 22Q50 39 31 43Z') +
      line('M31 43L21 23M32 42L34 18M34 42L47 26', 2.1) +
      shape(steel, 'M23 43Q30 40 41 43V50Q31 53 23 50Z'),
  ],
  [
    '飞镖',
    ring(28, 31, 20, red) +
      ring(28, 31, 14, white) +
      ring(28, 31, 7, red) +
      line('M28 31L52 10', 3.5) +
      shape(teal, 'M43 18L44 10L52 4L53 11L60 12L52 19Z'),
  ],
  [
    '沙漏',
    shape(glass, 'M16 9H48Q46 23 36 28Q47 34 48 47H16Q17 34 28 28Q17 23 16 9Z') +
      shape(gold, 'M20 15H44L32 27L44 44H20L32 27Z', 0) +
      shape(brown, 'M12 4H52V10H12ZM12 46H52V52H12Z') +
      hi('M23 18L27 23'),
  ],
]
