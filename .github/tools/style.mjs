// Holds brand/style/tokens.json to its sources: every colour comes from a cited file, every reference resolves and text reaches 4.5:1.
import { existsSync, readFileSync } from 'node:fs'

const T = JSON.parse(readFileSync('brand/style/tokens.json', 'utf8'))
const errors = []
const fail = (message) => errors.push(message)

// relative luminance and contrast ratio after WCAG 2.2
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

for (const [role, font] of Object.entries(T.fonts)) {
  for (const file of [font.file, font.license]) if (!existsSync(file)) fail(`fonts.${role}: ${file} is missing`)
}

const roles = Object.keys(T.modes.light)
for (const [mode, colours] of Object.entries(T.modes)) {
  if (Object.keys(colours).join() !== roles.join()) fail(`modes.${mode} has the same roles as modes.light`)
  for (const [role, { value, source, oklch }] of Object.entries(colours)) {
    if (!/^#[0-9a-f]{6}$/.test(value)) fail(`modes.${mode}.${role}: ${value} is a lowercase #rrggbb value`)
    if (source === 'brand/style/tokens.json') {
      if (!oklch) fail(`modes.${mode}.${role}: a value defined here names its oklch`)
    } else if (!existsSync(source) || !readFileSync(source, 'utf8').toLowerCase().includes(value)) {
      fail(`modes.${mode}.${role}: ${value} appears in ${source}`)
    }
  }
  // every text role reaches 4.5:1 on the grounds it is used on
  for (const role of ['ink', 'muted', 'accentText', 'alert', 'caution']) {
    for (const ground of colours[role].on ?? ['canvas', 'surface']) {
      const ratio = contrast(colours[role].value, colours[ground].value)
      if (ratio < 4.5) fail(`modes.${mode}.${role} on ${ground} reaches 4.5:1, not ${ratio.toFixed(2)}`)
    }
  }
}

// references name a role, a stroke width, a radius, a type style or an icon
const icons = (name) => existsSync(`${T.icon.set}/${name}.svg`)
const known = { fill: roles, stroke: roles, width: Object.keys(T.stroke), radius: Object.keys(T.radius), name: Object.keys(T.type), type: Object.keys(T.type), opacity: ['depth'] }
const palette = readFileSync('brand/colors/tokens.json', 'utf8').toLowerCase()
for (const group of ['elements', 'tags', 'lines']) {
  for (const [name, spec] of Object.entries(T[group])) {
    for (const [key, value] of Object.entries(spec)) {
      if (key === 'icon' && !icons(value)) fail(`${group}.${name}.icon: ${value} is in ${T.icon.set}`)
      if (known[key] && typeof value === 'string' && !known[key].includes(value)) fail(`${group}.${name}.${key}: ${value} is one of ${known[key].join(', ')}`)
    }
  }
}
for (const [name, { icon }] of Object.entries(T.kinds)) {
  if (!icons(icon)) fail(`kinds.${name}.icon: ${icon} is in ${T.icon.set}`)
}
const kindIcons = Object.values(T.kinds).map(({ icon }) => icon)
if (new Set(kindIcons).size !== kindIcons.length) fail('kinds give each kind its own icon')
if (Object.keys(T.kinds).join() !== Object.keys(T.kinds).sort().join()) fail('kinds are sorted by name')
for (const [mode, map] of Object.entries(T.ansi)) {
  const keys = ['foreground', 'background', 'cursor', ...Array.from({ length: 16 }, (_, i) => String(i))]
  if (Object.keys(map).sort().join() !== keys.sort().join()) fail(`ansi.${mode} names foreground, background, cursor and 0 to 15`)
  for (const [key, value] of Object.entries(map)) {
    if (!roles.includes(value) && !(/^#[0-9a-f]{6}$/.test(value) && palette.includes(value))) fail(`ansi.${mode}.${key}: ${value} is a role or a colour in brand/colors/tokens.json`)
  }
}

if (errors.length) {
  for (const message of errors) console.error(message)
  process.exit(1)
}
console.log('brand/style/tokens.json follows its sources')
