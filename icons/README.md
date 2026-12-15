# Icons

The ASE icon set, drawn as lines on a 16 px grid. Each icon is one SVG to edit by hand and one JSON file to find it by.

## Variants

| Folder | Stroke | Use |
| --- | --- | --- |
| [`line/`](line) | `currentColor` | Interfaces. The icon takes the colour of the text around it. |
| [`tide/`](tide) | Tide gradient | Accents, cards and READMEs. Built from `line/`. |

## Rules

Every icon in `line/` follows these rules, and the check in CI holds each one to them.

- The file opens with this exact line, so size, colour and stroke live in one place:

  ```svg
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
  ```

- The drawing uses `path`, `circle`, `ellipse`, `line` and `rect`, one element per line, indented by two spaces.
- Elements carry geometry only. Colour, stroke and fills come from the `<svg>` line.
- Paths use the absolute commands `M L H V C Q A Z`.
- Every point stays inside the safe zone from 1.5 to 14.5, so the 1.5 px stroke ends on the 16 px edge.
- Points sit on the half-pixel grid where the shape allows it, so lines stay sharp at 16 px. Review keeps this rule, and the check covers the others.
- Names are kebab-case and say what the icon shows, such as `arrow-left` or `folder-open`.
- Each `<name>.svg` has a `<name>.json` beside it:

  ```json
  {"tags": ["find", "magnifier"], "categories": ["actions"], "aliases": []}
  ```

  Tags and aliases are sorted lists. Categories come from this list: account, actions, arrows, communication, development, files, layout, media, navigation, security, shapes, status, time, weather.
- Brand logos stay out of the set.

## Add or change an icon

1. Draw or edit `line/<name>.svg` and write `line/<name>.json`.
2. Build the Tide variant and the gallery below: `node .github/tools/icons.mjs build`
3. Check the set: `node .github/tools/icons.mjs check`

## Gallery

