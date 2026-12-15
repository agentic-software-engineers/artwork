/**
 * Keeps the icon set consistent. `check` holds every icon in icons/line to the rules in
 * icons/README.md and confirms that icons/tide and the gallery match the sources.
 * `build` writes icons/tide and the gallery from them.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { join } from "node:path"

const LINE = "icons/line"
const TIDE = "icons/tide"
const README = "icons/README.md"
const HEAD = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'
const SAFE = [1.5, 14.5]
const CATEGORIES = ["account", "actions", "arrows", "communication", "development", "files", "layout", "media", "navigation", "security", "shapes", "status", "time", "weather"]
const ELEMENTS = {
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  path: ["d"],
  rect: ["x", "y", "width", "height", "rx"],
}
const GRADIENT = '<defs><linearGradient id="tide" x1="0" y1="0" x2="16" y2="16" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4BDFCB"/><stop offset=".45" stop-color="#27BBE5"/><stop offset="1" stop-color="#3B6FE0"/></linearGradient></defs>'

/** The Tide variant: the same drawing, stroked with the Tide gradient. */
const tide = (svg) => svg.replace('stroke="currentColor"', 'stroke="url(#tide)"').replace(HEAD.replace('stroke="currentColor"', 'stroke="url(#tide)"'), (h) => `${h}\n  ${GRADIENT}`)

/** The README with its gallery listing every icon in the Tide variant. */
function readme(names) {
  const text = readFileSync(README, "utf8")
  const cells = names.map((n) => `<img src="tide/${n}.svg" width="32" height="32" alt="${n}" title="${n}">`)
  const gallery = ["<!-- gallery:start -->", ...cells, "<!-- gallery:end -->"].join("\n")
  return text.replace(/<!-- gallery:start -->[\s\S]*<!-- gallery:end -->/, gallery)
}

/** Every point a path visits, taken from its absolute commands. */
function pathPoints(d, fail) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g) ?? []
  const points = []
  let cmd = null, x = 0, y = 0
  const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 }
  for (let i = 0; i < tokens.length;) {
    if (/[A-Za-z]/.test(tokens[i])) {
      cmd = tokens[i++]
      if (!(cmd in arity)) fail(`uses the command ${cmd}, the rules allow absolute M L H V C Q A Z`)
      if (cmd === "Z") continue
    }
    const n = arity[cmd], a = tokens.slice(i, i + n).map(Number); i += n
    if (cmd === "H") x = a[0]
    else if (cmd === "V") y = a[0]
    else if (cmd === "A") { x = a[5]; y = a[6] }
    else { for (let k = 0; k < n - 2; k += 2) points.push([a[k], a[k + 1]]); x = a[n - 2]; y = a[n - 1] }
    points.push([x, y])
  }
  return points
}

function check() {
  const problems = []
  const files = readdirSync(LINE)
  const names = [...new Set(files.map((f) => f.replace(/\.(svg|json)$/, "")))].sort()
  for (const name of names) {
    const fail = (msg) => problems.push(`${name}: ${msg}`)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail("needs a kebab-case name")
    if (!files.includes(`${name}.svg`)) { fail("has metadata but no SVG"); continue }
    if (!files.includes(`${name}.json`)) fail("has an SVG but no JSON")

    const svg = readFileSync(join(LINE, `${name}.svg`), "utf8")
    const lines = svg.trimEnd().split("\n")
    if (lines[0] !== HEAD) fail("must open with the shared <svg> line from icons/README.md")
    if (lines.at(-1) !== "</svg>") fail("must close with </svg> on its own line")
    for (const el of lines.slice(1, -1)) {
      const m = el.match(/^  <([a-z]+)((?: [a-z0-9-]+="[^"]*")*)\/>$/)
      if (!m) { fail(`has a line outside the rules: ${el.trim()}`); continue }
      const [, tag, attrs] = m
      if (!(tag in ELEMENTS)) { fail(`uses <${tag}>, the rules allow ${Object.keys(ELEMENTS).join(", ")}`); continue }
      const values = Object.fromEntries([...attrs.matchAll(/ ([a-z0-9-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]))
      for (const key of Object.keys(values)) if (!ELEMENTS[tag].includes(key)) fail(`sets ${key} on <${tag}>, colour and stroke come from the <svg> line`)
      const num = (k) => Number(values[k] ?? 0)
      let points = []
      if (tag === "path") points = pathPoints(values.d ?? "", fail)
      if (tag === "circle") points = [[num("cx") - num("r"), num("cy") - num("r")], [num("cx") + num("r"), num("cy") + num("r")]]
      if (tag === "ellipse") points = [[num("cx") - num("rx"), num("cy") - num("ry")], [num("cx") + num("rx"), num("cy") + num("ry")]]
      if (tag === "rect") points = [[num("x"), num("y")], [num("x") + num("width"), num("y") + num("height")]]
      if (tag === "line") points = [[num("x1"), num("y1")], [num("x2"), num("y2")]]
      for (const [px, py] of points) if (px < SAFE[0] || px > SAFE[1] || py < SAFE[0] || py > SAFE[1]) fail(`reaches ${px} ${py}, outside the safe zone ${SAFE[0]}–${SAFE[1]}`)
    }

    if (files.includes(`${name}.json`)) {
      const meta = JSON.parse(readFileSync(join(LINE, `${name}.json`), "utf8"))
      if (Object.keys(meta).join() !== "tags,categories,aliases") fail("JSON holds exactly tags, categories and aliases, in that order")
      for (const key of ["tags", "categories", "aliases"]) {
        const list = meta[key] ?? []
        if (!Array.isArray(list) || list.some((v) => typeof v !== "string")) fail(`${key} is a list of strings`)
        else if (list.join() !== [...new Set(list)].sort().join()) fail(`${key} is sorted and has no repeats`)
      }
      if (!meta.tags?.length) fail("needs at least one tag")
      if (!meta.categories?.length) fail("needs at least one category")
      for (const c of meta.categories ?? []) if (!CATEGORIES.includes(c)) fail(`has the category ${c}, the list is ${CATEGORIES.join(", ")}`)
    }

    const built = join(TIDE, `${name}.svg`)
    if (!existsSync(built) || readFileSync(built, "utf8") !== tide(svg)) fail(`differs from icons/tide, run node .github/tools/icons.mjs build`)
  }
  if (readFileSync(README, "utf8") !== readme(names.filter((n) => files.includes(`${n}.svg`)))) problems.push(`${README}: gallery differs, run node .github/tools/icons.mjs build`)
  for (const f of existsSync(TIDE) ? readdirSync(TIDE) : []) if (!names.includes(f.replace(/\.svg$/, ""))) problems.push(`${f}: in icons/tide without a source in icons/line`)
  if (problems.length) { console.error(problems.join("\n")); process.exit(1) }
  console.log(`${names.length} icons follow the rules`)
}

function build() {
  mkdirSync(TIDE, { recursive: true })
  for (const f of readdirSync(LINE).filter((f) => f.endsWith(".svg"))) writeFileSync(join(TIDE, f), tide(readFileSync(join(LINE, f), "utf8")))
  const names = readdirSync(LINE).filter((f) => f.endsWith(".svg")).map((f) => f.replace(/\.svg$/, "")).sort()
  writeFileSync(README, readme(names))
  console.log("icons/tide and the gallery written")
}

const command = process.argv[2]
if (command === "check") check()
else if (command === "build") build()
else { console.error("usage: node .github/tools/icons.mjs check|build"); process.exit(2) }
