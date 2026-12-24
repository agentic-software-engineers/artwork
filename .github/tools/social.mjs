// Builds each repository's GitHub social preview from its mark, the ASE lockup and the dark tokens, writes every project's
// README and the root README's project table in one shape, and checks the committed files against the build.
// usage: node .github/tools/social.mjs build | check
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

// every project is titled by its folder name, with .github for the folder github, in its README and its preview
const title = (dir) => (dir === 'github' ? '.github' : dir)

// each repository by its folder here, with the tagline of its README, and private when it carries no social preview
const REPOS = [
  { dir: 'artwork', tagline: 'Draw the mark. Push the code. Get the brand.' },
  { dir: 'devcontainer-features', tagline: 'Pick the tool. Add one line. Get the environment.' },
  { dir: 'elements', tagline: 'Pick the component. Build the view. Get the look.' },
  { dir: 'github', tagline: 'Change it here. Check it everywhere. Stay aligned.' },
  { dir: 'infra', tagline: 'Declare the platform. Push the code. Get the stack.', private: true },
  { dir: 'mosaic', tagline: 'Write the issue. Run the agents. Get the pull request.' },
  { dir: 'mosaic-laravel-php-kits', tagline: 'Pick the kit. Write the issue. Get the app.' },
  { dir: 'o3s', tagline: 'Open the projects. Run the agents. Stay locked down.' },
  { dir: 'taperec', tagline: 'Describe the steps. Push the code. Get the video.' },
  { dir: 'website', tagline: 'Add the page. Push the code. Get the site.' },
]

// GitHub's social preview: 1280 by 640, solid ground, under 1 MB
const W = 1280
const H = 640
const LIMIT = 1024 * 1024
const MARGIN = 112 // left and right
const MARK = 208
const GAP = 64 // between mark and text
const SIGNATURE = { height: 36, bottom: 64 } // the ASE lockup, bottom left
const NAME = { size: 112, weight: 600, min: 56 }
const TAG = { size: 34, weight: 400, min: 20, space: 48 }
const FONTS = ['brand/fonts/geist-1.10.0/Geist-SemiBold.ttf', 'brand/fonts/geist-1.10.0/Geist-Regular.ttf']

const dark = JSON.parse(readFileSync('brand/style/tokens.json', 'utf8')).modes.dark
const COLOR = { ground: dark.canvas.value, name: dark.ink.value, tagline: dark.muted.value }

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const round = (n) => Number(n.toFixed(2))

// an SVG file placed as a nested viewport with its own viewBox, its ids prefixed by scope so two files never share one
function nest(path, scope, x, y, height) {
  const svg = readFileSync(path, 'utf8')
  const [, vx, vy, vw, vh] = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/).map(Number)
  const body = svg
    .slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
    .replace(/\bid="([^"]+)"/g, `id="${scope}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${scope}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${scope}-$1"`)
  const width = (height * vw) / vh
  return { svg: `<svg x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${height}" viewBox="${vx} ${vy} ${vw} ${vh}">${body}</svg>`, box: [x, y, width, height] }
}

