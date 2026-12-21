// Hand-drawn deck. IDs 0-49 are produce, 50-99 are household items.
// The twelve original illustrations for each set keep their ink and color layers separate.
const ink = '#292922',
  white = '#fffefa',
  sun = '#ffda53'
const path = (d, fill = 'none', w = 2.6, color = ink) =>
  '<path d="' +
  d +
  '" stroke="' +
  color +
  '" stroke-width="' +
  w +
  '" stroke-linecap="round" stroke-linejoin="round" fill="' +
  fill +
  '"/>'
const circle = (x, y, r, f = white, w = 2, c = ink) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="' +
  r +
  '" fill="' +
  f +
  '" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '"/>'
const pics = [
  'M31 18C6 5 6 40 19 49Q25 53 32 49C54 59 61 4 31 18ZM32 20Q31 10 26 7M33 14Q32 4 46 5Q45 14 33 14M19 24Q16 27 17 32',
  'M12 37Q39 41 42 14L41 7L47 6L49 15Q58 42 28 49Q15 51 7 41L8 37ZM10 38L13 43M19 43Q42 44 46 23',
  'M39 16Q51 19 44 28Q35 39 10 50Q5 50 10 43Q23 21 31 17Q34 14 39 16ZM36 15C31 -2 44 1 42 13C51 -4 62 8 46 16C64 11 60 25 46 20M23 27L29 32M16 36L19 38M33 36L30 33',
  'M30 15Q33 8 40 4M31 12Q18 14 16 4Q28 2 31 12M16 28C2 19 23 7 26 20M25 23C22 12 40 11 39 22M39 17C56 9 58 31 47 29M28 32C17 17 46 17 37 32M20 26C5 38 29 43 28 32M41 24C57 24 47 44 37 35M27 34C23 46 43 46 38 34M24 39C20 54 40 55 38 42',
  'M32 14C20 11 26 22 15 32C-2 58 70 58 47 30C39 24 43 13 32 14ZM31 15Q31 7 37 4M30 11Q19 13 16 5Q26 2 30 11M19 36Q17 39 21 42M36 43L36 44',
  'M43 13C29 7 26 25 15 27C-9 34 13 64 35 43Q47 32 47 19ZM38 12L44 10L49 4L54 8L48 14L51 23L43 20L39 25L37 18L30 17ZM11 36Q12 31 20 31',
  'M31 15Q-5 10 26 48Q32 55 39 47Q70 10 31 15ZM32 11C19 -3 14 7 24 13L16 18L27 18L32 24L36 18L48 18L41 12Q53 1 33 10L34 4M20 25L21 27M30 31L30 33M42 25L41 27M29 40L30 41M37 35L37 36',
  'M4 26L50 7C75 54 12 68 4 26ZM10 24C19 51 61 41 45 10M21 28L23 29M33 24L34 26M42 20L42 22M34 33L35 34',
  'M14 39C16 23 36 -4 49 8Q58 16 39 35L21 45ZM12 50L17 44Q5 34 13 22Q21 29 21 38Q27 29 51 27Q44 46 21 46L17 52ZM21 21L33 30M29 13L43 26M38 8L49 18M44 8L22 32M50 13L39 25',
  'M8 28C6 10 35 -7 53 18Q66 35 39 31L22 31Q8 33 8 28ZM25 32L21 45Q20 52 38 49Q45 49 39 32M17 19Q22 13 25 18Q26 23 19 23ZM34 11C25 16 44 21 40 12ZM43 25Q46 17 50 25Q48 30 43 25',
  'M32 17L18 9L27 10L24 3L33 10L40 3L39 11L47 9L37 18M31 16C10 15 6 53 32 51C58 54 52 14 31 16ZM18 24L39 49M29 17L47 39M15 36L33 19M20 45L43 23M29 50L48 32',
  'M30 18L26 8L34 6L35 17C67 5 67 55 39 47Q33 52 24 47C-4 55 -2 6 30 18ZM23 17C10 19 11 47 23 47M40 17C53 20 52 46 41 47M31 17Q18 33 30 48M34 18Q44 36 34 48M35 12Q46 4 48 10Q49 15 44 13',
  'M27 36C46 40 61 16 44 8C32 1 20 11 20 26L5 41L5 50L14 49L14 43L20 43L20 39L24 40ZM35 16C40 10 47 20 39 23Q31 23 35 16Z',
  'M23 31L48 6Q50 15 35 29L24 40M40 32L15 6Q13 17 29 31L39 41M24 34C12 21 3 44 16 48C24 51 28 40 24 34ZM40 33C54 21 60 46 48 48Q36 50 40 33ZM31 28L32 29',
  'M13 31C11 4 53 5 51 31C52 55 12 56 13 31ZM16 17L9 12Q15 1 26 8L21 14M42 14L38 8Q49 0 56 13L50 18M21 46L17 51M43 46L47 51M32 19L32 31L41 34M18 30L20 30M44 30L46 30M32 42L32 44',
  'M5 26C9 2 52 1 59 26Q51 20 42 26Q33 21 23 26Q14 20 5 26ZM32 7L32 3M23 25Q23 14 32 8Q41 15 42 25M32 25L32 44C32 55 18 52 21 43',
  'M10 17L45 17L43 42Q43 50 19 48Q11 48 11 40ZM45 23C62 16 60 40 44 39M11 21Q25 24 45 21M20 12Q15 9 20 4M29 12Q24 8 30 3M37 12L38 8',
  'M8 49L12 35L44 5Q50 3 55 14L23 45ZM12 35L23 45M40 9L51 19M17 40L44 14M10 43L14 47',
  'M24 16L34 22L16 50Q11 53 6 46ZM18 15L27 3L51 18L56 30Q49 24 41 25L36 31L25 23L28 20L23 17L21 20ZM28 34L20 29',
  'M16 49L20 43L43 43L48 49ZM25 43L12 28L29 14M33 16L19 29L32 43M29 17Q27 2 42 8L53 12L37 32ZM40 30Q51 32 51 18M52 28L56 31M47 34L48 38M55 23L60 24',
  'M8 44Q7 49 14 50L41 23L55 10L50 6L35 18L27 22ZM34 17L28 10L42 2L48 8M33 9L36 13M38 6L41 10M14 40L18 43',
  'M6 20Q6 15 13 15L21 15L25 8L39 8L43 15L53 15Q58 15 58 21L57 43Q57 48 50 48L12 48Q6 48 6 43ZM19 31C19 14 46 14 46 31C46 49 19 48 19 31ZM26 32Q26 25 33 25M48 21L52 21M11 11L16 11',
  'M17 26C9 -3 53 -3 47 26M22 18L42 18L47 25Q65 51 36 49L21 49C12 47 11 38 17 26ZM16 30L5 22L4 29L13 41M28 17L28 13L36 13L36 17M18 25L46 25M22 33Q18 38 22 42',
  'M30 21Q27 4 44 4L38 14L46 20L56 12Q55 30 39 29L18 49C9 55 2 43 10 37ZM14 42L15 42',
]
function objects(i, seg) {
  const coral = '#fa7265',
    sky = '#74bcee',
    teal = '#64cbbb',
    gold = '#ffcd55',
    steel = '#aec6d6',
    light = '#fffefa'
  const high = (d, w = 2.2) => pen(d, '#fff9df', w)
  switch (i) {
    case 12:
      return (
        fill(seg[0], gold) +
        fill('M6 48L26 31Q39 37 50 22Q49 36 27 36L24 40L20 39L20 43L14 43L14 49L5 50Z', '#f5a53e') +
        fill(seg[1], light) +
        high('M25 22Q26 13 33 11M11 41L20 32')
      )
    case 13:
      return (
        fill(seg[0], steel) +
        fill(seg[1], '#d6e6ef') +
        fill(seg[2], coral) +
        fill(seg[3], coral) +
        circle(17.5, 39.7, 4.3, light, 0) +
        circle(46.6, 39.7, 4.3, light, 0) +
        high('M20 16L26 23M42 17L37 22', 1.7)
      )
    case 14:
      return (
        fill(seg[0], coral) +
        circle(32, 30.5, 15.1, '#fff7da', 0) +
        fill(seg[1], sky) +
        fill(seg[2], sky) +
        high('M15 11L18 9M44 9L47 10', 1.8)
      )
    case 15:
      return (
        fill(seg[0], sky) +
        fill(seg[2] + 'Q33 21 23 26Z', gold) +
        fill('M6 25Q13 16 24 22L23 26Q14 20 5 26ZM41 22Q49 17 58 24L59 26Q51 20 42 26Z', '#4397d4') +
        high('M14 17Q17 13 22 12')
      )
    case 16:
      return (
        fill(seg[1], teal) +
        fill('M45 27C55 23 55 36 44 35Z', light) +
        fill(seg[0], teal) +
        fill('M10 17L45 17L45 21Q25 24 11 21Z', '#fef2cb') +
        fill('M12 41Q37 49 43 29V43Q41 50 17 48Z', '#3baea5') +
        high('M16 27L16.5 34')
      )
    case 17:
      return (
        fill(seg[0], gold) +
        fill('M17 40L45 13L51 19L23 45Z', '#ff9c43') +
        fill('M40 9L44 5Q50 3 55 14L51 19Z', coral) +
        fill('M8 49L12 35L23 45Z', '#f9d8ad') +
        fill('M8 49L10 43L14 47Z', '#3f4850') +
        high('M20 32L35 18', 1.8)
      )
    case 18:
      return (
        fill(seg[0], '#e8ab6f') +
        fill('M17 29L28 34L16 50Q11 53 6 46Z', coral) +
        fill(seg[1], steel) +
        fill('M25 23L28 20L22 16L27 12L47 24L41 25L36 31Z', '#839fb8') +
        high('M29 9L40 16M11 44L17 35')
      )
    case 19:
      return (
        fill(seg[0], sky) +
        fill(seg[1] + 'L33 16L19 29L32 43Z', steel) +
        fill(seg[4], '#ffdf73') +
        fill(seg[3], gold) +
        fill('M29 17L37 32L42 26L30 12Z', '#ef9c36') +
        high('M35 11L40 11')
      )
    case 20:
      return (
        fill(seg[0], teal) +
        fill('M9 43L27 22L34 30L14 50Q8 49 9 43Z', sky) +
        fill(seg[1], '#a4e5e2') +
        high('M20 35L26 28', 1.8)
      )
    case 21:
      return (
        fill(seg[0], '#ffbd60') +
        fill('M6 20Q6 15 13 15H21L25 8H39L43 15H53Q58 15 58 21V25H6Z', '#b9d5e2') +
        fill(seg[1], '#46637e') +
        circle(32.5, 31.6, 9, sky, 0) +
        circle(35, 35, 4, '#438bba', 0) +
        high('M11 30L11 37M38 30L37 28')
      )
    case 22:
      return (
        fill(seg[2], coral) +
        fill(seg[3], gold) +
        fill(seg[1], coral) +
        fill('M22 18H42L47 25H18Z', '#ffa879') +
        fill('M16 44Q42 49 50 32Q58 51 36 49H22Z', '#db534e') +
        high('M28 30L32 30')
      )
    case 23:
      return (
        fill(seg[0], steel) +
        fill('M10 37L20 30L29 38L18 49C9 55 2 43 10 37Z', sky) +
        fill('M29 37L39 25Q50 26 55 16Q54 30 39 29Z', '#809db7') +
        high('M35 14L37 10M16 37L28 27')
      )
    default:
      return ''
  }
}

