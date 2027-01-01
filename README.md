# 7Source

Institutional site of 7Source, built with Next.js, Tailwind CSS and shadcn/ui.

## Development

```bash
nvm use        # Node.js version from .nvmrc
npm install
npm run dev    # http://localhost:3000 — add `-- --port <port>` if it is taken
```

## Checks

```bash
npm run check           # lint, Markdown, types, formatting and unit tests
npm run test:e2e:prod   # Playwright against a production build
```

The first e2e run needs Chrome: `npx playwright install chrome`.

## Documentation

See the [team conventions](CONTRIBUTING.md) for branches and commits.

- [`AGENTS.md`](AGENTS.md): conventions, structure and workflow, for people and coding agents
- [`CODING_STANDARDS.md`](CODING_STANDARDS.md): what reviews check
- [`docs/product/README.md`](docs/product/README.md): what the site is and its visual identity

## License

Proprietary, all rights reserved: see the [license](LICENSE). The code is public to read, but it is not open source and
external contributions are not accepted. Third-party materials keep their own licenses.
