/**
 * Keeps the icon set consistent with its construction sheet.
 *
 *   check                 holds every icon in brand/icons/line to brand/icons/construction.json and the rules
 *                         below, each failure naming its rule, and confirms the built files and the icon table match
 *                         their sources
 *   build                 writes brand/icons/tide, brand/icons/construction.svg and the icon table in
 *                         brand/icons/README.md
 *   review <file> [dir]   writes a review page that shows each icon in real use, next to the
 *                         same-named icons in dir when given
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { join } from "node:path"
import * as simpleIcons from "simple-icons"

const LINE = "brand/icons/line"
const TIDE = "brand/icons/tide"
const README = "brand/icons/README.md"
const SHEET = "brand/icons/construction.svg"
const T = JSON.parse(readFileSync("brand/icons/construction.json", "utf8"))

const HEAD = `<svg xmlns="http://www.w3.org/2000/svg" width="${T.canvas}" height="${T.canvas}" viewBox="0 0 ${T.canvas} ${T.canvas}" fill="none" stroke="currentColor" stroke-width="${T.stroke.width}" stroke-linecap="${T.stroke.linecap}" stroke-linejoin="${T.stroke.linejoin}">`
const ELEMENTS = {
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  path: ["d"],
  rect: ["x", "y", "width", "height", "rx"],
}
const TIDE_STOPS = [["0", "#4BDFCB"], [".45", "#27BBE5"], ["1", "#3B6FE0"]]
const GRADIENT = `<defs><linearGradient id="tide" x1="0" y1="0" x2="${T.canvas}" y2="${T.canvas}" gradientUnits="userSpaceOnUse">${TIDE_STOPS.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs>`
const EPS = 0.1
// every brand simple-icons carries, by its slug, to keep brand logos out of the set
const BRANDS = new Map(Object.values(simpleIcons).map((icon) => [icon.slug, icon.title]))
const slug = (word) => word.toLowerCase().replace(/[^a-z0-9]/g, "")
const STEP = 0.05

const names = () => readdirSync(LINE).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4)).sort()
const onGrid = (v) => Math.abs(v / T.grid - Math.round(v / T.grid)) < 1e-6
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** The Tide variant: the same drawing, stroked with the Tide gradient. */
const tide = (svg) => svg.replace(HEAD, `${HEAD.replace('stroke="currentColor"', 'stroke="url(#tide)"')}\n  ${GRADIENT}`)

/** Parses one icon into its elements, each with its attributes. */
function parse(svg) {
  const lines = svg.trimEnd().split("\n")
  const elements = []
  const bad = []
  for (const text of lines.slice(1, -1)) {
    const m = text.match(/^  <([a-z]+)((?: [a-z0-9-]+="[^"]*")*)\/>$/)
    if (!m) { bad.push(text.trim()); continue }
    elements.push({ tag: m[1], attrs: Object.fromEntries([...m[2].matchAll(/ ([a-z0-9-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])) })
  }
  return { head: lines[0], tail: lines.at(-1), elements, bad }
}

/** Splits a path into subpaths of segments: lines, curves and arcs in absolute coordinates. */
function segments(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? []
  const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 }
  const subpaths = []
  const unknown = []
  let cmd = null, x = 0, y = 0, start = [0, 0], current = null
  for (let i = 0; i < tokens.length;) {
    if (/[A-Za-z]/.test(tokens[i])) {
      cmd = tokens[i++]
      if (!(cmd in arity)) { unknown.push(cmd); return { subpaths, unknown } }
      if (cmd === "Z") {
        if (current && dist([x, y], start) > 1e-9) current.push({ type: "L", from: [x, y], to: [...start] })
        if (current) current.closed = true
        ;[x, y] = start
        continue
      }
    }
    const a = tokens.slice(i, i + arity[cmd]).map(Number)
    i += arity[cmd]
    const from = [x, y]
    if (cmd === "M") { current = []; subpaths.push(current); [x, y] = a; start = [x, y]; cmd = "L"; continue }
    if (cmd === "L") [x, y] = a
    if (cmd === "H") x = a[0]
    if (cmd === "V") y = a[0]
    if (cmd === "C") { [x, y] = a.slice(4); current.push({ type: "C", from, c1: a.slice(0, 2), c2: a.slice(2, 4), to: [x, y] }); continue }
    if (cmd === "Q") { [x, y] = a.slice(2); current.push({ type: "Q", from, c: a.slice(0, 2), to: [x, y] }); continue }
    if (cmd === "A") { [x, y] = a.slice(5); current.push({ type: "A", from, rx: a[0], ry: a[1], rot: a[2], large: a[3], sweep: a[4], to: [x, y] }); continue }
    current.push({ type: "L", from, to: [x, y] })
  }
  return { subpaths, unknown }
}

/** The centre and angles of an SVG arc, after the endpoint-to-centre conversion in SVG 1.1 F.6.5. */
function arcCentre(s) {
  let { rx, ry } = s
  const [x1, y1] = s.from, [x2, y2] = s.to
  const phi = (s.rot * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi)
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2
  const xp = cos * dx + sin * dy, yp = -sin * dx + cos * dy
  const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry)
  if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda) }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp
  const k = (s.large === s.sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * yp * yp + ry * ry * xp * xp)))
  const cxp = (k * rx * yp) / ry, cyp = (-k * ry * xp) / rx
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const angle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
  const t1 = angle(1, 0, (xp - cxp) / rx, (yp - cyp) / ry)
  let dt = angle((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry)
  if (!s.sweep && dt > 0) dt -= 2 * Math.PI
  if (s.sweep && dt < 0) dt += 2 * Math.PI
  return { cx, cy, rx, ry, t1, dt, cos, sin }
}