const fill = (d, c) => path(d, c, 0, 'none'),
  pen = (d, c, w) => path(d, 'none', w, c)
const leaf = '#8dce6e',
  lime = '#c0dc60',
  light = '#fff7d6'
function paint(i) {
  const seg = pics[i].split(/(?=M)/),
    f = (n, c) => fill(seg[n], c),
    spot = (x, y, r = 1.5) => circle(x, y, r, light, 0)
  switch (i) {
    case 0:
      return (
        f(0, '#ff7061') +
        f(2, leaf) +
        fill('M15 38Q29 55 43 35Q49 27 47 17C58 20 51 57 32 49Q20 54 15 38', '#eb5148') +
        pen('M22 22Q20 22 19 25', light, 3) +
        spot(21, 30, 1.4)
      )
    case 1:
      return (
        f(0, '#ffdf52') +
        fill('M11 43Q38 51 49 17Q52 42 28 49Q18 51 11 43', '#f9b536') +
        fill('M41 7L47 6L48 13L42 12', leaf) +
        pen('M26 39Q33 38 37 33', light, 2.8)
      )
    case 2:
      return (
        f(0, '#ff9840') +
        f(1, leaf) +
        fill('M10 50Q37 32 45 20Q49 30 10 50', '#f47231') +
        pen('M27 25L33 20', light, 2.4)
      )
    case 3:
      return (
        f(1, leaf) +
        fill('M14 26L20 17L46 17L47 31L33 45L21 35Z', '#a684d9') +
        ['#b294ec', '#c4a0ed', '#996fd4', '#bc93e7', '#aa81dd', '#8d69c9', '#9a75d1', '#8864bd']
          .map((c, j) => f(j + 2, c))
          .join('') +
        spot(17, 20, 1.8) +
        spot(29, 26) +
        spot(44, 20) +
        spot(21, 31)
      )
    case 4:
      return (
        f(0, lime) +
        f(2, '#68b36e') +
        fill('M12 39Q17 48 35 43Q51 38 40 19Q62 48 37 49Q15 51 12 39', '#96c750') +
        pen('M21 33L25 28', light, 2.7) +
        spot(27, 24)
      )
    case 5:
      return (
        f(0, '#9d7bd6') +
        fill('M8 42Q28 49 44 19L47 19C42 52 16 57 8 42', '#785abb') +
        f(1, leaf) +
        pen('M20 34Q23 33 25 31', '#ede2ff', 2.6)
      )
    case 6:
      return (
        f(0, '#ff716a') +
        fill('M24 46Q40 47 48 20C50 34 39 51 32 51Q28 51 24 46', '#e84f58') +
        f(1, leaf) +
        pen('M16 21L17 25', light, 2.4)
      )
    case 7:
      return (
        f(0, '#73c47c') +
        f(1, '#ff726b') +
        pen('M10 24C19 51 61 41 45 10', '#fff0bd', 4.5) +
        f(1, '#ff726b') +
        pen('M16 24L35 16', '#ffaca1', 2.3)
      )
    case 8:
      return (
        f(0, '#ffce4d') +
        f(1, '#87ca70') +
        fill('M21 42Q35 34 48 31Q39 47 21 46', '#55ad71') +
        pen('M35 11L39 9', light, 2.7)
      )
    case 9:
      return (
        f(1, '#ffdfb8') +
        fill('M25 32L39 32L40 37L24 38', '#ebb98a') +
        f(0, '#f87753') +
        fill('M10 26Q32 32 53 18Q66 35 39 31L22 31Q8 33 10 26', '#e85f43') +
        f(2, light) +
        f(3, light) +
        f(4, light)
      )
    case 10:
      return (
        f(0, '#7cbd62') +
        f(1, '#ffcd52') +
        fill('M19 46Q40 50 44 23C57 42 38 60 19 46', '#f5a639') +
        spot(24, 23, 2)
      )
    case 11:
      return (
        f(0, '#ffa446') +
        fill('M18 19Q-3 41 22 47Q34 54 41 47C64 52 64 20 48 17Q58 36 41 40Q19 48 18 19', '#f68937') +
        fill('M30 18L26 8L34 6L35 17Z', '#77b171') +
        pen('M20 24Q17 27 17 31', light, 2.6) +
        pen('M27 22L26 25', light, 2)
      )
    default:
      return objects(i, seg)
  }
}

