# Brand

## ASE

### Mark

<table>
    <tr>
        <th></th>
        <th>PNG</th>
        <th>SVG</th>
    </tr>
    <tr>
        <th>color</th>
        <td><a href="ase/logo/mark/color.png"><img src="ase/logo/mark/color.png" width="90"></a></td>
        <td><a href="ase/logo/mark/color.svg"><img src="ase/logo/mark/color.svg" width="90"></a></td>
    </tr>
    <tr>
        <th>white</th>
        <td><a href="ase/logo/mark/white.png"><img src="ase/logo/mark/white.png" width="90"></a></td>
        <td><a href="ase/logo/mark/white.svg"><img src="ase/logo/mark/white.svg" width="90"></a></td>
    </tr>
    <tr>
        <th>black</th>
        <td><a href="ase/logo/mark/black.png"><img src="ase/logo/mark/black.png" width="90"></a></td>
        <td><a href="ase/logo/mark/black.svg"><img src="ase/logo/mark/black.svg" width="90"></a></td>
    </tr>
</table>

### Lockup

<table>
    <tr>
        <th></th>
        <th>SVG</th>
    </tr>
    <tr>
        <th>light</th>
        <td><a href="ase/logo/lockup/light.svg"><img src="ase/logo/lockup/light.svg" width="240"></a></td>
    </tr>
    <tr>
        <th>dark</th>
        <td><a href="ase/logo/lockup/dark.svg"><img src="ase/logo/lockup/dark.svg" width="240"></a></td>
    </tr>
</table>

### Lettering

The "ASE" lettering in three rows of braille, for terminal headers, built from its dot grid.

| File | Size | Use |
| --- | --- | --- |
| [`logo/lettering/grid.txt`](ase/logo/lettering/grid.txt) | 40 × 12 dots | Source, `#` a dot and `.` a gap |
| [`logo/lettering/braille.txt`](ase/logo/lettering/braille.txt) | 20 × 3 cells | Terminal headers |

### Badge

<table>
    <tr>
        <th></th>
        <th>PNG</th>
        <th>SVG</th>
    </tr>
    <tr>
        <th>light</th>
        <td><a href="ase/badge/light.png"><img src="ase/badge/light.png" width="300"></a></td>
        <td><a href="ase/badge/light.svg"><img src="ase/badge/light.svg" width="300"></a></td>
    </tr>
    <tr>
        <th>dark</th>
        <td><a href="ase/badge/dark.png"><img src="ase/badge/dark.png" width="300"></a></td>
        <td><a href="ase/badge/dark.svg"><img src="ase/badge/dark.svg" width="300"></a></td>
    </tr>
</table>

### Files

| File | Size | Use |
| --- | --- | --- |
| [`icons/favicon.ico`](ase/icons/favicon.ico) | 16 + 32 px | Browser tab |
| [`icons/icon-192.png`](ase/icons/icon-192.png), [`icon-512.png`](ase/icons/icon-512.png) | 192, 512 px | Web app manifest |
| [`icons/apple-icon.png`](ase/icons/apple-icon.png) | 180 px | iOS home screen, on Harbor Night |
| [`icons/avatar.png`](ase/icons/avatar.png) | 1024 px | GitHub org picture and app logos, transparent |
| [`icons/og-image.png`](ase/icons/og-image.png) | 1200 × 630 px | Link previews |

### Tools

| Command | Does |
| --- | --- |
| `node .github/tools/logo.mjs build` | Draws the lockup from the badge and the braille lettering from its grid |
| `node .github/tools/social.mjs build` | Draws every project's social preview from its mark, the lockup and the style tokens |

## Colours

### Palette

| Name | Hex | Use |
| --- | --- | --- |
| Current Cyan | `#27BBE5` | Accent, middle of the tide gradient |
| Deep Ocean | `#3B6FE0` | End of the tide gradient |
| Foam | `#F5FAFA` | Text on Harbor Night, light background |
| Harbor Night | `#0D0F0F` | Background |
| Ocean Blue | `#3798DC` | End of the cargo gradient |
| Signal Teal | `#4BDFCB` | Accent, start of the tide gradient |

### Files

| File | Use |
| --- | --- |
| [`tokens.css`](colors/tokens.css) | Every colour as a CSS custom property |
| [`tokens.json`](colors/tokens.json) | Every colour for code |

## Fonts

### Families

| Font | Files | Source | License |
| --- | --- | --- | --- |
| Geist | [`Geist-Variable.ttf`](fonts/geist-1.10.0/Geist-Variable.ttf), [`Geist-Regular.ttf`](fonts/geist-1.10.0/Geist-Regular.ttf), [`Geist-SemiBold.ttf`](fonts/geist-1.10.0/Geist-SemiBold.ttf) | [vercel/geist-font](https://github.com/vercel/geist-font) 1.10.0 | [SIL Open Font License](fonts/geist-1.10.0/OFL.txt) |
| Geist Mono | [`GeistMono-Variable.ttf`](fonts/geist-1.10.0/GeistMono-Variable.ttf) | [vercel/geist-font](https://github.com/vercel/geist-font) 1.10.0 | [SIL Open Font License](fonts/geist-1.10.0/OFL.txt) |

### Mono fallbacks

These faces draw the terminal glyphs beyond Geist Mono, each cut to the range [`tokens.json`](style/tokens.json) names for it.

| Font | Draws | Files | Source | License |
| --- | --- | --- | --- | --- |
| Cascadia Mono | Braille, the spinner's dots | [`CascadiaMono-Regular.ttf`](fonts/cascadia-2407.24/CascadiaMono-Regular.ttf), [`CascadiaMono-Bold.ttf`](fonts/cascadia-2407.24/CascadiaMono-Bold.ttf) | [microsoft/cascadia-code](https://github.com/microsoft/cascadia-code) 2407.24 | [SIL Open Font License](fonts/cascadia-2407.24/OFL.txt) |
| DejaVu Sans Mono | ⌕ ▸ ✓ ✗ ❯ | [`DejaVuSansMono.ttf`](fonts/dejavu-2.37/DejaVuSansMono.ttf), [`DejaVuSansMono-Bold.ttf`](fonts/dejavu-2.37/DejaVuSansMono-Bold.ttf) | [dejavu-fonts/dejavu-fonts](https://github.com/dejavu-fonts/dejavu-fonts) 2.37 | [DejaVu Fonts License](fonts/dejavu-2.37/LICENSE) |

## Icons

| Folder | Holds |
| --- | --- |
| [`icons/`](icons) | The 103 icons, the construction sheet and the rules for drawing new ones |

## Style

### Files

| File | Holds |
| --- | --- |
| [`tokens.json`](style/tokens.json) | Fonts and their mono fallbacks, type scale, grid, strokes, radii, light and dark colour roles, element kinds with their icons, tags, lines, ANSI colours, window frame |

### Tools

| Command | Does |
| --- | --- |
| `node .github/tools/style.mjs` | Checks each style value against its source, each reference and each text contrast |