/** Points along one segment, close enough together to measure gaps and extents. */
function sample(s) {
  const n = (len) => Math.max(2, Math.ceil(len / STEP))
  if (s.type === "L") {
    const k = n(dist(s.from, s.to))
    return Array.from({ length: k + 1 }, (_, i) => [s.from[0] + ((s.to[0] - s.from[0]) * i) / k, s.from[1] + ((s.to[1] - s.from[1]) * i) / k])
  }
  if (s.type === "A") {
    const { cx, cy, rx, ry, t1, dt, cos, sin } = arcCentre(s)
    const k = n(Math.abs(dt) * Math.max(rx, ry))
    return Array.from({ length: k + 1 }, (_, i) => {
      const t = t1 + (dt * i) / k, ex = rx * Math.cos(t), ey = ry * Math.sin(t)
      return [cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]
    })
  }
  const pts = s.type === "Q" ? [s.from, s.c, s.to] : [s.from, s.c1, s.c2, s.to]
  const k = n(pts.slice(1).reduce((sum, p, i) => sum + dist(pts[i], p), 0))
  return Array.from({ length: k + 1 }, (_, i) => {
    let level = pts, t = i / k
    while (level.length > 1) level = level.slice(1).map((p, j) => [level[j][0] + (p[0] - level[j][0]) * t, level[j][1] + (p[1] - level[j][1]) * t])
    return level[0]
  })
}

/** Points along a closed outline: a circle, an ellipse or a rounded rectangle. */
function outline(el) {
  const v = (k) => Number(el.attrs[k] ?? 0)
  if (el.tag === "circle" || el.tag === "ellipse") {
    const rx = el.tag === "circle" ? v("r") : v("rx"), ry = el.tag === "circle" ? v("r") : v("ry")
    const k = Math.max(8, Math.ceil((2 * Math.PI * Math.max(rx, ry)) / STEP))
    return Array.from({ length: k }, (_, i) => [v("cx") + rx * Math.cos((2 * Math.PI * i) / k), v("cy") + ry * Math.sin((2 * Math.PI * i) / k)])
  }
  const [x, y, w, h, r] = ["x", "y", "width", "height", "rx"].map(v)
  const d = `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`
  return segments(d).subpaths[0].filter((s) => s.type !== "A" || r > 0).flatMap(sample)
}

/** The angle of a straight segment in degrees, folded into 0–180. */
const slope = (s) => ((Math.atan2(s.to[1] - s.from[1], s.to[0] - s.from[0]) * 180) / Math.PI + 360) % 180

/** Smallest distance between two point clouds, with the two points that are closest. */
function gap(a, b) {
  let best = Infinity, pair = null
  for (const p of a) for (const q of b) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < best) { best = d; pair = [p, q] } }
  return { d: Math.sqrt(best), pair }
}