<!-- gallery:start -->
<img src="tide/arrow-down.svg" width="32" height="32" alt="arrow-down" title="arrow-down">
<img src="tide/arrow-left.svg" width="32" height="32" alt="arrow-left" title="arrow-left">
<img src="tide/arrow-right.svg" width="32" height="32" alt="arrow-right" title="arrow-right">
<img src="tide/arrow-up.svg" width="32" height="32" alt="arrow-up" title="arrow-up">
<img src="tide/book.svg" width="32" height="32" alt="book" title="book">
<img src="tide/box.svg" width="32" height="32" alt="box" title="box">
<img src="tide/check.svg" width="32" height="32" alt="check" title="check">
<img src="tide/chevron-down.svg" width="32" height="32" alt="chevron-down" title="chevron-down">
<img src="tide/chevron-left.svg" width="32" height="32" alt="chevron-left" title="chevron-left">
<img src="tide/chevron-right.svg" width="32" height="32" alt="chevron-right" title="chevron-right">
<img src="tide/chevron-up.svg" width="32" height="32" alt="chevron-up" title="chevron-up">
<img src="tide/chevrons-up-down.svg" width="32" height="32" alt="chevrons-up-down" title="chevrons-up-down">
<img src="tide/clipboard-check.svg" width="32" height="32" alt="clipboard-check" title="clipboard-check">
<img src="tide/clock.svg" width="32" height="32" alt="clock" title="clock">
<img src="tide/cloud.svg" width="32" height="32" alt="cloud" title="cloud">
<img src="tide/code.svg" width="32" height="32" alt="code" title="code">
<img src="tide/columns.svg" width="32" height="32" alt="columns" title="columns">
<img src="tide/container.svg" width="32" height="32" alt="container" title="container">
<img src="tide/contrast.svg" width="32" height="32" alt="contrast" title="contrast">
<img src="tide/copy.svg" width="32" height="32" alt="copy" title="copy">
<img src="tide/cpu.svg" width="32" height="32" alt="cpu" title="cpu">
<img src="tide/database.svg" width="32" height="32" alt="database" title="database">
<img src="tide/download.svg" width="32" height="32" alt="download" title="download">
<img src="tide/edit.svg" width="32" height="32" alt="edit" title="edit">
<img src="tide/error.svg" width="32" height="32" alt="error" title="error">
<img src="tide/external-link.svg" width="32" height="32" alt="external-link" title="external-link">
<img src="tide/eye.svg" width="32" height="32" alt="eye" title="eye">
<img src="tide/eye-off.svg" width="32" height="32" alt="eye-off" title="eye-off">
<img src="tide/file.svg" width="32" height="32" alt="file" title="file">
<img src="tide/filter.svg" width="32" height="32" alt="filter" title="filter">
<img src="tide/fingerprint.svg" width="32" height="32" alt="fingerprint" title="fingerprint">
<img src="tide/firewall.svg" width="32" height="32" alt="firewall" title="firewall">
<img src="tide/folder.svg" width="32" height="32" alt="folder" title="folder">
<img src="tide/folder-open.svg" width="32" height="32" alt="folder-open" title="folder-open">
<img src="tide/globe.svg" width="32" height="32" alt="globe" title="globe">
<img src="tide/grid.svg" width="32" height="32" alt="grid" title="grid">
<img src="tide/hard-drive.svg" width="32" height="32" alt="hard-drive" title="hard-drive">
<img src="tide/help.svg" width="32" height="32" alt="help" title="help">
<img src="tide/home.svg" width="32" height="32" alt="home" title="home">
<img src="tide/info.svg" width="32" height="32" alt="info" title="info">
<img src="tide/key.svg" width="32" height="32" alt="key" title="key">
<img src="tide/laptop.svg" width="32" height="32" alt="laptop" title="laptop">
<img src="tide/layers.svg" width="32" height="32" alt="layers" title="layers">
<img src="tide/link.svg" width="32" height="32" alt="link" title="link">
<img src="tide/list.svg" width="32" height="32" alt="list" title="list">
<img src="tide/lock.svg" width="32" height="32" alt="lock" title="lock">
<img src="tide/lock-open.svg" width="32" height="32" alt="lock-open" title="lock-open">
<img src="tide/mail.svg" width="32" height="32" alt="mail" title="mail">
<img src="tide/memory.svg" width="32" height="32" alt="memory" title="memory">
<img src="tide/menu.svg" width="32" height="32" alt="menu" title="menu">
<img src="tide/minus.svg" width="32" height="32" alt="minus" title="minus">
<img src="tide/monitor.svg" width="32" height="32" alt="monitor" title="monitor">
<img src="tide/moon.svg" width="32" height="32" alt="moon" title="moon">
<img src="tide/network.svg" width="32" height="32" alt="network" title="network">
<img src="tide/package.svg" width="32" height="32" alt="package" title="package">
<img src="tide/panel-left.svg" width="32" height="32" alt="panel-left" title="panel-left">
<img src="tide/play.svg" width="32" height="32" alt="play" title="play">
<img src="tide/plug.svg" width="32" height="32" alt="plug" title="plug">
<img src="tide/plus.svg" width="32" height="32" alt="plus" title="plus">
<img src="tide/refresh.svg" width="32" height="32" alt="refresh" title="refresh">
<img src="tide/router.svg" width="32" height="32" alt="router" title="router">
<img src="tide/search.svg" width="32" height="32" alt="search" title="search">
<img src="tide/server.svg" width="32" height="32" alt="server" title="server">
<img src="tide/settings.svg" width="32" height="32" alt="settings" title="settings">
<img src="tide/shield.svg" width="32" height="32" alt="shield" title="shield">
<img src="tide/shield-check.svg" width="32" height="32" alt="shield-check" title="shield-check">
<img src="tide/sun.svg" width="32" height="32" alt="sun" title="sun">
<img src="tide/tag.svg" width="32" height="32" alt="tag" title="tag">
<img src="tide/terminal.svg" width="32" height="32" alt="terminal" title="terminal">
<img src="tide/trash.svg" width="32" height="32" alt="trash" title="trash">
<img src="tide/upload.svg" width="32" height="32" alt="upload" title="upload">
<img src="tide/user.svg" width="32" height="32" alt="user" title="user">
<img src="tide/warning.svg" width="32" height="32" alt="warning" title="warning">
<img src="tide/wifi.svg" width="32" height="32" alt="wifi" title="wifi">
<img src="tide/x.svg" width="32" height="32" alt="x" title="x">
<!-- gallery:end -->
