// Each illustration uses a 64 × 56 drawing space. The black line stays the same
// weight across the two packs and the original produce and household drawings.
const ink = '#292922',
  white = '#fffefa',
  blush = '#ff9da6',
  orange = '#ffa446',
  gold = '#ffcd55',
  cream = '#ffe8c1',
  ivory = '#fff7d6',
  coral = '#fa7265',
  rust = '#c88b57',
  tan = '#dfad77',
  gray = '#aec6d6',
  dark = '#526479',
  blue = '#458aca',
  sky = '#74bcee',
  ice = '#c3e7f7',
  jade = '#64cbbb',
  leaf = '#8dce6e',
  green = '#5db470',
  pink = '#f589b6',
  lilac = '#ae90dd'
const shape = (c, d, w = 2.85, stroke = ink) =>
  `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const pen = (d, w = 2.5, c = ink) => shape('none', d, w, c)
const fill = (c, d) => shape(c, d, 0)
const dot = (x, y, r = 2, c = ink, w = 0, ry = r) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}" stroke="${ink}" stroke-width="${w}"/>`
const ring = (x, y, r, c, ry = r) => dot(x, y, r, c, 2.8, ry)
const hi = (d) => pen(d, 2.55, ivory)
const eyes = (y, dx = 9) => dot(32 - dx, y, 2.2) + dot(32 + dx, y, 2.2)
const mirror = (s) => s + '<g transform="translate(64 0) scale(-1 1)">' + s + '</g>'
const mouth = (y) =>
  fill(ink, `M28 ${y}q4 -2 8 0q0 3 -4 4q-4 -1 -4 -4`) + pen(`M32 ${y + 3}v2q-3 4 -6 1m6 -1q3 4 6 1`, 2.1)