const heads = [
  'M-14 3L-14 -14L-5 -9Q0 -11 5 -9L14 -14L14 3Q14 15 0 14Q-14 14 -14 3Z',
  'M-12 3Q-12 -4 -8 -6Q-16 -22 -9 -22Q-4 -22 -2 -9L2 -9Q4 -23 10 -22Q16 -21 8 -6Q14 -3 13 4C12 18 -13 18 -12 3Z',
  'M-13 0C-22 -10 -12 -17 -6 -10Q0 -12 6 -10C12 -18 23 -9 13 0Q17 14 0 14Q-17 14 -13 0Z',
  'M-13 4Q-14 -9 -4 -10L-3 -15L1 -12L6 -16L5 -9Q14 -8 13 4C12 18 -12 18 -13 4Z',
  'M-14 -3Q-16 -11 -7 -11Q-1 -15 6 -11Q15 -12 14 -2L14 4C15 18 -15 18 -14 4Z',
  'M-13 4L-16 -16L-6 -9Q0 -13 6 -9L16 -16L13 4L1 14Q-1 15 -13 4Z',
  'M-13 -2Q-13 -15 0 -15Q13 -14 13 -1L15 3C17 18 -17 18 -15 3Z',
  'M-15 3Q-18 -2 -14 -5Q-15 -16 -8 -16Q-3 -17 -1 -10H2Q4 -17 9 -16Q15 -15 14 -5Q18 0 15 5C13 17 -13 17 -15 3Z',
  'M-14 1C-23 -9 -8 -19 -6 -11Q0 -13 6 -11C12 -19 22 -10 14 1C18 18 -18 18 -14 1Z',
  'M-14 3L-14 -14L-6 -10Q0 -12 6 -10L14 -14L14 3C13 17 -13 17 -14 3Z',
  'M-13 2Q-15 -12 -9 -11L-7 -15Q-3 -18 0 -13Q6 -18 8 -11Q16 -12 13 -2Q18 5 12 9Q9 15 1 14Q-6 16 -11 10Q-19 8 -13 2Z',
  'M-13 -6C-11 -15 12 -17 13 -5L15 5Q13 16 0 14Q-14 15 -15 5Z',
]
const fur = [
  '#ffd294',
  white,
  '#c1ded9',
  sun,
  '#ffdab4',
  '#fe9b55',
  '#465671',
  '#96da74',
  '#fca6af',
  '#bea9ec',
  white,
  '#e2a974',
]
const marks = [
  '',
  '',
  '',
  '',
  path('M-7 -10Q-18 -14 -18 1Q-18 7 -11 4ZM7 -10Q18 -14 18 1Q18 7 11 4Z', '#aa6f47', 2),
  fill('M-12 2Q-3 1 0 9Q4 1 12 2L1 13Z', white),
  fill('M-12 4Q-12 -10 0 -3Q11 -10 13 5Q12 13 0 13Q-13 13 -12 4', white),
  circle(-8, -9, 3, white, 0) +
    circle(8, -9, 3, white, 0) +
    circle(-8, -9, 1.5, ink, 0) +
    circle(8, -9, 1.5, ink, 0),
  path('M-6 6C-6 1 6 1 6 6C6 12 -6 12 -6 6Z', '#ff777b', 1.4),
  circle(-6, 1, 5.4, white, 1.3) + circle(6, 1, 5.4, white, 1.3),
  circle(0, 3, 10, '#ffe1b3', 0),
  path('M-11 -8L-16 -17Q-7 -18 -5 -12M12 -6L17 -16Q9 -19 6 -12', '#fff2cb', 2),
]
export const avatarCount = heads.length
export function avatar(id) {
  const i = Number.isInteger(id) && id >= 0 && id < avatarCount ? id : 0
  const face =
    path(heads[i], fur[i], 2.2) +
    marks[i] +
    (i === 7 ? path('M-4 3Q0 8 4 3') : path('M-6 0L-6 2M6 0L6 2M-2 5Q0 8 2 5', 'none', 2.35))
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-20 -20 40 40">' +
    (i === 1 ? '<g transform="translate(0 4)">' + face + '</g>' : face) +
    '</svg>'
  )
}

// Each new card pairs its name with the painted shapes to keep artwork and labels together.
const coral = '#fa7265',
  sky = '#74bcee',
  teal = '#64cbbb',
  gold = '#ffcd55',
  steel = '#aec6d6',
  orange = '#ffa446',
  pink = '#ff97a2',
  purple = '#ae90dd',
  cream = '#ffe8c1',
  brown = '#c88b57',
  green = '#5db470',
  blue = '#458aca'