/** Every problem one icon has against the construction sheet and the rules. */
function inspect(name, svg) {
  const problems = []
  const fail = (msg) => problems.push(`${name}: ${msg}`)
  const { head, tail, elements, bad } = parse(svg)
  const slopeIcon = T.angles.slopeIcons.includes(name)
  const allowed = [...T.angles.base, ...(slopeIcon ? T.angles.slope : []), 180]
  if (head !== HEAD) fail(`must open with this line, so size, colour and stroke live in one place: ${HEAD}`)
  if (tail !== "</svg>") fail("must close with </svg> on its own line")
  for (const text of bad) fail(`has a line outside the rules, which hold one <path>, <circle>, <ellipse>, <line> or <rect> per line, indented by two spaces and closed with />: ${text}`)

  const parts = []
  for (const el of elements) {
    if (!(el.tag in ELEMENTS)) { fail(`uses <${el.tag}>, the rules allow ${Object.keys(ELEMENTS).join(", ")}`); continue }
    for (const key of Object.keys(el.attrs)) if (!ELEMENTS[el.tag].includes(key)) fail(`sets ${key} on <${el.tag}>, colour and stroke come from the <svg> line`)
    const v = (k) => Number(el.attrs[k] ?? 0)

    if (el.tag === "path") {
      const { subpaths, unknown } = segments(el.attrs.d ?? "")
      for (const c of unknown) fail(`uses the path command ${c}, the rules allow absolute M L H V C Q A Z`)
      for (const sub of subpaths) {
        parts.push(sub.length ? sub.flatMap(sample) : [])
        for (const s of sub) {
          for (const p of dist(s.from, s.to) < EPS ? [s.from] : [s.from, s.to]) if (!slopeIcon && (!onGrid(p[0]) || !onGrid(p[1]))) fail(`has the point ${p.map((c) => +c.toFixed(3)).join(" ")} off the ${T.grid} grid`)
          if (s.type === "L" && dist(s.from, s.to) > EPS && !allowed.some((a) => Math.abs(slope(s) - a) <= T.angles.tolerance)) fail(`draws a line at ${slope(s).toFixed(1)}°, the sheet allows ${allowed.slice(0, -1).join(", ")}°`)
          if (s.type === "A" && Math.abs(s.rx - s.ry) < 1e-9 && s.rx < T.radii.cornerBelow && Math.abs(Math.abs(arcCentre(s).dt) - Math.PI / 2) < 0.01 && ![T.radii.large, T.radii.small].includes(s.rx)) fail(`rounds a corner with radius ${s.rx}, the sheet allows ${T.radii.small} and ${T.radii.large}`)
        }
        const axis = (s) => s.type === "L" && dist(s.from, s.to) > EPS && [0, 90].some((a) => Math.abs(slope(s) - a) < 0.5)
        // a two-stroke mark such as an arrowhead, a chevron or a tick keeps its point
        const mark = !sub.closed && sub.length === 2 && sub.every((s) => s.type === "L")
        const ring = mark ? [] : sub.closed ? [...sub, sub[0]] : sub
        for (let i = 1; i < ring.length; i++) {
          const [a, b] = [ring[i - 1], ring[i]]
          if (axis(a) && axis(b) && Math.abs(Math.abs(slope(a) - slope(b)) - 90) < 0.5) fail(`has a sharp right-angled corner at ${b.from.join(" ")}, round it with radius ${T.radii.small} or ${T.radii.large}`)
        }
      }
      continue
    }

    if (el.tag === "line") {
      const s = { type: "L", from: [v("x1"), v("y1")], to: [v("x2"), v("y2")] }
      if (!slopeIcon) for (const c of [...s.from, ...s.to]) if (!onGrid(c)) fail(`has a line end off the ${T.grid} grid`)
      if (dist(s.from, s.to) > EPS && !allowed.some((a) => Math.abs(slope(s) - a) <= T.angles.tolerance)) fail(`draws a line at ${slope(s).toFixed(1)}°, the sheet allows ${allowed.slice(0, -1).join(", ")}°`)
      parts.push(sample(s))
      continue
    }

    for (const k of ELEMENTS[el.tag]) if (!onGrid(v(k))) fail(`sets ${k}=${el.attrs[k]} on <${el.tag}>, off the ${T.grid} grid`)
    if (el.tag === "rect") {
      const want = Math.min(v("width"), v("height")) < T.radii.smallBelow ? T.radii.small : T.radii.large
      if (v("rx") !== want) fail(`rounds a ${v("width")} × ${v("height")} rect with rx ${el.attrs.rx ?? 0}, the sheet gives it ${want}`)
    }
    parts.push(outline(el))
  }

  for (const part of parts) for (const [px, py] of part) {
    if (px < T.liveArea.min - 1e-6 || px > T.liveArea.max + 1e-6 || py < T.liveArea.min - 1e-6 || py > T.liveArea.max + 1e-6) {
      fail(`reaches ${+px.toFixed(2)} ${+py.toFixed(2)}, outside the live area ${T.liveArea.min}–${T.liveArea.max}`)
      break
    }
  }
  // two parts either meet or keep the gap where open space lies between them, and ink of a third part covers the rest
  const need = T.gap + T.stroke.width
  const covered = (p, skip) => parts.some((other, k) => !skip.includes(k) && other.some((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 <= (T.stroke.width / 2) ** 2))
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    if (gap(parts[i], parts[j]).d <= EPS) continue
    const a = parts[i].filter((p) => !covered(p, [i, j])), b = parts[j].filter((p) => !covered(p, [i, j]))
    const { d } = a.length && b.length ? gap(a, b) : { d: Infinity }
    if (d < need - EPS) fail(`keeps two parts ${d.toFixed(2)} apart on their centre lines, the sheet asks for ${need} or for them to meet`)
  }
  return [...new Set(problems)]
}

