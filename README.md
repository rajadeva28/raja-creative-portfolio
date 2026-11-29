# RAJA S. — Creative Designer & Developer

This repaired package uses one matching HTML/CSS/JavaScript version. It fixes the broken layout/style mismatch shown in the user's screenshot.

## Run
1. Extract the ZIP.
2. Open the `raja-creative-portfolio-complete` folder.
3. Open `index.html` in a browser, or use Live Server.
4. Internet is needed for Google Fonts and the remote Simple Icons logos in the software orbit.

## Sections
- Cinematic-inspired hero and portrait
- About
- Selected design work (9 projects extracted from the supplied work PDF)
- Capabilities
- Animated software orbit with 22 tools
- Experience, education and Rithan & Friends
- Contact section with resume email and phone

## Software orbit
Photoshop, Illustrator, CorelDRAW, Canva, Premiere Pro, DaVinci Resolve, CapCut, OBS Studio, VSDC, Shotcut, Figma, Android Studio, VS Code, Cursor, HTML5, CSS3, JavaScript, Supabase, GitHub, Vercel, Cloudflare and MS Office.

## Contact
The `config.js` file contains the phone and email details previously extracted from the resume. Social links remain blank until supplied.

## Note
The software constellation is an original floating orbital layout using a black-and-gold palette. Logos for tools with available Simple Icons marks load from the Simple Icons CDN; tools without a reliable brand mark use typographic monograms.


### Software logos (offline-safe)
All 22 software badges now use local SVG files in `assets/tool-01.svg` through `assets/tool-22.svg`. The orbit section no longer requests brand logos from an external CDN, so broken-image icons should not appear when offline or when a third-party icon host blocks requests.


## Design Works interaction upgrade
The selected-work gallery now has scroll-triggered depth reveals, staggered card entrances, pointer-reactive 3D tilt, elevated image layers, gold edge lighting, hover project affordances and a section scroll progress indicator. Touch devices and reduced-motion settings use a calmer non-tilt presentation.


## Design Works cinematic entrance V7
The nine project cards now enter from different directions around the viewport with a fast crowd-in / settle motion, rather than a blur fade. Desktop uses a balanced 3×3 grid; tablet uses two columns with the ninth card centered; mobile uses a single column. Pointer-driven 3D tilt remains active on desktop.


## Cinematic RAJA opening
A full-screen signature intro now reveals the letters R-A-J-A in sequence with dimensional motion, a gold light sweep, orbit rings and a final upward curtain transition into the portfolio. The header wordmark then draws itself in. Includes a skip control and respects reduced-motion preferences.


## Full-body portrait fit correction
The hero portrait frame now follows the source photo's 864:1184 aspect ratio and the image uses `object-fit: contain`, preserving the full photo without cutting off the lower body or shoes. Desktop, tablet and mobile frame heights are tuned separately.
