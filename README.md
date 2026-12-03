# Kuwentong Pulo · Philippine Myths & Legends

A storybook website where kids explore Philippine myths and legends. Pick an island on the map, walk down its story path with Sulo the lantern, then read or listen to a story and try a short quiz. Everything works in English and Filipino. [Open the live site](https://kuwentongpulo.pages.dev/)

## Try it on your computer

You need Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Then open http://localhost:4321.

## Where to read next

| I want to… | Read |
|---|---|
| Know what the site does and who it's for | [Product](docs/PRODUCT.md) |
| Change how it looks, moves or sounds | [Design](docs/DESIGN.md) |
| Run tests, build, or make narration | [Development](docs/DEVELOPMENT.md) |
| Add or fix a story, or publish the site | [Operations](docs/OPERATIONS.md) |
| Keep secrets and private data safe | [Security](docs/SECURITY.md) |
| See past and planned work | [Plans](plans/) |

AI agents follow [AGENTS.md](AGENTS.md).

## Folders

| Folder | What's inside |
|---|---|
| `content/stories/` | One JSON file per story, in both languages |
| `content/media/` | Story pictures (`.webp`) and narration (`.mp3`) |
| `content/timings/` | When each word is spoken, for read-along |
| `src/` | The website: pages, components, styles and scripts |
| `public/art/` | Backgrounds and scenery |
| `scripts/` | Helpers for building, checking and making narration |
| `tests/` | Story-file tests and browser tests |