/** The README with its table listing every icon by name, three to a row. */
function table(list) {
  const text = readFileSync(README, "utf8")
  const per = 3
  const rows = ["| " + Array(per).fill("Icon | Name").join(" | ") + " |", "|" + " --- |".repeat(2 * per)]
  for (let i = 0; i < list.length; i += per) {
    const cells = Array.from({ length: per }, (_, k) => list[i + k])
    rows.push("| " + cells.map((n) => (n ? `<img src="tide/${n}.svg" width="24" alt="${n}"> | \`${n}\`` : " | ")).join(" | ") + " |")
  }
  return text.replace(/<!-- icons:start -->[\s\S]*<!-- icons:end -->/, ["<!-- icons:start -->", "", ...rows, "", "<!-- icons:end -->"].join("\n"))
}

/** The construction sheet as one picture, drawn from brand/icons/construction.json. */
function sheet() {
  const u = 13, c = T.canvas, cell = c * u, pad = 30, label = 40, top = 56
  const k = T.keyshapes, meet = T.gap + T.stroke.width
  const tri = `<path d="${roundedPolygon(k.triangle.points, k.triangle.r)}"/>`
  const panels = [
    ["Live area", `centre lines ${T.liveArea.min} to ${T.liveArea.max}`, ""],
    ["Circle", `r ${k.circle.r}`, `<circle cx="${k.circle.cx}" cy="${k.circle.cy}" r="${k.circle.r}"/>`],
    ["Square", `${k.square.width} × ${k.square.height}, r ${k.square.rx}`, rectTag(k.square)],
    ["Portrait", `${k.portrait.width} × ${k.portrait.height}, r ${k.portrait.rx}`, rectTag(k.portrait)],
    ["Landscape", `${k.landscape.width} × ${k.landscape.height}, r ${k.landscape.rx}`, rectTag(k.landscape)],
    ["Triangle", `${T.liveArea.max - T.liveArea.min} wide once rounded, r ${k.triangle.r}`, tri],
    ["Optical size", "the keyshapes laid over each other", `<g stroke-width=".5"><circle cx="${k.circle.cx}" cy="${k.circle.cy}" r="${k.circle.r}"/>${rectTag(k.square)}${tri}</g>`],
    ["Radii", `${T.radii.large}, and ${T.radii.small} under ${T.radii.smallBelow} px`, `<rect x="2" y="2" width="8" height="8" rx="${T.radii.large}"/><rect x="10.5" y="10.5" width="4" height="4" rx="${T.radii.small}"/>`],
    ["Angles", `${T.angles.base.slice(0, 3).join(", ")}°, ${T.angles.slope.slice(0, 2).join(" and ")}° where listed`, `<path d="M2.5 13.5 H13.5 M2.5 13.5 V2.5 M2.5 13.5 L11 5"/><path d="M2.5 13.5 L12.03 8 M2.5 13.5 L8 3.97" stroke-opacity=".35"/>`],
    ["Gap", `${T.gap} px between strokes, or they meet`, `<path d="M2.5 2.5 H13.5 M2.5 ${2.5 + meet} H13.5"/><circle cx="10.5" cy="${2.5 + 2 * meet + 2.5}" r="2.5"/><path d="M2.5 ${2.5 + 2 * meet + 2.5} H8"/>`],
  ]
  const cols = 5, rows = Math.ceil(panels.length / cols)
  const W = cols * cell + (cols + 1) * pad, H = top + rows * (cell + label) + rows * pad
  const grid = Array.from({ length: c + 1 }, (_, i) => `<path d="M${i} 0 V${c} M0 ${i} H${c}" stroke="#c9d1da" stroke-width="${i % 4 ? 0.03 : 0.06}"/>`).join("")
  const live = `<rect x="${T.liveArea.min}" y="${T.liveArea.min}" width="${T.liveArea.max - T.liveArea.min}" height="${T.liveArea.max - T.liveArea.min}" fill="#27BBE5" fill-opacity=".10" stroke="#27BBE5" stroke-width=".06" stroke-dasharray=".3 .2"/>`
  const body = panels.map(([title, note, shape], i) => {
    const x = pad + (i % cols) * (cell + pad), y = top + Math.floor(i / cols) * (cell + label + pad)
    return `<g transform="translate(${x} ${y})"><g transform="scale(${u})"><rect width="${c}" height="${c}" fill="#ffffff"/>${grid}${live}<g fill="none" stroke="#0D0F0F" stroke-width="${T.stroke.width}" stroke-linecap="round" stroke-linejoin="round">${shape}</g></g><text x="0" y="${cell + 18}" font-weight="600">${title}</text><text x="0" y="${cell + 33}" fill="#4a5262">${note}</text></g>`
  }).join("\n  ")
  const heading = `<text x="${pad}" y="${pad + 8}" font-size="16" font-weight="600">Icon construction</text><text x="${pad + 170}" y="${pad + 8}" fill="#4a5262">${c} px canvas, ${T.stroke.width} px stroke, ${T.stroke.linecap} caps and ${T.stroke.linejoin} joins</text>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" font-size="12" fill="#0D0F0F">\n  <rect width="${W}" height="${H}" fill="#F5FAFA"/>\n  ${heading}\n  ${body}\n</svg>\n`
}

