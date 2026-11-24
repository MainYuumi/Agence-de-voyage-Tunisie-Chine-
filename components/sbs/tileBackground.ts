/** The Nabeul tile of TilePatternDef as a CSS background (data URI), for frames and borders. */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
<rect width="40" height="40" fill="#FBFCFD"/>
<circle cx="0" cy="0" r="9" fill="#0F5BA7"/><circle cx="40" cy="0" r="9" fill="#0F5BA7"/>
<circle cx="0" cy="40" r="9" fill="#0F5BA7"/><circle cx="40" cy="40" r="9" fill="#0F5BA7"/>
<rect x="11" y="11" width="18" height="18" fill="#0B3D6E"/>
<rect x="11" y="11" width="18" height="18" fill="#0B3D6E" transform="rotate(45 20 20)"/>
<circle cx="20" cy="20" r="5" fill="#F2B33D"/><circle cx="20" cy="20" r="1.8" fill="#0B3D6E"/>
</svg>`;

export const TILE_BACKGROUND = `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\n/g, ""))}")`;
