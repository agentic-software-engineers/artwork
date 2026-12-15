// Builds the ASE wordmark and the lockup of mark and wordmark from the mark and Geist Bold, and checks the committed files.
// usage: node .github/tools/logo.mjs build | check
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
import opentype from 'opentype.js'

const MARK = 'ase/logo/mark/color.svg'
const FONT = 'fonts/geist-1.10.0/Geist-Bold.ttf'
const TEXT = 'ASE'
const TRACKING = 0.04 // of the cap height, added after each letter
const PAD = 12 // the mark's own margin on its canvas
const PNG_SCALE = 1024 / 384 // the scale of the mark's PNG
const TIDE = [['0', '#4bdfcb'], ['0.5', '#27bbe5'], ['1', '#3b6fe0']]
const INK = { black: '#000000', white: '#ffffff', night: '#0d0f0f' }

const round = (n) => Number(n.toFixed(3))
const numbers = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number)

// the mark's parts by id, and the measures the wordmark takes from them
const markSvg = readFileSync(MARK, 'utf8')
const parts = Object.fromEntries([...markSvg.matchAll(/<path id="(\w+)"[^>]* d="([^"]+)"/g)].map(([, id, d]) => [id, d]))
const ys = (id) => numbers(parts[id]).filter((_, i) => i % 2 === 1)
const xs = (id) => numbers(parts[id]).filter((_, i) => i % 2 === 0)
const capTop = Math.min(...ys('block_high')) // the caps start at the top of the upper block
const baseline = Math.max(...ys('block_low')) // and sit on the bottom of the lower block
const block = baseline - Math.min(...ys('block_low'))
const markTop = Math.min(...ys('bridge'))
const markBottom = Math.max(...ys('hull'))
const markLeft = Math.min(...xs('hull'))
const markRight = Math.max(...Object.keys(parts).flatMap(xs))
// the slant of the bridge's long edge, as x per y
const bridge = [...parts.bridge.matchAll(/(-?[\d.]+) (-?[\d.]+) L(-?[\d.]+) (-?[\d.]+)/g)]
  .map((m) => m.slice(1).map(Number))
  .filter(([, y0, , y1]) => y0 !== y1)
  .sort((a, b) => Math.abs(b[1] - b[3]) - Math.abs(a[1] - a[3]))[0]
const slant = Math.abs((bridge[2] - bridge[0]) / (bridge[3] - bridge[1]))

// the letters as outlines: Geist Bold at the cap height of the two blocks, kerned, tracked and slanted to the bridge
function letters(x) {
  const font = opentype.parse(readFileSync(FONT).buffer)
  const cap = baseline - capTop
  const size = (cap * font.unitsPerEm) / font.tables.os2.sCapHeight
  const glyphs = font.stringToGlyphs(TEXT)
  const paths = []
  glyphs.forEach((glyph, i) => {
    const d = glyph.getPath(x, baseline, size).commands.map((c) => {
      const p = (px, py) => `${round(px + slant * (baseline - py))} ${round(py)}`
      if (c.type === 'M' || c.type === 'L') return `${c.type}${p(c.x, c.y)}`
      if (c.type === 'Q') return `Q${p(c.x1, c.y1)} ${p(c.x, c.y)}`
      if (c.type === 'C') return `C${p(c.x1, c.y1)} ${p(c.x2, c.y2)} ${p(c.x, c.y)}`
      return 'Z'
    })
    paths.push({ id: TEXT[i], d: d.join(' ') })
    const kern = glyphs[i + 1] ? font.getKerningValue(glyph, glyphs[i + 1]) : 0
    x += ((glyph.advanceWidth + kern) * size) / font.unitsPerEm + (glyphs[i + 1] ? TRACKING * cap : 0)
  })
  return { paths, right: x + slant * (baseline - capTop) }
}

const gradient = (id, x1, y1, x2, y2) =>
  `    <linearGradient id="${id}" x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" gradientUnits="userSpaceOnUse">\n` +
  TIDE.map(([o, c]) => `      <stop offset="${o}" stop-color="${c}"/>\n`).join('') +
  '    </linearGradient>\n'

function svg([x0, y0, x1, y1], defs, groups) {
  const w = round(x1 - x0)
  const h = round(y1 - y0)
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${round(x0)} ${round(y0)} ${w} ${h}">\n` +
    (defs ? `  <defs>\n${defs}  </defs>\n` : '') +
    groups.map(([id, fill, paths]) => `  <g id="${id}" fill="${fill}">\n${paths.map((p) => `    <path id="${p.id}" d="${p.d}"/>\n`).join('')}  </g>\n`).join('') +
    '</svg>\n'
  )
}

// every file this tool owns, by path
function files() {
  const out = {}
  const mark = Object.entries(parts).map(([id, d]) => ({ id, d }))
  const [mx1, my1, mx2, my2] = markSvg.match(/<linearGradient id="[^"]+" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/).slice(1).map(Number)

  // the wordmark alone, tight to its letters with the mark's margin
  const alone = letters(0)
  const wordBox = [-PAD, capTop - PAD, alone.right + PAD, baseline + PAD]
  const wordTide = gradient('tide', 0, baseline, alone.right, capTop)
  out['ase/logo/wordmark/color.svg'] = svg(wordBox, wordTide, [['wordmark', 'url(#tide)', alone.paths]])
  out['ase/logo/wordmark/white.svg'] = svg(wordBox, '', [['wordmark', INK.white, alone.paths]])
  out['ase/logo/wordmark/black.svg'] = svg(wordBox, '', [['wordmark', INK.black, alone.paths]])

  // the lockup: the mark, one block height of space, then the wordmark
  const word = letters(markRight + block)
  const lockBox = [markLeft - PAD, markTop - PAD, word.right + PAD, markBottom + PAD]
  const markTide = gradient('tide', mx1, my1, mx2, my2)
  out['ase/logo/lockup/color.svg'] = svg(lockBox, markTide, [['mark', 'url(#tide)', mark], ['wordmark', INK.night, word.paths]])
  out['ase/logo/lockup/color-white-text.svg'] = svg(lockBox, markTide, [['mark', 'url(#tide)', mark], ['wordmark', INK.white, word.paths]])
  out['ase/logo/lockup/white.svg'] = svg(lockBox, '', [['mark', INK.white, mark], ['wordmark', INK.white, word.paths]])
  out['ase/logo/lockup/black.svg'] = svg(lockBox, '', [['mark', INK.black, mark], ['wordmark', INK.black, word.paths]])

  for (const path of Object.keys(out)) {
    const width = Math.round(Number(out[path].match(/ width="([\d.]+)"/)[1]) * PNG_SCALE)
    out[path.replace(/\.svg$/, '.png')] = new Resvg(out[path], { fitTo: { mode: 'width', value: width } }).render().asPng()
  }
  return out
}

const command = process.argv[2]
const built = files()
if (command === 'build') {
  for (const [path, content] of Object.entries(built)) {
    mkdirSync(path.replace(/\/[^/]+$/, ''), { recursive: true })
    writeFileSync(path, content)
  }
  console.log(`${Object.keys(built).length} logo files written`)
} else if (command === 'check') {
  const stale = Object.entries(built).filter(([path, content]) => !existsSync(path) || !Buffer.from(content).equals(readFileSync(path)))
  for (const [path] of stale) console.error(`${path} matches the build, run node .github/tools/logo.mjs build`)
  if (stale.length) process.exit(1)
  console.log(`${Object.keys(built).length} logo files match the mark and Geist Bold`)
} else {
  console.error('usage: node .github/tools/logo.mjs build | check')
  process.exit(2)
}
