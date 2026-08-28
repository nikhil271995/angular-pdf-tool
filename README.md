# Angular PDF Tools

A responsive, iLovePDF-style PDF tools application built with **Angular 21** (standalone components) and **ngx-extended-pdf-viewer**.

## Features

- Landing page with categorized, searchable PDF tool cards
- Extensible tool registry for adding new PDF operations
- Upload workflow with drag-and-drop support
- In-browser PDF preview powered by `ngx-extended-pdf-viewer`
- Responsive layout with a shared shell (header, footer, routing)

## Getting started

```bash
npm install
npm start
```

Open [http://localhost:4200/](http://localhost:4200/) in your browser.

## Project structure

```
src/app/
  core/           # Layout, models, and shared services
  features/       # Route-level pages (home, tool workspace)
  shared/         # Reusable UI components and tool registry
```

## Adding a new PDF tool

1. Add a tool definition to `src/app/shared/data/pdf-tools.registry.ts`
2. Set `available: true` when the tool is ready
3. Implement processing logic inside `ToolWorkspaceComponent` or a dedicated feature module

## Build

```bash
npm run build
```

## Tech stack

- Angular 21 (standalone, zoneless-ready)
- Tailwind CSS 4
- ngx-extended-pdf-viewer 29
