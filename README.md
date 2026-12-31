# New Year 2027 Greeting Card for Elena

An interactive *Silvester* greeting card crafted for Elena in Germany.

- Pure HTML5, modern CSS, and vanilla JavaScript (no build step or dependencies).
- Interactive wax-sealed envelope, drifting snow, click-anywhere *Silvester* fireworks, floating wish lantern, and 4 traditional German lucky charms (*Glücksbringer*: *Kleeblatt*, *Hufeisen*, *Glücksschwein*, *Fliegenpilz*).
- Live countdown to `01.01.2027 00:00` (`Europe/Berlin`), using the `Temporal` API when available with a reliable UTC/CET fallback.
- Respects `prefers-reduced-motion`, includes a visible motion Pause/Play control (WCAG 2.2.2), and optional Web Audio music-box chimes (off by default).

## CodePen

To copy this card into CodePen:
- **HTML panel:** copy the contents inside `<body>...</body>` from `index.html`.
- **CSS panel:** copy `style.css` (add Google Fonts `Cormorant Garamond` and `Manrope` in Pen Settings → HTML `<head>`).
- **JS panel:** copy `script.js`.
