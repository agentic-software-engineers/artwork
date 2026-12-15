# Icons

## Variants

| Folder | Stroke | Use |
| --- | --- | --- |
| [`line/`](line) | `currentColor` | Interfaces, in the colour of the text around it |
| [`tide/`](tide) | Tide gradient | Accents, cards and READMEs, built from `line/` |

## Construction

<img src="construction.svg" alt="Icon construction sheet" width="100%">

| Rule | Value |
| --- | --- |
| Angles | Lines run at 0, 45 or 90 degrees. Icons under `slopeIcons` may also use 30 and 60 degrees, where the slope carries the meaning |
| Detail | The fewest parts that still read at 16 px |
| Gap | Two parts meet or keep 1.25 px between their strokes. Ink of a third part may fill that space |
| Grid | Points sit on the 0.25 px grid. Sloped lines keep their exact slope |
| Keyshapes | Each icon fits the circle, the square, the portrait or landscape rectangle, or the triangle |
| Live area | Centre lines stay inside 1.5 to 14.5 on the 16 px canvas |
| Radii | Right-angled corners round with 1.5, or 1 on parts under 6 px. Arrowheads, chevrons and ticks keep their point |
| Values | [`construction.json`](construction.json), drawn as the sheet above |

## Files

| Rule | Value |
| --- | --- |
| Brand logos | Stay out of the set |
| Drawing | `path`, `circle`, `ellipse`, `line` and `rect`, one element per line, indented by two spaces, geometry only, absolute commands `M L H V C Q A Z` |
| First line | `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">` |
| JSON | Sorted lists of tags, categories and aliases, categories from `construction.json` |
| Name | Kebab-case, saying what the icon shows, such as `arrow-left` or `folder-open`, as `line/<name>.svg` and `line/<name>.json` |

## Add or change an icon

| Step | Do |
| --- | --- |
| 1 | Draw `line/<name>.svg` and write `line/<name>.json` |
| 2 | Build the Tide variant, the sheet and the icon table: `node .github/tools/icons.mjs build` |
| 3 | Check the set against the sheet: `node .github/tools/icons.mjs check` |
| 4 | Review it in real use, light and dark: `node .github/tools/icons.mjs review review.html` |

## Icons

<!-- icons:start -->

