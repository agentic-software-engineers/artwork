// Builds the ASE lockup, the mark beside the "ASE" lettering, from the badge, so both always share one drawing, and the
// lettering in braille from its dot grid.
// usage: node .github/tools/logo.mjs build | check
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'

const BADGES = ['brand/ase/badge/light.svg', 'brand/ase/badge/dark.svg']
const MARK = 'brand/ase/logo/mark/color.svg'
const INK = { light: '#0d0f0f', dark: '#f5fafa' } // Harbor Night and Foam from brand/colors/tokens.json
const errors = []

const round = (n) => Number(n.toFixed(3))
const pairs = (d) => {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number)
  return n.flatMap((_, i) => (i % 2 ? [] : [[n[i], n[i + 1]]]))
}
const box = (ds) => {
  const p = ds.flatMap(pairs)
  return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))]
}

// the mark and lettering groups of a badge, as path data
const group = (svg, id) => {
  const body = svg.match(new RegExp(`<g id="${id}">([\\s\\S]*?)</g>`))?.[1] ?? ''
  return [...body.matchAll(/<path[^>]* d="([^"]+)"/g)].map((m) => m[1])
}
const badges = BADGES.map((path) => readFileSync(path, 'utf8'))
const [mark, lettering] = ['mark', 'lettering'].map((id) => group(badges[0], id))
for (const [i, svg] of badges.entries()) {
  if (!group(svg, 'mark').length || !group(svg, 'lettering').length) errors.push(`${BADGES[i]} has a <g id="mark"> and a <g id="lettering">`)
  for (const id of ['mark', 'lettering']) {
    if (group(svg, id).join() !== group(badges[0], id).join()) errors.push(`${BADGES[i]} draws the same ${id} as ${BADGES[0]}`)
  }
}

// the tide gradient of the mark, carried onto the badge's smaller mark
const markSvg = readFileSync(MARK, 'utf8')
const master = box([...markSvg.matchAll(/<path id="\w+"[^>]* d="([^"]+)"/g)].map((m) => m[1]))
const small = box(mark)
const scale = (small[3] - small[1]) / (master[3] - master[1])
const at = ([x, y]) => [round(small[0] + (x - master[0]) * scale), round(small[1] + (y - master[1]) * scale)]
const [, x1, y1, x2, y2] = markSvg.match(/<linearGradient id="[^"]+" x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/).map(Number)
const stops = [...markSvg.matchAll(/<stop offset="([^"]+)" stop-color="([^"]+)"\/>/g)]
const [g1, g2] = [at([x1, y1]), at([x2, y2])]

function lockup(mode) {
  const [bx0, by0, bx1, by1] = box([...mark, ...lettering])
  const [w, h] = [round(bx1 - bx0), round(by1 - by0)]
  const paths = (ds, fill) => ds.map((d) => `    <path d="${d}" fill="${fill}"/>\n`).join('')
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${round(bx0)} ${round(by0)} ${w} ${h}">\n` +
    '  <defs>\n' +
    `    <linearGradient id="tide" x1="${g1[0]}" y1="${g1[1]}" x2="${g2[0]}" y2="${g2[1]}" gradientUnits="userSpaceOnUse">\n` +
    stops.map(([, o, c]) => `      <stop offset="${o}" stop-color="${c}"/>\n`).join('') +
    '    </linearGradient>\n' +
    '  </defs>\n' +
    `  <g id="mark">\n${paths(mark, 'url(#tide)')}  </g>\n` +
    `  <g id="lettering">\n${paths(lettering, INK[mode])}  </g>\n` +
    '</svg>\n'
  )
}

// the lettering in braille: each cell reads two columns and four rows of the grid, a set dot lighting its braille dot
const GRID = 'brand/ase/logo/lettering/grid.txt'
const DOTS = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]]
function braille(text) {
  const rows = text.replace(/\n$/, '').split('\n')
  // Hold the grid to whole braille cells of dots and gaps
  if (rows.length % 4 || rows.some((r) => r.length !== rows[0].length || r.length % 2 || /[^#.]/.test(r))) {
    errors.push(`${GRID} holds rows of '#' and '.', as many as whole braille cells take, all as wide as the first`)
    return ''
  }
  const lines = []
  // Read the grid one braille row at a time
  for (let top = 0; top < rows.length; top += 4) {
    let line = ''
    // Light each cell's dots from its two columns and four rows
    for (let left = 0; left < rows[0].length; left += 2) {
      let bits = 0
      // Visit the cell's four rows
      for (const [y, row] of DOTS.entries()) {
        // Light the braille dot of each set dot in the row's two columns
        for (const [x, bit] of row.entries()) {
          // Take a set dot
          if (rows[top + y][left + x] === '#') bits |= bit
        }
      }
      line += bits ? String.fromCodePoint(0x2800 + bits) : ' '
    }
    lines.push(line.trimEnd())
  }
  return lines.join('\n') + '\n'
}

const built = {
  'brand/ase/logo/lockup/light.svg': lockup('light'),
  'brand/ase/logo/lockup/dark.svg': lockup('dark'),
  'brand/ase/logo/lettering/braille.txt': braille(readFileSync(GRID, 'utf8')),
}
const command = process.argv[2]
if (command === 'build' && !errors.length) {
  mkdirSync('brand/ase/logo/lockup', { recursive: true })
  for (const [path, content] of Object.entries(built)) writeFileSync(path, content)
  console.log('brand/ase/logo/lockup written from the badge, brand/ase/logo/lettering/braille.txt from its grid')
} else if (command === 'check') {
  for (const [path, content] of Object.entries(built)) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== content) errors.push(`${path} matches its source, run node .github/tools/logo.mjs build`)
  }
} else if (command !== 'build') {
  errors.push('usage: node .github/tools/logo.mjs build | check')
}
if (errors.length) {
  for (const message of errors) console.error(message)
  process.exit(1)
}
if (command === 'check') console.log('the lockup draws the badge\'s mark and lettering, the braille draws the grid')
