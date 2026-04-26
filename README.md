# MOJO — AI Agents & Cyber Security Store

A premium, luxury-styled React storefront for MOJO.

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000)

## Stack

| Tool | Version |
|------|---------|
| React | 18 |
| Vite | 5 |
| Tailwind CSS | 3 |
| Framer Motion | 11 |
| Lucide React | 0.400 |

## Project Structure

```
mojo/
├── index.html           # HTML entry point
├── package.json         # Dependencies & scripts
├── vite.config.js       # Vite config (port 3000, auto-open)
├── tailwind.config.js   # Tailwind content paths
├── postcss.config.js    # PostCSS (Tailwind + autoprefixer)
└── src/
    ├── main.jsx         # React DOM root
    ├── index.css        # Tailwind directives + global styles
    └── App.jsx          # Full single-file app (all components)
```

## Features

- 🍷 Luxury wine/burgundy design system
- 🤖 MOJO Agent product card
- 📖 Red Team Handbook product card
- ✨ "Build Your Agent" custom request form (modal)
- 🕐 Coming Soon placeholder slot
- 📬 Contact Us modal (navbar)
- 📧 Email newsletter signup with validation
- 🌀 3D tilt cards (mouse-tracking rotateX/Y)
- 🔮 Animated CyberOrb hero element (SVG rings + hex shield)
- 📱 Fully responsive (mobile, tablet, desktop)
- 🔐 Input sanitization + security comments

## Scripts

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build → dist/
npm run preview  # Preview production build
```
