# Agentic Software Engineers

## Mark

<table>
    <tr>
        <th></th>
        <th>PNG</th>
        <th>SVG</th>
    </tr>
    <tr>
        <th>color</th>
        <td><a href="logo/mark/color.png"><img src="logo/mark/color.png" width="90"></a></td>
        <td><a href="logo/mark/color.svg"><img src="logo/mark/color.svg" width="90"></a></td>
    </tr>
    <tr>
        <th>white</th>
        <td><a href="logo/mark/white.png"><img src="logo/mark/white.png" width="90"></a></td>
        <td><a href="logo/mark/white.svg"><img src="logo/mark/white.svg" width="90"></a></td>
    </tr>
    <tr>
        <th>black</th>
        <td><a href="logo/mark/black.png"><img src="logo/mark/black.png" width="90"></a></td>
        <td><a href="logo/mark/black.svg"><img src="logo/mark/black.svg" width="90"></a></td>
    </tr>
</table>

## Lockup

<table>
    <tr>
        <th></th>
        <th>SVG</th>
    </tr>
    <tr>
        <th>light</th>
        <td><a href="logo/lockup/light.svg"><img src="logo/lockup/light.svg" width="240"></a></td>
    </tr>
    <tr>
        <th>dark</th>
        <td><a href="logo/lockup/dark.svg"><img src="logo/lockup/dark.svg" width="240"></a></td>
    </tr>
</table>

## Badge

<table>
    <tr>
        <th></th>
        <th>PNG</th>
        <th>SVG</th>
    </tr>
    <tr>
        <th>light</th>
        <td><a href="badge/light.png"><img src="badge/light.png" width="300"></a></td>
        <td><a href="badge/light.svg"><img src="badge/light.svg" width="300"></a></td>
    </tr>
    <tr>
        <th>dark</th>
        <td><a href="badge/dark.png"><img src="badge/dark.png" width="300"></a></td>
        <td><a href="badge/dark.svg"><img src="badge/dark.svg" width="300"></a></td>
    </tr>
</table>

## Files

| File | Size | Use |
| --- | --- | --- |
| [`icons/favicon.ico`](icons/favicon.ico) | 16 + 32 px | Browser tab |
| [`icons/icon-192.png`](icons/icon-192.png), [`icon-512.png`](icons/icon-512.png) | 192, 512 px | Web app manifest |
| [`icons/apple-icon.png`](icons/apple-icon.png) | 180 px | iOS home screen, on Harbor Night |
| [`icons/avatar.png`](icons/avatar.png) | 1024 px | GitHub org picture and app logos, transparent |
| [`icons/og-image.png`](icons/og-image.png) | 1200 × 630 px | Link previews |

## Tools

| Command | Does |
| --- | --- |
| `node .github/tools/logo.mjs build` | Draws the lockup from the badge |
| `node .github/tools/social.mjs build` | Draws every product's social preview from its mark, the lockup and the style tokens |