const render = (svg) => new Resvg(svg, { font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Geist' } })
const text = (s, size, weight, color, y = 0) => `<text x="0" y="${round(y)}" font-family="Geist" font-size="${round(size)}" font-weight="${weight}" fill="${color}">${escape(s)}</text>`
const bbox = (body) => render(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${body}</svg>`).getBBox()

// a line of text at its size, made smaller until it fits the width the mark leaves
function fit(s, { size, weight, min }, width) {
  const measured = bbox(text(s, size, weight, '#000', H / 2)).width
  return Math.max(min, Math.min(size, (size * width) / measured))
}

function preview({ dir, tagline }) {
  const name = title(dir)
  const textLeft = MARGIN + MARK + GAP
  const width = W - MARGIN - textLeft
  const nameSize = fit(name, NAME, width)
  const tagSize = fit(tagline, TAG, width)
  // the name and tagline as one block, centred on the mark by their ink
  const block = text(name, nameSize, NAME.weight, COLOR.name, nameSize) + text(tagline, tagSize, TAG.weight, COLOR.tagline, nameSize + TAG.space + tagSize)
  const ink = bbox(block)
  const centre = (H - SIGNATURE.bottom - SIGNATURE.height) / 2
  const signatureTop = H - SIGNATURE.bottom - SIGNATURE.height
  const parts = [nest(`projects/${dir}/logo/mark/color.svg`, 'mark', MARGIN, centre - MARK / 2, MARK), nest('brand/ase/logo/lockup/dark.svg', 'lockup', MARGIN, signatureTop, SIGNATURE.height)]
  const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${COLOR.ground}"/>${body}</svg>`
  const words = `<g transform="translate(${round(textLeft - ink.x)} ${round(centre - ink.y - ink.height / 2)})">${block}</g>`
  return { svg: page(parts[0].svg + words + parts[1].svg), alone: parts.map((part) => ({ svg: page(part.svg), box: part.box })) }
}

// the pixels of a region match those of the file drawn alone in the same place, so nothing in the preview restyles a mark or the lockup
function same(pixels, alone, [x, y, w, h]) {
  const reference = render(alone).render().pixels
  for (let row = Math.floor(y); row < Math.ceil(y + h); row++) {
    const start = (row * W + Math.floor(x)) * 4
    const end = (row * W + Math.ceil(x + w)) * 4
    if (!pixels.subarray(start, end).equals(reference.subarray(start, end))) return false
  }
  return true
}

const command = process.argv[2]
const errors = []
// the cards of the public repositories
const CARDED = REPOS.filter((repo) => !repo.private)
for (const repo of CARDED) {
  const path = `projects/${repo.dir}/social-preview.png`
  const { svg, alone } = preview(repo)
  const image = render(svg).render()
  const png = image.asPng()
  for (const [i, part] of alone.entries()) {
    if (!same(image.pixels, part.svg, part.box)) errors.push(`${path} draws its ${i ? 'ASE lockup' : 'mark'} exactly as the file alone`)
  }
  if (png.length >= LIMIT) errors.push(`${path} stays under 1 MB, it is ${png.length} bytes`)
  if (command === 'build') writeFileSync(path, png)
  else if (command === 'check' && (!existsSync(path) || !png.equals(readFileSync(path)))) errors.push(`${path} matches the build, run node .github/tools/social.mjs build`)
  else if (command !== 'build' && command !== 'check') errors.push('usage: node .github/tools/social.mjs build | check')
}
// every project folder
const PROJECTS = readdirSync('projects', { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)

// the files every project carries, in one order, with one wording
const FILES = [
  ['icons/favicon.ico', '16 + 32 px', 'Browser tab'],
  ['icons/icon-192.png', '192 px', 'Web app manifest'],
  ['icons/icon-512.png', '512 px', 'Web app manifest'],
  ['icons/apple-icon.png', '180 px', 'iOS home screen, on Harbor Night'],
]
// the social preview, which a project carries when it is a public repository
const CARD = ['social-preview.png', '1280 × 640 px', 'GitHub social preview']
const PUBLIC = new Set(CARDED.map((repo) => repo.dir))

// a project's README: Files, Mark and, for a project with a card, Social preview, in that order, a missing file shown
// as a dash
function readme(dir) {
  const has = (file) => existsSync(`projects/${dir}/${file}`)
  const card = PUBLIC.has(dir)
  const files = (card ? [...FILES, CARD] : FILES).map(([file, size, use]) => (has(file) ? `| [\`${file}\`](${file}) | ${size} | ${use} |` : `| \`${file}\` | — | — |`))
  const cell = (file) => `        <td><a href="${file}"><img src="${file}" width="90"></a></td>`
  const mark = ['color', 'white', 'black'].flatMap((tone) => ['    <tr>', `        <th>${tone}</th>`, cell(`logo/mark/${tone}.png`), cell(`logo/mark/${tone}.svg`), '    </tr>'])
  const preview = has('social-preview.png')
    ? `        <td><a href="social-preview.png"><img src="social-preview.png" alt="${title(dir)} social preview" width="100%"></a></td>`
    : '        <td>—</td>'
  return [
    `# ${title(dir)}`, '',
    '## Files', '', '| File | Size | Use |', '| --- | --- | --- |', ...files, '',
    '## Mark', '', '<table>', '    <tr>', '        <th></th>', '        <th>PNG</th>', '        <th>SVG</th>', '    </tr>', ...mark, '</table>', '',
    ...(card ? ['## Social preview', '', '<table>', '    <tr>', preview, '    </tr>', '</table>', ''] : []),
  ].join('\n')
}

// the root README's table: the brand, then every project sorted by its title
function table(text) {
  const row = (mark, name, folder) => `| <img src="${mark}" width="40" alt=""> | ${name} | [\`${folder}/\`](${folder}) |`
  const rows = PROJECTS.map(title).sort().map((name) => (name === '.github' ? 'github' : name))
    .map((dir) => row(`projects/${dir}/logo/mark/color.svg`, title(dir), `projects/${dir}`))
  const lines = ['| Icon | Project | Folder |', '| --- | --- | --- |', row('brand/ase/logo/mark/color.svg', 'Agentic Software Engineers', 'brand'), ...rows]
  return text.replace(/<!-- projects:start -->[\s\S]*<!-- projects:end -->/, ['<!-- projects:start -->', '', ...lines, '', '<!-- projects:end -->'].join('\n'))
}

// Hold a project without a card to no social preview file
for (const dir of PROJECTS.filter((dir) => !PUBLIC.has(dir))) {
  // Name a preview file that a project without a card still holds
  if (existsSync(`projects/${dir}/social-preview.png`)) errors.push(`projects/${dir}/social-preview.png belongs to a public repository`)
}

const pages = Object.fromEntries(PROJECTS.map((dir) => [`projects/${dir}/README.md`, readme(dir)]))
pages['README.md'] = table(readFileSync('README.md', 'utf8'))
for (const [path, text] of Object.entries(pages)) {
  if (command === 'build') writeFileSync(path, text)
  else if (command === 'check' && (!existsSync(path) || readFileSync(path, 'utf8') !== text)) errors.push(`${path} matches the build, run node .github/tools/social.mjs build`)
}

if (errors.length) {
  for (const message of new Set(errors)) console.error(message)
  process.exit(1)
}
console.log(`${CARDED.length} social previews and ${PROJECTS.length} project READMEs ${command === 'build' ? 'written' : 'match the build'}`)