| Icon | Name | Icon | Name | Icon | Name |
| --- | --- | --- | --- | --- | --- |
| <img src="tide/activity.svg" width="24" alt="activity"> | `activity` | <img src="tide/app-window.svg" width="24" alt="app-window"> | `app-window` | <img src="tide/arrow-down.svg" width="24" alt="arrow-down"> | `arrow-down` |
| <img src="tide/arrow-left.svg" width="24" alt="arrow-left"> | `arrow-left` | <img src="tide/arrow-right.svg" width="24" alt="arrow-right"> | `arrow-right` | <img src="tide/arrow-up.svg" width="24" alt="arrow-up"> | `arrow-up` |
| <img src="tide/arrows-left-right.svg" width="24" alt="arrows-left-right"> | `arrows-left-right` | <img src="tide/bell.svg" width="24" alt="bell"> | `bell` | <img src="tide/book.svg" width="24" alt="book"> | `book` |
| <img src="tide/bot.svg" width="24" alt="bot"> | `bot` | <img src="tide/box.svg" width="24" alt="box"> | `box` | <img src="tide/braces.svg" width="24" alt="braces"> | `braces` |
| <img src="tide/bug.svg" width="24" alt="bug"> | `bug` | <img src="tide/check.svg" width="24" alt="check"> | `check` | <img src="tide/chevron-down.svg" width="24" alt="chevron-down"> | `chevron-down` |
| <img src="tide/chevron-left.svg" width="24" alt="chevron-left"> | `chevron-left` | <img src="tide/chevron-right.svg" width="24" alt="chevron-right"> | `chevron-right` | <img src="tide/chevron-up.svg" width="24" alt="chevron-up"> | `chevron-up` |
| <img src="tide/chevrons-up-down.svg" width="24" alt="chevrons-up-down"> | `chevrons-up-down` | <img src="tide/clipboard-check.svg" width="24" alt="clipboard-check"> | `clipboard-check` | <img src="tide/clock.svg" width="24" alt="clock"> | `clock` |
| <img src="tide/cloud.svg" width="24" alt="cloud"> | `cloud` | <img src="tide/code.svg" width="24" alt="code"> | `code` | <img src="tide/columns.svg" width="24" alt="columns"> | `columns` |
| <img src="tide/command.svg" width="24" alt="command"> | `command` | <img src="tide/container.svg" width="24" alt="container"> | `container` | <img src="tide/container-engine.svg" width="24" alt="container-engine"> | `container-engine` |
| <img src="tide/container-runtime.svg" width="24" alt="container-runtime"> | `container-runtime` | <img src="tide/contrast.svg" width="24" alt="contrast"> | `contrast` | <img src="tide/copy.svg" width="24" alt="copy"> | `copy` |
| <img src="tide/cpu.svg" width="24" alt="cpu"> | `cpu` | <img src="tide/daemon.svg" width="24" alt="daemon"> | `daemon` | <img src="tide/database.svg" width="24" alt="database"> | `database` |
| <img src="tide/download.svg" width="24" alt="download"> | `download` | <img src="tide/edit.svg" width="24" alt="edit"> | `edit` | <img src="tide/error.svg" width="24" alt="error"> | `error` |
| <img src="tide/ethernet-port.svg" width="24" alt="ethernet-port"> | `ethernet-port` | <img src="tide/external-link.svg" width="24" alt="external-link"> | `external-link` | <img src="tide/eye.svg" width="24" alt="eye"> | `eye` |
| <img src="tide/eye-off.svg" width="24" alt="eye-off"> | `eye-off` | <img src="tide/file.svg" width="24" alt="file"> | `file` | <img src="tide/file-text.svg" width="24" alt="file-text"> | `file-text` |
| <img src="tide/filter.svg" width="24" alt="filter"> | `filter` | <img src="tide/fingerprint.svg" width="24" alt="fingerprint"> | `fingerprint` | <img src="tide/firewall.svg" width="24" alt="firewall"> | `firewall` |
| <img src="tide/folder.svg" width="24" alt="folder"> | `folder` | <img src="tide/folder-open.svg" width="24" alt="folder-open"> | `folder-open` | <img src="tide/gauge.svg" width="24" alt="gauge"> | `gauge` |
| <img src="tide/git-branch.svg" width="24" alt="git-branch"> | `git-branch` | <img src="tide/git-commit.svg" width="24" alt="git-commit"> | `git-commit` | <img src="tide/git-merge.svg" width="24" alt="git-merge"> | `git-merge` |
| <img src="tide/globe.svg" width="24" alt="globe"> | `globe` | <img src="tide/grid.svg" width="24" alt="grid"> | `grid` | <img src="tide/hard-drive.svg" width="24" alt="hard-drive"> | `hard-drive` |
| <img src="tide/hash.svg" width="24" alt="hash"> | `hash` | <img src="tide/help.svg" width="24" alt="help"> | `help` | <img src="tide/home.svg" width="24" alt="home"> | `home` |
| <img src="tide/info.svg" width="24" alt="info"> | `info` | <img src="tide/key.svg" width="24" alt="key"> | `key` | <img src="tide/laptop.svg" width="24" alt="laptop"> | `laptop` |
| <img src="tide/layers.svg" width="24" alt="layers"> | `layers` | <img src="tide/link.svg" width="24" alt="link"> | `link` | <img src="tide/list.svg" width="24" alt="list"> | `list` |
| <img src="tide/lock.svg" width="24" alt="lock"> | `lock` | <img src="tide/lock-open.svg" width="24" alt="lock-open"> | `lock-open` | <img src="tide/log.svg" width="24" alt="log"> | `log` |
| <img src="tide/mail.svg" width="24" alt="mail"> | `mail` | <img src="tide/memory.svg" width="24" alt="memory"> | `memory` | <img src="tide/menu.svg" width="24" alt="menu"> | `menu` |
| <img src="tide/minus.svg" width="24" alt="minus"> | `minus` | <img src="tide/module.svg" width="24" alt="module"> | `module` | <img src="tide/monitor.svg" width="24" alt="monitor"> | `monitor` |
| <img src="tide/moon.svg" width="24" alt="moon"> | `moon` | <img src="tide/network.svg" width="24" alt="network"> | `network` | <img src="tide/network-interface.svg" width="24" alt="network-interface"> | `network-interface` |
| <img src="tide/package.svg" width="24" alt="package"> | `package` | <img src="tide/panel-left.svg" width="24" alt="panel-left"> | `panel-left` | <img src="tide/play.svg" width="24" alt="play"> | `play` |
| <img src="tide/plug.svg" width="24" alt="plug"> | `plug` | <img src="tide/plus.svg" width="24" alt="plus"> | `plus` | <img src="tide/process.svg" width="24" alt="process"> | `process` |
| <img src="tide/pull-request.svg" width="24" alt="pull-request"> | `pull-request` | <img src="tide/refresh.svg" width="24" alt="refresh"> | `refresh` | <img src="tide/router.svg" width="24" alt="router"> | `router` |
| <img src="tide/search.svg" width="24" alt="search"> | `search` | <img src="tide/server.svg" width="24" alt="server"> | `server` | <img src="tide/settings.svg" width="24" alt="settings"> | `settings` |
| <img src="tide/shield.svg" width="24" alt="shield"> | `shield` | <img src="tide/shield-check.svg" width="24" alt="shield-check"> | `shield-check` | <img src="tide/signpost.svg" width="24" alt="signpost"> | `signpost` |
| <img src="tide/sun.svg" width="24" alt="sun"> | `sun` | <img src="tide/system.svg" width="24" alt="system"> | `system` | <img src="tide/tag.svg" width="24" alt="tag"> | `tag` |
| <img src="tide/terminal.svg" width="24" alt="terminal"> | `terminal` | <img src="tide/trash.svg" width="24" alt="trash"> | `trash` | <img src="tide/upload.svg" width="24" alt="upload"> | `upload` |
| <img src="tide/user.svg" width="24" alt="user"> | `user` | <img src="tide/variable.svg" width="24" alt="variable"> | `variable` | <img src="tide/vm-nested.svg" width="24" alt="vm-nested"> | `vm-nested` |
| <img src="tide/warning.svg" width="24" alt="warning"> | `warning` | <img src="tide/wifi.svg" width="24" alt="wifi"> | `wifi` | <img src="tide/workflow.svg" width="24" alt="workflow"> | `workflow` |
| <img src="tide/x.svg" width="24" alt="x"> | `x` |  |  |  |  |

<!-- icons:end -->