const shape = (c, d) => path(d, c, 2.85)
const strokes = (d, w = 2.65) => path(d, 'none', w)
const hi = (d) => pen(d, light, 2.5)
const dot = (x, y, r = 1.6, c = ink) => circle(x, y, r, c, 0)
const ring = (x, y, r, c) => circle(x, y, r, c, 2.8)
const sample = (name, i) => [name, paint(i) + strokes(pics[i], 2.85)]
const produce = [
  ...'苹果 香蕉 胡萝卜 葡萄 梨 茄子 草莓 西瓜 玉米 蘑菇 菠萝 南瓜'.split(' ').map(sample),
  [
    '桃子',
    shape(leaf, 'M31 16Q32 2 50 4Q44 18 31 16ZM31 16Q16 18 11 6Q25 3 31 16Z') +
      shape(pink, 'M31 18C6 1 -1 43 32 51C66 40 57 1 31 18Z') +
      strokes('M28 16Q42 24 34 37') +
      hi('M16 27Q16 21 21 20'),
  ],
  [
    '柠檬',
    shape(sun, 'M13 21Q24 5 44 12C51 6 57 13 54 20Q53 40 25 43Q12 50 10 39Q3 27 13 21Z') +
      shape(leaf, 'M46 13Q28 17 27 4Q38 1 46 13Z') +
      hi('M13 29Q14 23 21 20') +
      strokes('M40 29L40 30M34 34L34 35', 2.4),
  ],
  [
    '樱桃',
    strokes('M18 31Q35 19 34 5Q35 21 46 31') +
      shape(leaf, 'M33 7Q17 0 13 14Q26 18 33 7Z') +
      ring(18, 37, 12, '#f6535e') +
      ring(45, 38, 12, coral) +
      hi('M12 36Q12 32 16 32M39 37Q39 33 43 33'),
  ],
  [
    '橙子',
    ring(32, 28, 23, orange) +
      circle(32, 28, 18.8, light, 0) +
      circle(32, 28, 16, orange, 0) +
      pen('M32 11V45M15 28H49M19 16L45 40M19 40L45 16', light, 2.7) +
      dot(32, 28, 3, light),
  ],
  [
    '芒果',
    shape('#ffbf41', 'M49 16C39 1 18 8 14 27Q12 37 6 39Q13 55 37 47Q59 41 49 16Z') +
      fill('M23 15Q42 1 49 21Q44 30 26 25Z', '#ff9352') +
      shape(green, 'M42 11Q49 0 60 7Q56 17 42 11Z') +
      hi('M18 32Q19 22 25 19'),
  ],
  [
    '猕猴桃',
    ring(32, 28, 23, brown) +
      ring(32, 28, 18, lime) +
      dot(32, 28, 6, light) +
      strokes('M32 16V18M32 38V40M20 28H22M42 28H44M24 20L25 21M39 35L40 36M24 36L25 35M39 21L40 20', 2.55),
  ],
  [
    '牛油果',
    shape(green, 'M18 17C20 -2 45 -1 46 17C47 24 58 32 48 45C40 55 18 54 13 41C8 31 17 24 18 17Z') +
      fill('M22 17C24 4 40 4 42 17C43 26 53 32 45 42C39 49 21 50 17 40C13 32 21 23 22 17Z', '#e0eb79') +
      ring(32, 34, 10, brown) +
      hi('M27 33L30 30'),
  ],
  [
    '椰子',
    shape(brown, 'M10 23Q9 3 29 5Q47 5 48 28Q44 45 21 40Q9 37 10 23Z') +
      dot(19, 17, 2.2) +
      dot(25, 13, 2) +
      dot(26, 20, 2.2) +
      shape('#b17146', 'M15 26L56 32Q49 55 27 49Q15 45 15 26Z') +
      shape(white, 'M15 26C16 16 57 21 56 32C54 40 13 35 15 26Z') +
      pen('M24 27Q34 24 47 30', '#cfdee1', 2.5),
  ],
  [
    '蓝莓',
    shape(leaf, 'M25 18Q25 3 43 4Q44 15 25 18Z') +
      ring(20, 23, 14, '#8295db') +
      ring(42, 33, 16, '#6481c6') +
      strokes('M14 15L19 18L24 16L21 22L16 21ZM35 24L41 27L47 24L44 32L38 31Z', 2.3) +
      hi('M12 24L14 28M33 34Q33 39 38 41'),
  ],
  [
    '火龙果',
    shape('#ff6f9d', 'M18 14L13 5L29 11L33 3L40 13L52 7L49 19L57 16L53 32Q49 52 29 51Q7 48 8 24L16 29L9 12Z') +
      shape(white, 'M19 33Q21 17 34 20Q46 20 47 34Q46 47 30 46Q17 44 19 33Z') +
      dot(28, 28) +
      dot(37, 28) +
      dot(33, 34) +
      dot(25, 37) +
      dot(39, 39),
  ],
  [
    '杨桃',
    shape(
      gold,
      'M27 10Q32 -1 37 10L41 18L54 19Q61 20 55 27L45 34L48 46Q49 53 41 49L32 43L19 50Q13 52 15 43L18 33L7 25Q2 20 12 18L23 17Z',
    ) +
      pen('M32 12V29L49 23M32 29L42 43M32 29L21 42M32 29L14 22', '#f18b3b', 3) +
      dot(32, 29, 4, light),
  ],
  [
    '石榴',
    shape(coral, 'M26 14L22 5L31 9L41 4L38 14C62 18 57 51 32 51C5 52 2 19 26 14Z') +
      shape(cream, 'M17 31C17 16 45 16 46 31Q49 45 31 46Q16 44 17 31Z') +
      [
        [25, 28],
        [33, 26],
        [40, 31],
        [35, 39],
        [25, 37],
        [31, 33],
      ]
        .map(([x, y]) => dot(x, y, 3, '#ed4a5a'))
        .join(''),
  ],
  [
    '榴莲',
    shape(brown, 'M32 16L37 3L44 6L38 17Z') +
      shape(
        '#c0c854',
        'M11 20L10 13L20 14L23 7L30 13L35 9L43 15L51 11L51 21L58 24L54 30L58 36L49 38L48 45L40 44L34 52L27 47L18 50L17 44L9 42L11 35L5 30L12 26Z',
      ) +
      strokes('M16 24L20 20L23 25M27 32L31 26L35 31M38 22L41 19L45 23M38 39L42 33L46 36M17 38L21 33L24 37', 2.25),
  ],
  [
    '荔枝',
    shape(green, 'M24 15Q24 1 43 4Q37 15 24 15Z') +
      ring(22, 28, 17, '#fa776b') +
      strokes('M12 24L15 21L18 24M23 19L26 17L29 20M21 31L24 28L26 31M11 33L14 31L16 34', 2.1) +
      ring(42, 34, 16, coral) +
      ring(42, 30, 13, '#fff3e1') +
      shape('#845244', 'M43 33C32 35 34 20 41 23Q50 25 43 33Z'),
  ],
  [
    '山竹',
    ring(30, 31, 20, '#9667b3') +
      shape(green, 'M28 10Q18 0 16 10L20 12Q6 22 24 20L31 15Q42 25 46 17Q48 13 40 12Q43 3 33 6Z') +
      hi('M16 27L15 32') +
      ring(44, 37, 13, '#974989') +
      dot(40, 36, 5, white) +
      dot(47, 33, 5, white) +
      dot(47, 41, 5, white),
  ],
  [
    '柿子',
    shape(orange, 'M32 14C6 6 -1 45 31 49C65 49 60 7 32 14Z') +
      shape(green, 'M29 11L20 5L32 8L44 5L38 12L49 18L36 17L30 23L26 17L15 16Z') +
      hi('M16 23L15 28') +
      strokes('M32 10V4'),
  ],
  [
    '哈密瓜',
    shape(green, 'M5 23L58 14Q60 43 36 46Q9 48 5 23Z') +
      shape('#ffb166', 'M10 22L53 15Q50 40 32 40Q17 40 10 22Z') +
      shape('#fff2c8', 'M20 21L44 16Q41 26 34 28Q25 29 20 21Z') +
      strokes('M29 22L30 23M36 20L36 21', 2),
  ],
  [
    '西红柿',
    shape('#fa6050', 'M32 14C58 3 64 51 31 50C0 51 4 4 32 14Z') +
      shape(leaf, 'M29 13L19 5L31 10L44 4L39 13L51 19L36 18L31 26L27 18L14 19Z') +
      strokes('M33 14Q33 8 30 4') +
      hi('M17 25L16 31') +
      dot(20, 36, 1.8, light),
  ],
  [
    '土豆',
    shape('#deac6b', 'M13 19Q25 3 41 10C57 14 65 43 42 44Q34 43 27 47C7 54 1 30 13 19Z') +
      hi('M14 28Q14 23 21 18') +
      strokes('M23 30L24 30M37 18L38 19M43 33L46 31M16 39L18 40M32 35L33 35', 2.6),
  ],
  [
    '洋葱',
    shape(purple, 'M27 5L32 8L37 4Q34 14 45 18C64 27 53 48 32 48C11 48 4 28 18 20Q27 15 27 5Z') +
      strokes(
        'M29 13C10 27 20 45 29 47M35 13C53 27 44 45 35 47M32 19Q28 35 32 46M28 48L25 51M32 48V52M36 48L39 51',
        2.3,
      ) +
      hi('M16 27L15 31'),
  ],
  [
    '大蒜',
    shape(
      '#ffecd5',
      'M29 5L36 5Q35 19 44 20Q59 22 54 38Q49 50 39 47Q31 53 24 47Q9 49 9 34Q9 20 21 19Q30 18 29 5Z',
    ) +
      strokes('M28 18C12 25 19 46 24 47M36 18C51 23 48 42 39 47M32 23Q28 35 31 46') +
      hi('M13 32L16 28'),
  ],
  [
    '莲藕',
    shape('#dfac86', 'M11 22Q6 11 13 9L21 13Q41 1 50 16L55 31Q57 49 37 50Q19 52 15 31Z') +
      ring(36, 32, 18, cream) +
      [
        [36, 21],
        [26, 27],
        [46, 27],
        [26, 37],
        [46, 37],
        [36, 43],
        [36, 32],
      ]
        .map(([x, y]) => dot(x, y, 3, '#8d5c49'))
        .join('') +
      hi('M18 21L23 17'),
  ],
  [
    '黄瓜',
    shape(green, 'M8 36L38 8C47 -1 62 10 53 20L24 48C14 56 2 46 8 36Z') +
      hi('M13 37L36 15') +
      strokes('M24 34L26 32M18 41L19 41M36 24L39 22M46 13L47 13', 2.15) +
      ring(44, 39, 12, green) +
      dot(44, 39, 8, lime) +
      dot(43, 36) +
      dot(41, 41) +
      dot(47, 40),
  ],
  [
    '辣椒',
    shape('#f95946', 'M42 14C29 11 28 19 26 28Q23 40 5 45C28 54 57 29 48 20Z') +
      shape(green, 'M35 13Q40 9 45 12Q48 3 56 4L57 9Q49 10 50 16Q54 20 50 25L45 20L39 24L40 17L34 18Z') +
      hi('M30 30L34 21'),
  ],
  [
    '青椒',
    shape(green, 'M29 16C13 7 4 22 13 36Q17 52 27 47Q34 54 40 47Q52 49 52 27Q54 9 36 14L39 5L31 4Z') +
      strokes('M28 16Q21 24 27 47M36 15Q44 21 40 47M28 16L33 20L36 15') +
      hi('M16 25L17 21M29 29L30 26'),
  ],
  [
    '西兰花',
    shape('#afdb75', 'M13 26L25 37L23 50H39L37 38L50 25L39 20L33 31L28 18Z') +
      shape(
        green,
        'M12 30Q1 23 11 15Q11 6 22 9C25 0 42 1 42 11Q56 7 54 19Q63 29 49 32Q43 37 36 29Q27 35 22 28Q17 34 12 30Z',
      ) +
      strokes('M18 21Q21 15 27 18M35 13Q42 12 42 19') +
      hi('M16 16L19 14M29 9L34 8'),
  ],
  [
    '白菜',
    shape('#c7de77', 'M15 32Q2 28 9 17Q5 6 18 10Q24 0 32 7Q42 1 45 12Q60 10 55 24L46 40Z') +
      shape(
        '#fff6cf',
        'M14 42L10 24Q21 25 26 37L21 14Q30 13 34 30L44 18L41 34L55 23Q50 49 38 50L24 50Q16 49 14 42Z',
      ) +
      strokes('M26 37L28 44M34 30L33 44M41 34L38 44', 2.1),
  ],
  [
    '豌豆',
    shape(green, 'M7 39Q24 11 54 9L56 17Q48 49 9 46Z') +
      shape('#d5e879', 'M8 39Q23 9 54 9Q50 33 8 39Z') +
      ring(20, 33, 8, leaf) +
      ring(33, 25, 8, leaf) +
      ring(45, 16, 8, leaf) +
      strokes('M51 10L57 5') +
      hi('M17 31L18 30M31 23L32 22M43 14L44 13'),
  ],
  [
    '花生',
    shape('#e8b576', 'M9 30Q13 24 22 22Q27 7 39 6C57 3 61 25 43 29Q34 30 29 42C17 58 -1 43 9 30Z') +
      strokes(
        'M13 31L25 43M22 25L31 35M29 16L40 29M36 10L48 21M12 40L24 29M20 45L29 36M32 24L44 11M40 24L49 15',
        1.9,
      ),
  ],
  [
    '红薯',
    shape('#d67382', 'M7 39Q15 39 20 24Q24 10 40 10L54 5L53 14Q54 31 33 41Q17 50 7 39Z') +
      strokes('M28 24L30 25M37 17L39 18M21 35L23 36', 2.3) +
      hi('M22 29Q23 24 26 20') +
      ring(46, 39, 12, '#ce5f72') +
      dot(46, 39, 8, orange),
  ],
  [
    '竹笋',
    shape(gold, 'M11 39Q12 13 35 4L39 12L49 9L46 21L53 20Q50 40 39 49Q20 55 11 39Z') +
      shape('#bfbb57', 'M12 34L15 16Q34 27 39 49Q15 54 12 34Z') +
      strokes('M30 30L46 21M37 40L49 33M25 21L38 13') +
      hi('M18 26L18 33'),
  ],
  [
    '苦瓜',
    shape(
      '#9fcc5c',
      'M7 42Q4 35 12 33Q10 26 17 24Q16 18 23 17Q25 10 31 11Q35 4 43 7L53 6L54 16Q58 23 50 27Q50 34 43 34Q42 41 33 41Q29 49 22 46Q9 53 7 42Z',
    ) +
      strokes('M16 39L19 35L22 36L25 31L29 31L32 26L36 26L40 20L46 17M25 41L28 39M40 32L44 29') +
      hi('M19 29L24 25M30 18L35 15'),
  ],
  [
    '白萝卜',
    shape(leaf, 'M35 20C26 8 34 1 40 12C45 -1 57 3 49 14C65 10 61 23 46 23Z') +
      shape(white, 'M7 48Q15 42 17 30C22 10 49 12 46 29Q42 46 7 48Z') +
      strokes('M19 30L25 34M29 34L33 39M15 39L18 41') +
      pen('M25 23L31 20', '#bde898', 3.7),
  ],
  [
    '生姜',
    shape(
      '#ebb968',
      'M11 38Q1 33 10 26L18 21L15 15Q14 4 25 7L31 16L41 8Q54 6 51 17L41 24L50 26Q62 31 53 39L37 37L29 48Q16 54 17 43L22 35Z',
    ) +
      strokes('M20 20L24 17M35 17L39 20M31 32L36 36M44 29L43 34M16 27L18 29') +
      hi('M20 11L23 12M25 39L28 35'),
  ],
  [
    '大葱',
    shape(green, 'M23 26L39 4L45 6L35 21L53 6L58 12L43 24L57 20L59 27L33 34Z') +
      shape(white, 'M23 25L34 34L17 47Q7 47 9 38Z') +
      strokes('M11 45L6 49M15 47L13 52M9 41L4 43') +
      pen('M22 32L26 35', '#a5d878', 3),
  ],
  [
    '秋葵',
    shape(green, 'M7 47L32 13L45 10L54 17L48 28Z') +
      strokes('M32 13L39 23L48 28M39 23L7 47M48 12L54 6') +
      shape(leaf, 'M40 34L48 30L57 37L54 47L43 49L38 42Z') +
      dot(46, 37, 2, light) +
      dot(52, 40, 2, light) +
      dot(45, 44, 2, light),
  ],
  [
    '芹菜',
    shape('#bbdd75', 'M12 41L17 50Q26 50 44 22L32 11Q25 29 12 41Z') +
      strokes('M17 44L32 25M21 46L39 23', 2) +
      shape(
        green,
        'M29 24C15 27 13 16 22 15C13 3 30 1 31 12Q46 -5 46 10C56 5 60 19 50 20Q60 33 42 30L38 22L32 24L38 13Z',
      ),
  ],
  [
    '卷心菜',
    ring(32, 28, 23, leaf) +
      shape('#badf73', 'M32 48Q13 34 21 18Q30 10 38 17Q56 29 32 48Z') +
      shape(green, 'M31 50Q6 51 6 24Q15 22 24 30Q38 35 31 50ZM32 50Q29 34 55 21Q62 46 32 50Z') +
      strokes('M16 32L27 44M48 32L37 44M25 21L31 25L37 20', 2.1),
  ],
]

