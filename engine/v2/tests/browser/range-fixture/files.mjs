// A small experience with a shell whose form holds a two-handle range slider (A6.1): a price from priceMin to
// priceMax, 0 to 2000 in steps of 50, applied live. Used by tests/range-slider.test.mjs and
// tests/browser/range-slider-browser.mjs.
const shellSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>Shop</title>
<rect width="400" height="300" fill="#eee" data-hsvg-layer="backdrop"/>
<rect id="stage-box" x="0" y="0" width="400" height="180" fill="none" data-hsvg-slot="stage" data-hsvg-kind="part"/>
<rect id="filter-box" x="0" y="184" width="400" height="116" fill="#fff" data-hsvg-slot="filter" data-hsvg-kind="part"/>
</svg>`;
const sceneSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>Shop</title>
<rect width="200" height="100" fill="#cde" data-hsvg-layer="backdrop"/>
</svg>`;
export const files = () => ({
  'experience.json': {
    format: 'hsvg/2.0', kind: 'experience', id: 'range-run', needs: ['widgets'], shell: 'shell/frame.json',
    inputs: {
      priceMin: { kind: 'knob', type: 'number', minimum: 0, maximum: 2000, step: 50, initial: 500 },
      priceMax: { kind: 'knob', type: 'number', minimum: 0, maximum: 2000, step: 50, initial: 1500 },
    },
    data: {},
    story: { start: 'a', scenes: { a: 'scenes/a/scene.json' }, ends: ['a'], links: [] },
  },
  'shell/frame.json': {
    format: 'hsvg/2.0', kind: 'shell', id: 'frame', needs: ['widgets'], drawing: 'frame.svg',
    slots: { stage: { kind: 'stage', label: 'Stage' }, filter: { kind: 'widget', label: 'Filter' } },
    addons: { widgets: { filter: { form: { items: [{ low: 'priceMin', high: 'priceMax', label: 'Price' }], apply: 'live' } } } },
  },
  'shell/frame.svg': shellSvg,
  'scenes/a/scene.json': { format: 'hsvg/2.0', kind: 'scene', id: 'a', drawing: 'a.svg' },
  'scenes/a/a.svg': sceneSvg,
});
