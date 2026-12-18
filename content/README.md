# Component entries

One folder per documented component: `content/components/<slug>/`.

```
content/components/btn/
  meta.json       what the component is, its props, states and rules
  specimen.html   static markup of each variant, rendered with the real app CSS
```

## The one rule

**Everything comes from the vendored KiroCrew source** in `vendor/kirocrew/website/`.
Nothing is drawn or described from memory, from a screenshot or by guessing.

- Every CSS class in `specimen.html` must appear, as a whole whitespace-delimited token, in one of
  the component's source files (`meta.json` → `sources`) or in the vendored CSS
  (`vendor/kirocrew/website/src/index.css`, `src/styles/*.css`, `src/tailwind-theme.css`).
  `npm run verify` enforces this and fails on any class it cannot find.
- Props, defaults, variants and rules are read from the component's TypeScript signature, JSDoc and
  code comments. If something is not in the code, leave it out.
- Sample text is generic ("Save", "Settings", "Example"). Never copy text from another project.
- Specimen markup reproduces the DOM the component renders for the given props. Resolve the
  `twMerge(...)` and the conditional class strings by hand to the exact string React would emit.
- Icons: inline SVG from `node_modules/lucide-static/icons/<name>.svg` (the app uses lucide).

## meta.json

```json
{
  "name": "Btn",
  "slug": "btn",
  "category": "Buttons",
  "import": "kirocrew-ui",
  "sources": ["src/components/ui.tsx"],
  "symbol": "Btn",
  "story": "src/stories/Btn.stories.tsx",
  "summary": "One or two sentences, taken from the JSDoc and code.",
  "props": [
    { "name": "primary", "type": "boolean", "default": "false", "description": "Accent fill." }
  ],
  "variants": [
    { "name": "default", "description": "Outlined, transparent fill." }
  ],
  "states": ["default", "hover", "focus-visible", "active", "disabled", "busy"],
  "rules": ["A rule the code or a code comment states, with the file it comes from in brackets."],
  "accessibility": ["Only what the code does: roles, aria attributes, keyboard handling."],
  "related": ["send-btn", "icon-button"]
}
```

`category` is one of: `Buttons`, `Forms`, `Feedback`, `Cards and headers`, `Overlays`,
`Navigation and data`, `Settings`, `Shell`.
`import` is `kirocrew-ui` when `src/kirocrew-ui/index.ts` re-exports it, otherwise the file path
without extension. `props[].description` may be an empty string when the code says nothing.
`states` lists only states the classes in the source define (`hover:`, `focus-visible:`,
`disabled:`, `aria-disabled:`, `active:` ...); the site also extracts them automatically.

## specimen.html

A sequence of `<figure>` blocks, one per variant or state worth showing. The site wraps each in a
labelled frame on the page background and lays them out; the markup inside is the component's own.

```html
<figure data-label="Default">
  <button type="button" class="busy-cue inline-flex ...">Save</button>
</figure>
<figure data-label="Primary" data-note="Optional one-line note taken from the code.">
  ...
</figure>
```

A static page cannot hover or focus. Show state variants by rendering the markup with the
attribute or class the state really sets (`disabled`, `aria-disabled="true"`, `data-busy`,
`aria-checked="true"`). Do not invent a class to fake a hover.