const rectTag = (r) => `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="${r.rx}"/>`

/** A closed polygon with every corner rounded by an arc of radius r. */
function roundedPolygon(points, r) {
  const n = points.length, fmt = (v) => +v.toFixed(2)
  const corners = points.map((p, i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n]
    const u = [(a[0] - p[0]) / dist(a, p), (a[1] - p[1]) / dist(a, p)], v = [(b[0] - p[0]) / dist(b, p), (b[1] - p[1]) / dist(b, p)]
    const half = Math.acos(u[0] * v[0] + u[1] * v[1]) / 2, t = r / Math.tan(half)
    return { in: [p[0] + u[0] * t, p[1] + u[1] * t], out: [p[0] + v[0] * t, p[1] + v[1] * t] }
  })
  return corners.map((k, i) => `${i ? "L" : "M"}${fmt(k.in[0])} ${fmt(k.in[1])} A${r} ${r} 0 0 1 ${fmt(k.out[0])} ${fmt(k.out[1])}`).join(" ") + " Z"
}

/** A page that shows each icon where it will be used: in text, a button and navigation, light and dark. */
function review(out, compare, only) {
  const list = names().filter((n) => !only.length || only.includes(n))
  const inline = (file) => readFileSync(file, "utf8").replace(/<svg[^>]*>/, (tag) => tag.replace(/\s(width|height)="[^"]*"/g, "").replace("<svg", '<svg class="i"'))
  const header = `<div class="row head"><span>icon</span><span>16 px</span><span>20 px</span><span>24 px</span><span>button</span><span>navigation</span><span>ours${compare ? " · reference" : ""}, 48 px</span></div>`
  const theme = () => header + list.map((n) => {
    const ours = inline(join(LINE, `${n}.svg`))
    const theirs = compare && existsSync(join(compare, `${n}.svg`)) ? inline(join(compare, `${n}.svg`)) : ""
    const sized = (s, px) => s.replace('class="i"', `class="i" style="width:${px}px;height:${px}px"`)
    return `<div class="row"><code>${n}</code>
      <p class="t16">${sized(ours, 16)}Body text, 16 px</p>
      <p class="t20">${sized(ours, 20)}Body text, 20 px</p>
      <p class="t24">${sized(ours, 24)}Body text, 24 px</p>
      <button>${sized(ours, 16)}Action</button>
      <a class="nav">${sized(ours, 16)}Navigate</a>
      <span class="big">${sized(ours, 48)}${theirs ? sized(theirs, 48) : ""}</span></div>`
  }).join("\n")
  const html = `<!doctype html><meta charset="utf-8"><title>Icon review</title>
<style>
  body { margin: 0; display: flex; font-family: system-ui, sans-serif; }
  section { flex: 1; padding: 16px 20px; }
  .light { background: #F5FAFA; color: #0D0F0F; } .dark { background: #0D0F0F; color: #F5FAFA; }
  .row { display: grid; grid-template-columns: 100px 160px 195px 230px 110px 125px 120px; align-items: center; gap: 14px; height: 60px; border-bottom: 1px solid #8884; white-space: nowrap; }
  .head { height: 28px; font-size: 12px; opacity: .6; }
  .row p { margin: 0; display: flex; align-items: center; gap: .35em; }
  .t16 { font-size: 16px; } .t20 { font-size: 20px; } .t24 { font-size: 24px; }
  code { font-size: 12px; opacity: .7; }
  button { display: inline-flex; align-items: center; gap: 6px; font: inherit; font-size: 14px; padding: 6px 12px; border-radius: 8px; border: 1px solid #8886; background: transparent; color: inherit; }
  .nav { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; padding: 6px 10px; border-radius: 6px; background: #27BBE522; }
  .big { display: flex; gap: 12px; } .i { flex: none; }
</style>
<section class="light">${theme()}</section><section class="dark">${theme()}</section>`
  writeFileSync(out, html)
  console.log(`${list.length} icons on ${out}`)
}

function check() {
  const problems = []
  const branded = new Set()
  const files = readdirSync(LINE)
  const all = [...new Set(files.map((f) => f.replace(/\.(svg|json)$/, "")))].sort()
  for (const name of all) {
    const fail = (msg) => problems.push(`${name}: ${msg}`)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) fail("needs a kebab-case name")
    if (!files.includes(`${name}.svg`)) { fail("has metadata but no SVG"); continue }
    if (!files.includes(`${name}.json`)) fail("has an SVG but no JSON")
    const svg = readFileSync(join(LINE, `${name}.svg`), "utf8")
    problems.push(...inspect(name, svg))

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
      for (const c of meta.categories ?? []) if (!T.categories.includes(c)) fail(`has the category ${c}, brand/icons/construction.json lists ${T.categories.join(", ")}`)
      for (const word of [name, ...(meta.aliases ?? [])]) {
        if (!BRANDS.has(slug(word))) continue
        branded.add(word)
        if (!T.genericNames.includes(word)) fail(`is called ${word}, the brand ${BRANDS.get(slug(word))} in simple-icons, and brand logos stay out of the set. A word that names a generic shape here goes under genericNames in brand/icons/construction.json`)
      }
    }

    const built = join(TIDE, `${name}.svg`)
    if (!existsSync(built) || readFileSync(built, "utf8") !== tide(svg)) fail("differs from brand/icons/tide, run node .github/tools/icons.mjs build")
  }
  for (const n of T.genericNames) if (!branded.has(n)) problems.push(`brand/icons/construction.json: lists ${n} under genericNames, which names no icon or alias that is a brand`)
  for (const n of T.angles.slopeIcons) if (!all.includes(n)) problems.push(`brand/icons/construction.json: lists ${n} under slopeIcons, which has no icon`)
  for (const f of existsSync(TIDE) ? readdirSync(TIDE) : []) if (!all.includes(f.slice(0, -4))) problems.push(`${f}: in brand/icons/tide without a source in brand/icons/line`)
  if (readFileSync(README, "utf8") !== table(names())) problems.push(`${README}: icon table differs, run node .github/tools/icons.mjs build`)
  if (!existsSync(SHEET) || readFileSync(SHEET, "utf8") !== sheet()) problems.push(`${SHEET}: differs from brand/icons/construction.json, run node .github/tools/icons.mjs build`)
  if (problems.length) { console.error(problems.join("\n")); process.exit(1) }
  console.log(`${all.length} icons follow the construction sheet`)
}

function build() {
  mkdirSync(TIDE, { recursive: true })
  for (const n of names()) writeFileSync(join(TIDE, `${n}.svg`), tide(readFileSync(join(LINE, `${n}.svg`), "utf8")))
  writeFileSync(README, table(names()))
  writeFileSync(SHEET, sheet())
  console.log("brand/icons/tide, the construction sheet and the icon table written")
}

const [command, ...rest] = process.argv.slice(2)
if (command === "check") check()
else if (command === "build") build()
else if (command === "review" && rest[0]) review(rest[0], rest[1], rest.slice(2))
else { console.error("usage: node .github/tools/icons.mjs check | build | review <file> [compare-dir] [names...]"); process.exit(2) }