const face = (y, c, w = 20, h = 16) => ring(32, y, w, c, h)
const cheeks = (y) => mirror(dot(16, y, 2.9, blush, 0, 1.8))
export const animals = [
  [
    '狮子',
    shape(
      '#df783d',
      'M22 8Q32 -3 42 8Q55 4 55 19Q66 28 55 37Q55 51 41 48Q32 58 22 48Q9 51 9 37Q-1 28 9 19Q9 5 22 8Z',
    ) +
      mirror(ring(18, 17, 5, gold)) +
      face(29, gold, 17, 15) +
      dot(32, 35, 10, ivory, 0, 7) +
      eyes(27, 8) +
      mouth(32) +
      hi('M28 7L33 6'),
  ],
  [
    '兔子',
    shape(white, 'M19 23C9 -1 27 -5 29 19L35 19C39 -7 54 1 45 23C65 41 45 52 32 51C11 53 1 36 19 23Z') +
      pen('M21 10L24 19M43 10L40 19', 3.8, blush) +
      eyes(33, 10) +
      cheeks(39) +
      mouth(37),
  ],
  [
    '大象',
    mirror(shape(gray, 'M22 15C-3 -6 -2 49 21 39Z') + fill(blush, 'M17 20Q6 9 9 27Q10 36 18 34Z')) +
      shape(gray, 'M25 40C8 40 11 6 32 7C55 6 54 42 38 40C39 50 49 39 48 47C43 56 25 53 25 40Z') +
      eyes(28) +
      pen('M29 35H34M30 41H34', 2.2) +
      hi('M20 20Q21 15 27 13'),
  ],
  [
    '狐狸',
    shape('#ff9041', 'M9 35L6 5Q18 6 24 15Q32 12 40 15Q49 5 58 5L55 35Q48 44 32 51Q16 44 9 35Z') +
      mirror(fill(cream, 'M11 11L20 17L13 21Z')) +
      fill(white, 'M10 33Q26 30 32 44Q39 31 54 33Q49 41 32 49Q14 40 10 33') +
      eyes(29, 10) +
      dot(32, 44, 4, ink, 0, 3),
  ],
  [
    '熊猫',
    mirror(ring(14, 13, 9, dark)) +
      face(30, white, 25, 20) +
      mirror(
        fill(dark, 'M13 29C19 12 31 22 25 31C18 42 10 36 13 29') + dot(21, 28, 3.3, white) + dot(22, 28, 1.8),
      ) +
      mouth(36) +
      cheeks(40),
  ],
  [
    '老虎',
    mirror(ring(15, 13, 8, orange) + dot(15, 13, 4, cream)) +
      face(30, orange, 23, 20) +
      fill(cream, 'M13 38Q19 32 32 36Q46 32 51 38Q32 59 13 38') +
      mirror(fill(ink, 'M20 14L27 11L26 21ZM9 30L17 34L9 36ZM11 39L20 39L15 43Z')) +
      fill(ink, 'M28 11L36 11L32 24Z') +
      eyes(29, 10) +
      mouth(35),
  ],
  [
    '猴子',
    mirror(ring(11, 30, 8, rust) + dot(11, 30, 4, blush)) +
      face(28, rust, 21, 22) +
      shape(cream, 'M32 20Q15 8 18 32Q10 46 32 47Q54 46 46 32Q50 8 32 20Z', 2.15) +
      eyes(29, 8) +
      pen('M26 38Q32 44 38 38') +
      hi('M23 12L28 10'),
  ],
  [
    '小猫',
    shape('#ffd88a', 'M10 29L11 7L25 17Q32 15 39 17L54 7L53 29C65 56 0 56 10 29Z') +
      mirror(fill(blush, 'M14 14L20 19L14 23Z') + pen('M14 33L4 31M14 39L5 42')) +
      eyes(30, 10) +
      mouth(34) +
      pen('M28 18L29 22M36 18L35 22', 3, rust),
  ],
  [
    '小狗',
    face(30, cream, 21, 20) +
      mirror(shape(rust, 'M24 13Q23 3 13 9Q2 19 6 33Q10 38 16 30Z')) +
      dot(41, 28, 7, tan, 0, 9) +
      eyes(29) +
      shape(blush, 'M27 40Q27 55 34 51Q38 50 37 40Z', 2.3) +
      mouth(35),
  ],
  [
    '长颈鹿',
    shape(
      gold,
      'M24 49L25 34Q9 28 19 17Q12 18 6 9Q16 6 22 13L22 7H27L29 13H36L38 7H43L42 14Q50 5 58 11Q53 19 46 18Q56 28 39 35L43 50Z',
    ) +
      mirror(ring(24, 7, 3.6, rust)) +
      eyes(22, 8) +
      ring(32, 31, 14, cream, 7) +
      eyes(31, 5) +
      fill(rust, 'M26 39L33 40L31 45L26 46ZM40 41L35 44L38 49L41 49Z'),
  ],
  [
    '梅花鹿',
    mirror(pen('M21 22Q11 15 15 4M13 13L6 9M16 17L22 9', 3.5) + shape(tan, 'M19 25Q8 19 4 24Q8 33 16 32Z')) +
      face(33, tan, 18, 18) +
      dot(32, 43, 10, cream, 0, 6.5) +
      eyes(33) +
      mouth(39) +
      mirror(dot(27, 23, 2, ivory)) +
      dot(32, 27, 1.7, ivory),
  ],
  [
    '奶牛',
    mirror(shape(cream, 'M15 19Q6 15 11 5Q16 12 24 13Z') + shape(blush, 'M20 19Q10 13 3 20Q9 30 18 28Z')) +
      face(29, white, 18, 20) +
      fill(dark, 'M16 23Q18 11 32 10Q34 18 27 18Q24 27 16 23') +
      eyes(26) +
      ring(32, 41, 18, blush, 10) +
      eyes(40, 8),
  ],
  [
    '小猪',
    mirror(shape('#f97e83', 'M24 16Q5 0 6 15L10 27Z')) +
      face(30, '#ffacb8', 23, 20) +
      eyes(26, 11) +
      ring(32, 37, 11, '#fb7286', 7.8) +
      eyes(37, 4.5) +
      hi('M18 19L23 16'),
  ],
  [
    '绵羊',
    shape(
      white,
      'M15 41Q0 40 8 28Q1 16 16 15Q15 3 26 7Q32 0 39 7Q50 4 49 15Q63 16 56 28Q63 40 50 41Q47 54 35 48Q21 57 15 41Z',
    ) +
      mirror(shape(rust, 'M21 24Q9 24 12 35Q21 34 21 24Z', 2.2)) +
      shape(cream, 'M18 24Q25 26 28 21Q32 27 37 21Q41 26 46 24Q47 45 32 45Q17 45 18 24Z', 2.4) +
      eyes(31, 7) +
      mouth(35),
  ],
  [
    '考拉',
    mirror(ring(14, 20, 11, gray) + dot(14, 20, 6, white)) +
      face(32, gray, 20, 17) +
      dot(32, 42, 10, white, 0, 5.4) +
      eyes(31, 11) +
      dot(32, 34, 5, ink, 0, 7.5) +
      hi('M31 30L30 32M8 18L10 15'),
  ],
  [
    '松鼠',
    shape(orange, 'M28 49C63 58 68 4 46 5C32 5 31 23 44 21Q51 21 46 16Q56 23 38 30Z') +
      shape(
        tan,
        'M11 32Q1 30 11 24L14 11L21 17L30 10L30 21Q36 25 33 32Q47 46 38 49H15Q13 44 21 42L19 36Q13 36 11 32Z',
      ) +
      dot(16, 26, 2.3) +
      dot(8, 29, 2.3) +
      pen('M30 33L25 37M25 47Q25 42 31 40') +
      hi('M44 10Q51 8 53 15'),
  ],
  [
    '小鸭',
    shape(gold, 'M15 28C4 8 35 -1 35 20L33 27Q47 30 57 21Q61 53 30 49Q5 49 15 28Z') +
      shape(orange, 'M12 18L4 23L14 26Z') +
      dot(20, 17, 2.1) +
      pen('M25 34Q31 46 46 33') +
      hi('M18 12L23 10'),
  ],
  [
    '公鸡',
    shape(coral, 'M16 22Q5 4 21 12Q23 -3 32 9Q42 -1 44 16L44 24Z') +
      ring(40, 44, 7, coral) +
      shape(white, 'M9 47Q13 8 35 15Q54 17 49 40L41 37L37 48L28 42L23 51Z') +
      shape(orange, 'M48 24L59 32L48 35Z') +
      dot(38, 24, 2.6) +
      dot(34, 32, 4, blush),
  ],
  [
    '猫头鹰',
    shape(tan, 'M12 25L10 6L23 13Q32 10 42 13L54 6L52 25Q55 50 32 50Q9 49 12 25Z') +
      mirror(
        ring(22, 25, 10, cream) +
          dot(23, 25, 4.5) +
          dot(21, 23, 1.6, white) +
          pen('M22 47L20 51M26 48L25 51'),
      ) +
      shape(orange, 'M27 32L37 32L32 40Z', 2.1),
  ],
  [
    '青蛙',
    shape(leaf, 'M9 25C7 9 17 4 26 14H38C51 1 61 14 55 26C76 59 -10 57 9 25Z') +
      mirror(ring(19, 20, 7.8, white) + dot(20, 20, 3)) +
      pen('M20 33Q32 46 44 33') +
      cheeks(33),
  ],
  [
    '蝴蝶',
    mirror(
      shape(lilac, 'M32 29C17 -8 -8 7 13 30C-1 49 21 59 32 34Z') +
        dot(17, 19, 6, blush) +
        dot(18, 39, 5, gold) +
        pen('M13 30L30 32M32 24Q32 13 26 9') +
        dot(26, 9, 2.1),
    ) + ring(32, 32, 3.8, ink, 11),
  ],
  [
    '蜜蜂',
    mirror(shape(ice, 'M31 25C29 -7 2 4 22 23Z')) +
      shape(gold, 'M9 37L4 33L11 31C18 15 54 14 53 34C53 51 21 56 9 37Z') +
      fill(ink, 'M17 25Q13 36 19 45L25 48Q18 35 25 21ZM30 20Q23 34 34 49L40 48Q30 35 36 20Z') +
      dot(45, 31, 2) +
      pen('M41 21Q42 15 47 14') +
      dot(48, 14, 2),
  ],
  [
    '蜗牛',
    shape(leaf, 'M10 40L41 38L43 26Q53 18 57 27Q56 48 39 48H7Z') +
      ring(24, 27, 17, orange) +
      pen('M39 28Q36 14 24 16C12 18 14 39 27 34Q35 30 30 25Q26 21 23 26M45 23L42 13M54 23L58 14') +
      dot(42, 12, 3) +
      dot(58, 13, 3) +
      hi('M13 24L16 19'),
  ],
  [
    '刺猬',
    shape(
      rust,
      'M9 36L4 30L11 28L5 19L15 20L13 10L23 14L26 4L33 12L41 5L42 16L52 13L49 25L57 31L35 46L13 43L5 40Z',
    ) +
      shape(cream, 'M30 43Q31 19 44 22Q50 23 54 32L60 34Q54 47 30 46Q17 47 10 40Q20 44 30 43Z') +
      dot(47, 31, 2.1) +
      dot(59, 34, 2.6) +
      pen('M17 43L15 48M39 45L40 49M15 26L20 31M25 19L28 24M24 34L26 37'),
  ],
  [
    '鹦鹉',
    shape(coral, 'M20 28C7 8 46 -8 47 23L47 35L53 51L34 44Q17 46 20 28Z') +
      shape(gold, 'M17 12Q1 16 11 32Q13 25 23 27Z') +
      shape(jade, 'M32 24Q44 20 49 42Q28 38 32 24Z') +
      dot(28, 16, 5, white) +
      dot(27, 16, 2.4) +
      pen('M23 42L20 48M29 44L28 48') +
      hi('M28 9L34 9'),
  ],
  [
    '瓢虫',
    mirror(pen('M27 13L21 5M15 22L7 18M13 32H5M17 43L10 48')) +
      ring(32, 17, 12, dark) +
      mirror(dot(28, 13, 2.2, white)) +
      face(33, coral, 21, 18) +
      pen('M32 15V51') +
      mirror(dot(23, 25, 3.7) + dot(18, 35, 3.4) + dot(25, 42, 3.5)) +
      hi('M16 26L19 22'),
  ],
  [
    '斑马',
    shape(dark, 'M33 8Q47 2 50 10L46 13L54 17L49 21L56 26L51 30L56 34L48 40L32 26Z') +
      shape(white, 'M11 33L21 17L15 9Q20 4 27 12L33 4Q41 7 37 15Q53 26 50 49L31 50L28 35L21 44Q4 48 11 33Z') +
      shape(dark, 'M12 32Q1 47 20 46Q27 40 12 32Z') +
      pen('M31 18L44 22M34 25L48 30M34 34L49 39M36 42L43 49', 3.5) +
      dot(23, 24, 2.4) +
      dot(14, 39, 1.5, white),
  ],
  [
    '河马',
    mirror(ring(15, 11, 7, lilac) + dot(15, 11, 3, blush)) +
      face(27, '#c2b6e8', 21, 18) +
      eyes(20, 11) +
      ring(32, 36, 25, '#a997d2', 13) +
      mirror(dot(20, 33, 2.5) + shape(white, 'M21 43L28 44L27 51L21 51Z', 2.2)) +
      pen('M17 42Q32 47 47 42', 2.2) +
      hi('M13 31L18 28'),
  ],
  [
    '骆驼',
    shape(
      tan,
      'M9 23Q1 23 4 17L11 13L12 7L20 12L24 28Q29 2 38 25Q45 3 55 29L60 39L54 34L50 49H45L43 37H31L27 49H22L21 37Q13 37 14 22Z',
    ) +
      dot(13, 17, 1.8) +
      pen('M28 30L41 30L46 27', 2.7, rust) +
      hi('M30 23L32 20'),
  ],
  [
    '蛇',
    shape(
      leaf,
      'M13 50C5 49 7 39 15 40C9 33 19 30 30 33Q37 34 34 27C12 25 21 3 36 8Q51 9 48 22Q45 26 41 27Q46 30 45 35Q49 36 48 41Q55 41 58 34Q60 50 36 50Z',
    ) +
      pen('M14 40L35 41M44 35L38 36') +
      dot(29, 17, 2) +
      dot(41, 17, 2) +
      pen('M23 23L13 26L7 22M13 26L10 31', 2.4, coral) +
      hi('M27 12L32 11'),
  ],
]

export const ocean = [
  [
    '鲸鱼',
    shape(
      sky,
      'M7 32C7 11 41 10 46 32Q53 29 52 23Q46 21 45 14Q52 13 56 18L61 14Q62 22 57 24Q59 51 27 49Q6 48 7 32Z',
    ) +
      fill(ice, 'M9 34Q26 48 47 39Q43 47 26 47Q12 46 9 34') +
      dot(18, 30, 2.2) +
      pen('M9 36Q18 41 23 36') +
      pen('M27 12Q27 4 20 5M30 12Q32 4 37 7', 2.9, blue) +
      shape(sky, 'M30 35Q29 45 42 40', 2.4) +
      hi('M14 24L19 21'),
  ],
  [
    '小丑鱼',
    shape(orange, 'M44 24Q54 10 60 17Q56 29 60 40Q54 46 45 34Z') +
      shape(orange, 'M16 18Q24 3 41 10L38 20L39 38Q38 50 25 45L22 37Z') +
      shape(orange, 'M4 29C10 8 42 10 49 26Q51 34 37 40Q14 47 4 29Z') +
      shape(
        white,
        'M18 16Q23 14 27 14Q33 21 24 31L27 41H19Q13 27 18 16ZM37 17L43 21Q39 28 44 36L37 40Q31 29 37 17Z',
        2.3,
      ) +
      dot(11, 27, 2.2),
  ],
  [
    '章鱼',
    shape(
      coral,
      'M15 31C-4 -4 68 -4 49 31Q55 37 57 29Q65 28 59 39Q54 45 48 40Q52 48 55 46Q58 54 46 51L38 44Q39 53 32 52Q25 52 26 44Q16 56 10 50Q5 46 12 45L16 40Q3 44 4 32Q6 25 10 33Q11 36 15 31Z',
    ) +
      eyes(24) +
      cheeks(29) +
      ring(32, 31, 4.3, blush) +
      hi('M19 18Q21 12 27 12'),
  ],
  [
    '海龟',
    mirror(shape(jade, 'M18 21C-5 10 4 38 13 30L18 26L14 35Q4 51 20 48L26 41Z')) +
      ring(32, 12, 10, leaf) +
      eyes(10, 5) +
      shape(leaf, 'M28 44L32 52L36 44Z') +
      face(31, green, 18, 18) +
      shape(leaf, 'M23 28L32 21L41 28L38 38H26Z', 2.4) +
      pen('M32 21V14M22 28L16 25M41 28L48 25M26 38L21 44M38 38L44 44', 2.4) +
      hi('M29 29L32 27'),
  ],
  [
    '海星',
    shape(
      '#ff9067',
      'M27 11Q31 -2 36 10L41 21L54 20Q65 21 54 29L43 35L47 48Q47 56 38 49L31 41L18 50Q8 53 14 42L19 33L7 24Q-1 17 12 19L23 21Z',
    ) +
      dot(31, 30, 5, gold) +
      pen('M31 22V16M22 27L18 26M41 28L46 26M25 37L21 41M37 38L41 43', 3, ivory),
  ],
  [
    '螃蟹',
    mirror(
      pen('M26 39L9 26M23 33L10 34L4 40M19 39L10 41L6 49M23 43L15 46L13 51M25 25V16') +
        shape(coral, 'M14 27Q1 25 5 9L12 17L16 6Q26 15 14 27Z') +
        ring(25, 16, 4.6, white) +
        dot(25, 16, 1.8),
    ) +
      face(35, coral, 18, 12) +
      pen('M28 37Q32 41 36 37') +
      hi('M21 31L26 28'),
  ],
  [
    '海豚',
    shape(
      sky,
      'M5 29L12 23Q19 12 32 14Q37 6 45 6L43 17Q55 21 52 40L61 46Q52 49 49 46Q43 52 39 50L46 41Q44 33 33 31Q31 40 21 40L24 32Q14 37 5 34Z',
    ) +
      fill(ice, 'M7 32Q25 26 34 27Q47 27 49 40Q43 28 32 30L25 30Q17 35 7 32') +
      dot(19, 24, 2.2) +
      hi('M25 19L31 18'),
  ],
  [
    '鲨鱼',
    shape(
      '#789ec0',
      'M4 27Q12 18 24 18L34 5L39 19L48 25L60 15L57 30L61 42L47 35L36 40L30 49L26 41Q14 41 4 27Z',
    ) +
      shape(white, 'M6 29L25 31L20 37L14 38Z', 2) +
      pen('M13 30L15 33L17 30L19 34L21 31M29 25L28 31M34 26L33 32', 1.8) +
      dot(18, 24, 2.2),
  ],
  [
    '水母',
    mirror(pen('M15 29Q22 36 16 41Q13 44 15 49M27 30Q32 37 26 43Q22 46 25 52', 3)) +
      shape(pink, 'M9 30C10 -3 55 -3 55 30Q51 38 44 31Q37 37 32 31Q25 37 20 31Q13 37 9 30Z') +
      eyes(22, 8) +
      pen('M29 26Q32 29 35 26', 2) +
      hi('M16 19L20 14'),
  ],
  [
    '海马',
    shape(
      gold,
      'M19 18Q17 7 31 10L37 4L39 11L48 10L45 16L52 21L45 25C48 34 31 33 30 41C31 49 42 45 39 42Q34 44 35 39C42 31 53 45 39 51C29 56 15 47 25 34L31 24L25 23L14 28L11 21Z',
    ) +
      shape(orange, 'M38 30Q49 26 52 34L42 36Z', 2.3) +
      dot(26, 16, 2.3) +
      pen('M27 32L33 35M23 38L29 40', 2.1) +
      hi('M32 14L36 17'),
  ],
  [
    '龙虾',
    mirror(
      pen('M23 27L14 21M27 18L21 5M24 29L13 31M23 34L12 38M25 39L16 45') +
        shape(coral, 'M16 25Q2 23 6 6L11 15L14 7Q22 13 16 25Z'),
    ) +
      shape('#e75943', 'M31 41Q17 48 23 51H41Q48 47 31 41Z') +
      face(30, coral, 10, 16) +
      eyes(22, 4.3) +
      pen('M23 30H41M24 36H40M26 41H38', 2.1),
  ],
  [
    '河豚',
    shape(
      gold,
      'M8 24L4 17L14 18L15 9L22 13L27 4L33 12L42 6L44 15L53 15L48 24L60 20L58 37L48 34L50 42L41 41L39 49L32 45L25 52L21 43L12 46L13 37L5 36L10 30Z',
    ) +
      dot(27, 33, 11, ivory, 0, 8) +
      dot(19, 23, 2.2) +
      ring(15, 30, 3.2, orange) +
      dot(31, 20, 2, rust) +
      dot(40, 25, 2, rust) +
      pen('M32 29L39 31L34 35', 2.1),
  ],
  [
    '海胆',
    pen(
      Array.from({ length: 20 }, (_, i) => {
        const a = (Math.PI * i) / 10
        return (
          'M32 28L' +
          (32 + Math.cos(a) * (i % 2 ? 21 : 26)).toFixed(1) +
          ' ' +
          (28 + Math.sin(a) * (i % 2 ? 24 : 21)).toFixed(1)
        )
      }).join(''),
      3.2,
    ) +
      face(28, '#74639a', 17, 16) +
      dot(26, 24, 3, lilac) +
      dot(40, 29, 3, lilac) +
      dot(29, 36, 2, lilac) +
      dot(35, 19, 2, ivory),
  ],
  [
    '企鹅',
    mirror(shape(orange, 'M25 43Q13 43 11 50L28 51Z') + shape(dark, 'M17 22Q5 29 8 40L18 33Z')) +
      face(26, dark, 18, 22) +
      fill(white, 'M32 17C13 3 9 48 32 46C54 48 51 3 32 17Z') +
      eyes(22, 7) +
      shape(orange, 'M27 27L32 25L37 27L32 32Z', 2.1),
  ],
  [
    '海螺',
    shape('#efa765', 'M9 25Q16 5 27 10Q38 5 43 16Q53 14 53 26L60 32L50 37L52 45L41 39L27 51Q7 47 9 25Z') +
      shape(cream, 'M41 39Q30 30 25 20Q18 11 12 26Q9 42 27 51Z') +
      pen('M24 10Q33 12 36 19Q40 27 50 37M42 16Q44 24 53 26M22 28L30 40', 2.5) +
      hi('M14 28L17 22'),
  ],
  [
    '鱿鱼',
    mirror(shape(blush, 'M24 28L13 21L29 7Z') + pen('M22 33Q23 45 13 48M27 37Q24 53 33 51')) +
      shape('#f5c3c8', 'M32 4Q43 13 46 31Q47 41 32 39Q17 41 18 31Q21 12 32 4Z') +
      mirror(ring(25, 30, 5, white) + dot(25, 30, 2.3)) +
      hi('M26 21L30 14'),
  ],
  [
    '海豹',
    shape(
      '#c2d7df',
      'M22 43C-2 46 -2 11 16 10Q28 8 34 22Q40 38 51 29Q47 21 52 16Q61 22 57 30Q63 32 61 40L51 36Q41 49 22 43Z',
    ) +
      shape('#c2d7df', 'M29 36Q28 49 18 48L20 41', 2.4) +
      dot(12, 22, 2.2) +
      dot(24, 22, 2.2) +
      dot(18, 27, 2.6) +
      pen('M14 29L5 28M14 32L7 34M22 29L31 28M22 32L29 34', 2) +
      hi('M10 17L15 14'),
  ],
  [
    '珊瑚',
    shape(
      coral,
      'M18 50L23 40Q4 37 6 22Q9 18 12 23Q15 33 23 32L24 24Q10 17 15 7Q20 4 21 13L25 16L27 6Q32 1 34 8L33 21Q40 20 42 12Q48 9 48 15Q46 25 33 29L33 37Q48 35 51 24Q56 18 58 25Q56 39 38 44L44 51Z',
    ) + hi('M29 34L30 26M49 34L52 30'),
  ],
  [
    '扇贝',
    shape('#ee987e', 'M20 37L16 49L46 50L43 38Z') +
      shape('#ffb4a5', 'M28 46C-1 32 2 18 12 18Q12 10 21 12Q26 1 34 8Q42 3 45 13Q54 10 55 20Q65 31 35 46Z') +
      pen('M12 19L27 39M21 12L30 37M34 9L33 36M45 13L36 38M54 20L39 40', 2.2) +
      hi('M23 38L17 31'),
  ],
  [
    '海象',
    face(27, rust, 23, 21) +
      eyes(21, 10) +
      mirror(
        shape(white, 'M19 33Q16 47 25 52L26 33Z') +
          ring(23, 31, 9, tan, 7) +
          dot(20, 31, 1.2) +
          dot(24, 33, 1.2),
      ) +
      shape(ink, 'M27 26Q32 24 37 26L32 30Z', 2) +
      hi('M16 16L22 12'),
  ],
  [
    '魔鬼鱼',
    pen('M32 34C30 51 52 28 54 51') +
      shape(
        '#729ec9',
        'M27 12Q30 8 29 5L35 9L39 6L38 13Q45 19 60 18Q55 36 36 39L32 43L25 39Q10 36 4 16Q18 20 27 12Z',
      ) +
      fill(ice, 'M12 23Q27 27 32 39Q16 35 12 23M53 24Q49 34 33 39Q39 28 53 24') +
      eyes(21, 6) +
      hi('M31 28L34 31'),
  ],
  [
    '寄居蟹',
    shape(orange, 'M7 39L4 29L10 26C9 9 33 2 41 19L45 38Z') +
      pen('M14 29C14 13 36 10 35 24C35 33 21 31 25 24M20 39L16 49M30 40L28 49M40 40L42 48') +
      shape(coral, 'M29 39Q30 29 39 28L46 27L51 36Q44 45 29 39Z') +
      ring(36, 25, 4.5, white) +
      ring(46, 23, 4.5, white) +
      dot(37, 25, 2) +
      dot(47, 23, 2) +
      shape(coral, 'M48 39L51 31L56 34L60 29Q64 44 48 39Z') +
      hi('M18 15L24 12'),
  ],
  [
    '剑鱼',
    shape(sky, 'M5 29L21 26L29 22L30 13L42 8L40 21L50 26L60 16L57 29L60 40L50 32L37 37L33 45L29 36L19 31Z') +
      fill(ice, 'M19 29Q40 28 48 32Q30 39 19 29') +
      dot(25, 27, 1.9) +
      pen('M32 24L38 30M39 23L44 27', 1.9) +
      hi('M32 19L37 14'),
  ],
  [
    '海葵',
    pen('M21 30Q6 25 7 14M25 33Q18 26 19 11M31 33Q30 15 33 8M38 34Q44 21 44 12M46 33Q55 26 56 15', 6.5, ink) +
      pen(
        'M21 30Q6 25 7 14M25 33Q18 26 19 11M31 33Q30 15 33 8M38 34Q44 21 44 12M46 33Q55 26 56 15',
        2.8,
        lilac,
      ) +
      [
        [7, 14],
        [19, 11],
        [33, 8],
        [44, 12],
        [56, 15],
      ]
        .map(([x, y]) => ring(x, y, 3.4, pink))
        .join('') +
      shape(lilac, 'M14 28Q32 33 50 28Q43 38 50 49Q32 53 15 48Q21 39 14 28Z') +
      hi('M23 36L23 43'),
  ],
  [
    '海带',
    shape(
      green,
      'M22 49C28 37 3 36 7 16Q19 15 29 38C33 32 16 14 35 5C48 16 29 32 37 38Q37 22 57 16C59 36 37 39 43 50Z',
    ) +
      pen('M14 24L22 34M48 25L43 32M32 24L33 14', 2.8, leaf) +
      hi('M28 42L26 39'),
  ],
  [
    '虾',
    shape(
      '#ffab88',
      'M3 12L32 14Q55 16 52 33Q50 46 32 45Q27 51 17 48L22 43L14 35Q23 33 32 39Q43 33 28 29Q14 28 3 12Z',
    ) +
      pen(
        'M14 15Q26 2 43 8M27 14L24 28M37 16L32 29M47 22L38 29M51 35L41 33M42 44L38 38M22 28L17 31M28 30L24 33',
        2.2,
      ) +
      dot(15, 18, 2.2) +
      hi('M31 18L34 19'),
  ],
  [
    '虎鲸',
    shape(dark, 'M5 27Q9 16 26 17L39 4L38 21L48 31L58 21L56 33L60 40L49 38Q35 50 14 41Q2 36 5 27Z') +
      fill(white, 'M6 31Q21 31 32 38Q46 42 51 35Q39 50 14 39Z') +
      dot(25, 25, 5.3, white, 0, 3) +
      dot(13, 28, 1.9, white) +
      shape(dark, 'M26 34Q26 46 40 49L36 38', 2.6),
  ],
  [
    '珍珠贝',
    shape('#ac98d2', 'M11 33Q1 20 14 16Q17 6 26 10Q32 2 39 11Q51 9 52 18Q62 20 53 34Z') +
      pen('M15 17L24 28M26 11L30 26M39 11L36 24M52 19L43 28', 2.3) +
      shape(lilac, 'M6 33Q30 24 57 33Q50 50 32 50Q12 49 6 33Z') +
      shape(blush, 'M6 33Q30 24 57 33Q34 45 6 33Z', 2.3) +
      ring(32, 26, 11, '#fff4e5') +
      pen('M26 24L30 20', 3, '#e3c1de'),
  ],
  [
    '飞鱼',
    shape(blue, 'M4 36Q10 26 26 28L45 34L59 26L55 37L58 46L45 40Q11 51 4 36Z') +
      shape(ice, 'M22 31Q33 6 52 6L47 17L51 17L40 26L43 26Z') +
      pen('M29 26Q39 16 46 13M27 40L39 44', 2.2) +
      dot(13, 35, 2.3) +
      hi('M19 33L25 34'),
  ],
  [
    '海参',
    shape(
      '#91694f',
      'M5 38Q5 32 11 29L10 21L17 23L21 18L22 11L30 15L37 12L41 6L46 11Q57 9 58 19L55 26L60 31L52 32L48 38L39 37L33 44L28 42L20 49L14 45Q6 46 5 38Z',
    ) +
      pen('M15 36L19 31L23 31M27 24L31 21L35 23M34 33L38 29L42 30M44 21L48 17L51 19', 2.8, tan) +
      dot(24, 38, 2, cream) +
      dot(46, 26, 2, cream),
  ],
]