const household = [
  ...'钥匙 剪刀 闹钟 雨伞 杯子 铅笔 锤子 台灯 牙刷 相机 水壶 扳手'
    .split(' ')
    .map((name, i) => sample(name, 12 + i)),
  [
    '手机',
    shape(steel, 'M17 9Q17 4 23 4L43 5Q48 5 48 10L47 47Q47 52 42 52H20Q16 51 16 46Z') +
      shape(sky, 'M18 10L48 11L47 42L16 41Z') +
      hi('M22 26L32 16M24 31L29 26') +
      dot(32, 46.5, 2.2),
  ],
  [
    '手表',
    shape(coral, 'M23 5H41L44 49L21 51Z') +
      ring(32, 27, 17, steel) +
      ring(32, 27, 12, light) +
      strokes('M32 20V28L38 31M50 23L52 26') +
      hi('M27 9L33 9'),
  ],
  [
    '眼镜',
    strokes('M7 25L17 9Q22 6 23 12M56 25L47 8Q43 6 41 12M25 28Q32 24 38 28') +
      ring(18, 32, 12, '#aedff3') +
      ring(46, 32, 12, '#aedff3') +
      hi('M12 32L17 27M40 32L45 27'),
  ],
  [
    '耳机',
    shape(steel, 'M8 32C6 -4 59 -4 56 32L51 32C52 4 13 4 13 32Z') +
      shape(purple, 'M16 25Q2 23 7 42Q9 49 19 48ZM48 25Q62 23 57 42Q55 49 45 48Z') +
      strokes('M15 27L17 44M50 27L48 44', 4) +
      hi('M10 33L11 37M54 33V36'),
  ],
  [
    '书本',
    shape(blue, 'M5 12L59 13V46Q39 43 32 50Q19 43 5 46Z') +
      shape(light, 'M8 7Q24 6 32 13Q43 4 56 8L55 41Q42 39 32 45Q21 40 8 41Z') +
      strokes('M32 13V45M14 17L25 20M14 24L23 26M39 19L50 16M39 26L47 24', 2.2),
  ],
  [
    '书包',
    strokes('M25 13C19 1 46 1 39 13', 4) +
      shape(sky, 'M12 28Q11 8 32 10Q52 9 52 27L53 46Q53 52 43 52H18Q11 51 11 45Z') +
      shape(gold, 'M18 35Q18 30 24 30H41Q47 30 46 39V46H18Z') +
      strokes('M19 36H45M40 37V40') +
      ring(32, 21, 4, coral) +
      hi('M17 25L19 20'),
  ],
  [
    '直尺',
    shape(gold, 'M6 37L46 4L58 18L17 51Z') +
      strokes('M13 31L18 37M19 26L22 30M25 21L30 27M31 16L34 20M37 11L42 17', 2.4) +
      dot(48, 17, 2) +
      hi('M21 43L37 30'),
  ],
  [
    '地球仪',
    strokes('M16 5C-5 42 37 55 51 36M32 45V49M20 50H44', 3.6) +
      ring(32, 23, 18, sky) +
      shape(leaf, 'M15 18L20 11L29 6L34 6L33 12L26 14L30 21L23 23L21 29L15 25Z') +
      shape(leaf, 'M48 16L41 16L36 20L37 27L41 29L40 39Q54 31 48 16Z') +
      hi('M32 30L34 36'),
  ],
  [
    '放大镜',
    shape(coral, 'M29 35L13 51Q6 52 5 44L22 28Z') +
      ring(37, 23, 18, steel) +
      ring(37, 23, 13, '#a6dcf7') +
      hi('M30 24Q31 17 38 16'),
  ],
  [
    '风扇',
    shape(steel, 'M27 35L26 44L15 46L14 51H50L47 46L38 44L37 35Z') +
      ring(32, 22, 19, '#d2f0f1') +
      shape(teal, 'M32 23Q18 14 28 9Q39 4 32 23Q47 11 47 24Q45 32 32 23Q35 41 23 34Q14 27 32 23Z') +
      ring(32, 23, 3, gold),
  ],
  [
    '灯泡',
    shape(gold, 'M24 39C23 31 13 31 15 18C17 -1 48 0 49 19Q50 28 40 38Z') +
      shape(steel, 'M24 38L40 37L39 47L34 51L26 48Z') +
      strokes('M30 37L26 24L32 27L38 23L34 37M26 44L39 42M7 17L3 15M55 15L60 13') +
      hi('M21 18Q22 13 28 11'),
  ],
  [
    '扫帚',
    shape(brown, 'M27 27L51 4Q55 3 57 9L34 32Z') +
      shape(gold, 'M7 42Q15 15 30 24Q42 35 22 51L19 46L15 48Z') +
      shape(coral, 'M15 28L31 41L36 36L21 23Z') +
      strokes('M12 42L16 37M19 46L22 41', 2.3),
  ],
  [
    '马桶',
    shape('#b9dce8', 'M8 6Q25 4 26 7L25 26H8Z') +
      shape(white, 'M9 26H57Q56 39 41 42L44 50H16L21 40Q9 37 9 26Z') +
      shape(sky, 'M9 21L54 20Q59 20 58 26L9 27Z') +
      strokes('M14 11H19M25 40L29 41'),
  ],
  [
    '肥皂',
    shape(pink, 'M6 31Q5 27 12 24L39 15Q46 13 57 23L58 35Q59 39 53 41L27 50Q20 51 7 42Z') +
      strokes('M7 29L22 39L57 26M22 39L22 49') +
      hi('M15 28L33 22') +
      ring(16, 14, 7, '#bcf2fc') +
      ring(29, 7, 3, sky),
  ],
  [
    '拖鞋',
    shape(
      teal,
      'M6 18C3 2 27 -2 26 18L24 41Q22 50 13 48Q8 47 8 37ZM38 17C41 0 61 7 59 23L54 42Q52 54 41 50Q32 49 35 38Z',
    ) +
      shape(gold, 'M6 14L26 14L25 28L7 29ZM37 16L60 20L58 34L35 30Z') +
      hi('M11 20H18M42 22L49 23'),
  ],
  [
    '吹风机',
    shape(steel, 'M31 26L43 25L35 50Q30 53 24 48Z') +
      shape(pink, 'M5 13L35 7C64 0 63 40 36 34L5 28Z') +
      ring(42, 20, 8, white) +
      strokes('M15 14V28M42 16L42 24M31 39L32 37') +
      hi('M20 16L29 14'),
  ],
  [
    '梳子',
    shape('#eab170', 'M4 36L48 5Q54 3 56 10L10 44Q5 45 4 36Z') +
      strokes(
        'M11 43L16 51M17 39L22 47M23 35L28 43M29 31L34 39M35 26L40 34M41 22L46 30M47 18L52 26M53 14L58 22',
        3,
      ) +
      hi('M14 34L36 19'),
  ],
  [
    '衣架',
    strokes('M24 13C25 -2 49 6 35 16Q31 18 32 23', 3.3) +
      shape(orange, 'M30 21Q33 20 37 23L58 39Q63 45 55 46H9Q2 45 6 39ZM32 28L15 40L49 39Z') +
      hi('M10 40L19 33'),
  ],
  [
    '帽子',
    shape(sky, 'M10 31Q10 8 31 9Q52 7 52 35L10 36Z') +
      shape(blue, 'M10 31Q31 33 50 30L59 39Q61 46 46 43L11 38Z') +
      strokes('M30 9Q40 11 40 31M28 7L33 7', 3) +
      hi('M17 25Q19 17 25 16'),
  ],
  [
    '手套',
    shape(
      coral,
      'M19 41L6 27Q4 18 13 20L19 25L16 11Q16 5 23 9L25 18L25 6Q29 0 33 6L34 18L37 8Q43 4 45 11L43 21L48 14Q56 12 55 20L44 42Z',
    ) +
      shape(gold, 'M18 39L45 39L44 50L20 51Z') +
      strokes('M25 43V47M32 43V47M39 43V47', 2) +
      hi('M26 29L28 32'),
  ],
  [
    '袜子',
    shape(teal, 'M27 7L49 8L48 35L26 49C12 56 3 40 16 34L26 29Z') +
      shape(coral, 'M25 5H51V14H25ZM48 35L37 42Q30 30 48 26ZM16 34Q25 37 26 49Q11 54 10 42Q10 37 16 34Z') +
      hi('M31 20H44'),
  ],
  [
    '围巾',
    shape('#ea6e60', 'M18 16L41 12L52 44L38 48L31 29L24 47L11 44Z') +
      shape(gold, 'M12 10Q26 16 49 5Q61 10 50 20Q32 33 9 24Q4 18 12 10Z') +
      strokes('M14 44L12 49M20 46L19 51M42 47L44 52M48 45L50 50M12 17Q32 24 49 12') +
      hi('M18 36L26 38M39 35L46 32'),
  ],
  [
    '皮鞋',
    shape(brown, 'M6 34L7 16Q15 22 24 12Q27 10 30 16Q33 24 51 27Q60 28 58 40Q37 45 7 39Z') +
      shape(cream, 'M6 35Q32 40 58 35V42Q52 47 27 44L21 41L19 45L6 44Z') +
      strokes('M27 19L23 24M33 23L29 28M40 26L36 31') +
      hi('M13 24V29'),
  ],
  [
    '烤面包机',
    shape('#f9c77c', 'M18 25L17 15C3 2 47 -2 44 12L40 25Z') +
      shape(teal, 'M8 27Q8 18 17 18L45 17Q53 17 53 26L52 47L8 47Z') +
      strokes('M38 18L38 46M45 26L45 33M44 29L59 29M15 47V50M46 47V50') +
      ring(23, 34, 6, white) +
      hi('M19 10L24 8'),
  ],
  [
    '平底锅',
    shape(coral, 'M37 28L54 6Q62 4 61 12L44 32Z') +
      shape('#6c879c', 'M5 30V38C5 53 48 53 49 38L50 29Z') +
      shape(steel, 'M5 30C3 14 48 11 50 28C51 42 8 46 5 30Z') +
      shape(white, 'M15 31Q12 25 22 23Q31 18 37 24C50 31 26 39 15 31Z') +
      dot(27, 28, 4, gold),
  ],
  [
    '菜刀',
    shape(brown, 'M31 18L49 3Q58 2 57 11L39 25Z') +
      shape(steel, 'M5 31L29 11L47 30L25 50Q12 45 5 31Z') +
      strokes('M17 44L41 23', 2) +
      dot(13, 31, 2) +
      dot(49, 11, 1.7) +
      hi('M18 25L28 17'),
  ],
  [
    '勺子',
    shape(steel, 'M27 27C20 14 45 -2 53 7C64 17 47 37 34 33L15 50Q5 54 6 43Z') +
      fill('M32 21C36 12 47 7 50 13Q54 22 41 28Q33 30 32 21Z', '#789aaf') +
      hi('M32 20Q35 14 41 12M11 45L22 36'),
  ],
  [
    '饭碗',
    shape(white, 'M9 22Q8 15 17 14Q23 5 32 10Q42 6 45 14Q55 12 55 24Z') +
      strokes('M22 18L24 16M37 16L39 17', 2.1) +
      shape(blue, 'M20 41H43V49H20Z') +
      shape(sky, 'M5 22Q34 24 59 22Q56 44 32 45Q10 45 5 22Z') +
      hi('M12 29Q24 31 51 29'),
  ],
  [
    '筷子',
    shape('#d8884e', 'M6 46L43 4L49 10L9 49Z') +
      shape('#cf7953', 'M17 51L54 8L60 14L20 53Z') +
      strokes('M36 12L42 17M47 16L53 21') +
      hi('M42 9L44 11M53 14L55 16'),
  ],
  [
    '沙发',
    shape(teal, 'M9 33L10 17Q11 10 18 10H47Q54 10 54 18L55 34Z') +
      strokes('M32 12V31M14 44V49M49 44V49', 3.4) +
      shape(sky, 'M6 32C1 16 20 20 18 32H46C44 20 63 16 58 33L56 44H8Z') +
      hi('M17 17L26 16M22 37H41'),
  ],
  [
    '椅子',
    shape(brown, 'M15 5L45 5V27H15Z') +
      shape(orange, 'M15 27H45L52 35L11 36Z') +
      strokes('M12 36L10 51M50 36L52 51M19 36L17 44M40 36L43 44M16 21H44', 3.8) +
      hi('M20 10H36'),
  ],
  [
    '电视',
    strokes('M20 4L32 15L43 4M16 46L12 51M48 46L51 51', 3.2) +
      shape(orange, 'M6 18Q6 13 12 13L52 12Q58 12 58 18V42Q58 47 52 47H11Q6 47 6 41Z') +
      shape('#9fddeb', 'M12 21Q13 17 19 18L40 18Q45 18 44 25L43 40L15 41Q12 41 12 36Z') +
      dot(51, 22, 2.6) +
      dot(51, 30, 2.6) +
      hi('M18 30L25 23M22 34L26 30'),
  ],
  [
    '垃圾桶',
    shape(teal, 'M14 16L50 15L47 49Q33 52 17 49Z') +
      shape(steel, 'M10 17L10 10L54 9V16Z') +
      strokes('M25 10L26 5H38L39 10M24 24L25 43M32 24L32 43M41 24L40 42') +
      hi('M14 13L25 13'),
  ],
  [
    '螺丝刀',
    shape(steel, 'M26 28L44 10L47 5L54 4L57 8L53 14L49 15L31 33Z') +
      shape('#fa705c', 'M27 20L39 31L31 35Q18 54 11 50Q3 45 8 38L23 27Z') +
      strokes('M23 26L33 35') +
      hi('M13 40L22 32M17 44L26 36'),
  ],
  [
    '手电筒',
    shape(blue, 'M6 41L32 16L44 28L19 51Q10 50 6 41Z') +
      shape(sky, 'M24 20L30 8L36 5L56 23L50 30L37 34Z') +
      shape(light, 'M36 5Q46 1 56 23Q50 26 36 5Z') +
      strokes('M31 9L50 29M16 40L23 33', 2.4) +
      hi('M13 39L24 28'),
  ],
  [
    '磁铁',
    shape(coral, 'M7 6L20 6L21 28C21 42 43 43 43 28V6H56V28C56 58 8 59 8 28Z') +
      shape(steel, 'M7 6H20L21 18H7ZM43 6H56V18H43Z') +
      hi('M13 24Q12 33 18 38'),
  ],
  [
    '铃铛',
    ring(32, 44, 7, orange) +
      ring(32, 10, 6, orange) +
      shape(gold, 'M9 42C17 35 13 24 19 16Q31 3 45 16Q50 21 50 33L55 42Q29 45 9 42Z') +
      strokes('M16 36L48 36M9 14L6 21M55 14L58 20') +
      hi('M21 26Q22 19 27 18'),
  ],
  [
    '锁',
    shape(steel, 'M16 28V19C16 -2 48 -1 48 19L49 28H42L41 19C41 8 23 7 23 19V28Z') +
      shape(gold, 'M12 26Q12 22 18 22L47 21Q53 21 53 26V46Q53 51 48 51L17 50Q12 50 12 45Z') +
      dot(32, 33, 4.5) +
      strokes('M32 33V42', 4) +
      hi('M18 28V37'),
  ],
]
import { animals, ocean } from './wildlife.js?v=1'
import { meals, sweets } from './tasty.js?v=1'
import { vehicles, toys } from './adventure.js?v=1'
const deck = [...produce, ...household, ...animals, ...ocean, ...meals, ...sweets, ...vehicles, ...toys]
export const names = deck.map(([name]) => name)
export function icon(id) {
  return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 64 56">' + deck[id][1] + '</svg>'
}
