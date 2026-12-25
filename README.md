# Galur Hirup

An interactive portfolio for Galur Hirup, a 37.95 ha housing site plan with 505 houses. A river and its green corridors form the spine of the neighborhood.

**Live site:** https://hallucnatee.github.io/galur-hirup-siteplan/

![Town center of Galur Hirup](img/r_pusat.webp)

## What's inside

- A live 3D model of the whole site. Click any house to see its lot data.
- Six furnished house models and 24 facility models, each with a 3D view, floor plan, and room renders.
- 3D site plans, seen from above, of the town center, three subcenters, and ten neighborhoods. Click a building to open its model.
- Road, drainage, clean water, and wastewater network maps.
- A render gallery, with day and night modes.

## Run it locally

The site is plain HTML, CSS, and JavaScript, with no build step. It needs a local server, because browsers block modules and model files opened straight from disk.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Folders

| Path | Contents |
| --- | --- |
| `index.html`, `css/`, `js/` | The page. All text is in `js/isi.js`. |
| `model/` | 3D models (glTF) |
| `data/` | Lots, facilities, house types, and the river line |
| `denah/` | Floor plans (SVG) |
| `img/` | Renders, maps, logo, and photo |

File and variable names in the code are mostly Indonesian.

## About the project

Made by [Faisal Riza Ramadhan](https://www.linkedin.com/in/faisalrrmdhnn), Urban and Regional Planning, Institut Teknologi Bandung, for the PL4113 Site Planning Studio, Semester I, 2026/2027. Site selection, site analysis, and the concept were group work. The masterplan, infrastructure network analysis, 3D model, and renders are individual work.

Tools: Blender, SketchUp, and Claude.

This is a studio project. Building setbacks and the river setback are studio decisions, not the result of a check against local regulations.

## License

- **Code** (`index.html`, `css/`, `js/`): [MIT](LICENSE).
- **Design, 3D models, floor plans, maps, site data, and images** (`model/`, `denah/`, `data/`, `img/`): [CC BY 4.0](LICENSE-CC-BY-4.0.txt). You may share and adapt them, including commercially, as long as you credit "Galur Hirup by Faisal Riza Ramadhan" with a link to this repository and note any changes.
- **Not covered by either license:** the profile photo (`img/profil.webp`) and personal details, such as the name and bio on the About page.

The third-party material below keeps its own licenses.

## Third-party material

- [three.js](https://threejs.org), MIT License (`js/three/LICENSE.txt`)
- Figtree and Philosopher fonts, SIL Open Font License (`font/alur-OFL.txt`)
- meshoptimizer decoder, MIT License
- Buildings around the site (`model/konteks.gltf.json`): © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL
