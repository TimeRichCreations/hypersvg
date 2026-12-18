# The HyperSVG guide

This guide teaches the whole format on its own, to people and to any AI tool. Every word and mark has an example.
Each example is cut from a small folder in `docs/guide/examples/` that checks and plays clean. In a folder made by
`init`, those folders and the spec are in the package: after `npm install @hypersvg/core`, read
`node_modules/@hypersvg/core/docs/guide/examples/` and `node_modules/@hypersvg/core/spec/2.0/`.

HyperSVG makes two things from the same format:

- **Level 1, an asset.** One drawing and its JSON, with knobs. It packs into one **HyperSVG** that shows its rest
  pose anywhere and plays when a page places it. Start here.
- **Level 2, an experience.** Scenes, links, a shell and blocks. It packs into one **Experience**: an offline HTML
  page that runs on its own.

An asset is a small experience, so everything you learn at level 1 holds at level 2.

## 1. Your first asset: a lamp

An asset is **a drawing plus decisions**. The drawing is SVG; marks on it (`data-hsvg-*` attributes) say which shapes
are parts and how they may move. The decisions are JSON; they say what a person can do and what the parts show. There
is no program code. The lamp is three files (`docs/guide/examples/lamp/`):

```text
experience.json   the asset: its knobs (inputs), what it sends (outputs), its one scene
lamp.json         the scene: a toggle, its reaction and three bindings
lamp.svg          the drawing
```

```json
"inputs": {
  "lit":    {"kind": "knob", "type": "boolean", "initial": false},
  "height": {"kind": "knob", "type": "number", "minimum": 0.5, "maximum": 1.5, "initial": 1}
},
"outputs": {"switched": {"kind": "event"}},
"story": {"start": "lamp", "scenes": {"lamp": "lamp.json"}, "endless": true}
```

The **knobs** are what a page may set: here, whether the lamp is lit and how tall it is. The **outputs** are what the
asset sends out. The toggle and the page both change the same `lit` knob. The bulb reads that knob directly, so the picture and the host always agree:

```json
{
  "format": "hsvg/2.0",
  "kind": "scene",
  "id": "lamp",
  "drawing": "lamp.svg",
  "controls": {"switch": {"kind": "toggle", "target": "switch", "value": "lit", "event": "flip"}},
  "on": {
    "flip": [{"actions": [{"emit": "switched"}]}]
  },
  "bindings": [
    {"target": "lamp", "scale": "height"},
    {"target": "bulb", "variant": "lit ? 'on' : 'off'"},
    {"target": "switch-words", "text": "Turn {{ lit ? 'off' : 'on' }}"}
  ]
}
```

The drawing marks the parts the JSON names. The lamp may grow from 0.5 to 1.5 around its foot; the bulb has two
drawn variants:

```svg
<g id="lamp" data-hsvg-kind="part" data-hsvg-role="lamp" data-hsvg-pivot="200 180" data-hsvg-motion="scale 0.5..1.5">
  <g id="bulb" data-hsvg-kind="part" data-hsvg-label="Bulb">
    <g data-hsvg-variant="off"><circle cx="200" cy="110" r="50" fill="#555555"/></g>
    <g data-hsvg-variant="on" display="none"><circle cx="200" cy="110" r="50" fill="#ffd45e"/></g>
  </g>
</g>
<g id="switch" data-hsvg-kind="part" data-hsvg-role="action">
  <rect x="140" y="220" width="120" height="50" rx="25" fill="#d84315"/>
  <text id="switch-words" data-hsvg-kind="part" x="200" y="252" …>Turn on</text>
</g>
```

A plain role word such as `lamp` is listed once in the experience: `"roles": {"lamp": {"appliesTo": ["part"]}}`.

**Check, play and pack it:**

```sh
npx @hypersvg/core check lamp            # 0 findings means it is ready
npx @hypersvg/core test lamp --quick     # play every control; a browser pass if Playwright is there
npx @hypersvg/core pack --asset lamp out # one HyperSVG: out/lamp.svg
npx @hypersvg/core pack lamp out         # or one Experience: out/lamp.html
```

**The HyperSVG.** `out/lamp.svg` is the drawing with its marks, and the JSON inside `<metadata>` as data, never as
script. It shows the rest pose in an `<img>`, a design tool, a README or a browser tab. `npx @hypersvg/core unpack
out/lamp.svg lamp` gives the folder back. You author in separate files and ship one file. Another tool may add its own
items to that `<metadata>`, such as a content-credentials stamp; the player still finds the record. Stamp the file
before a host stores its integrity value: the value covers every byte, so a stamp added after it fails
(`E-ASSET-INTEGRITY`). `unpack` leaves the stamp out, and `pack --asset` writes the record alone. An asset that uses
something newer than `2.0.0-next.2` (`remap`, or a rule of kind `interlock`) names the lowest player it needs in its
record (`minPlayer`), and `pack --asset` prints it. You never write it yourself. A player too old for it refuses the
file with `E-ASSET`: from this player on, the refusal names both versions and shows the still picture; a player of
`2.0.0-next.2` or before shows the still picture only for a file that matched its `integrity` value. Both are added
after `2.0.0-next.2`.

**Place it in a page.** Load the shared player once, then place any number of assets:

```html
<script type="module" src="./node_modules/@hypersvg/core/engine/v2/web/asset-web.mjs"></script>
<hypersvg-asset src="lamp.svg" lit="true" height="1.2"></hypersvg-asset>
```

Each attribute sets the knob of the same name; changing an attribute sets it again. `element.inputs()` lists each
knob's name, type and bounds, so any page or tool can build its own panel. The element sends each output as a page
event named `hsvg:<output>` (here `hsvg:switched`). A host places an asset itself with `mount(element, assetSvg,
inputs, {schemas})` from `@hypersvg/core/asset`, and hears its outputs with `on`. The player checks the asset before it plays, and refuses anything an asset cannot hold.

Attribute names do not care about case, so a knob named `roofOpen` is set by `roof-open` (or `roofopen`).

**More on the element** (added after `2.0.0-next.2`). A box with no height takes the drawing's proportions.
`loading="lazy"` waits until the element comes near the screen. `controls="pointer-only"` keeps the drawn controls out
of the Tab order, for a page that wraps the art in its own button or link. A start input the asset does not declare is
skipped: `mount` and `mountAsync` warn `W-HOST-INPUT-UNKNOWN`. `element.emit('flash')` sends a trigger; it resolves when
the step's clips have ended, and rejects with the fault's code if the player stops on a fault first. `mount` and
`mountAsync` send the same `hsvg:` events on their element. `facing="left"` draws the art mirrored, with its text still
readable. The host's `restart({lit: true})` starts again with new start inputs. A page shows many copies of one file,
and the file is checked once. `stillOf(svgText, {inputs})` from `@hypersvg/core/asset` draws the first paint at those
values as a plain SVG, with no page; `describe(svgText)` lists the asset's name, size, inputs, outputs and colour roles.
See [browser embedding](docs/browser-embedding.md).

**Pass the file's text.** A host that already holds the HyperSVG, from a database or an upload, needs no address.
`mount(element, svgText, inputs, {schemas})` takes the text. `mountAsync(element, asset, inputs, options)` from
`@hypersvg/core/asset-lean` takes the text, a `Uint8Array` or an `ArrayBuffer`, and returns a promise of the same host
API. The element reads `src` with the browser's `fetch`, so a `blob:` address from `URL.createObjectURL` is read the
same way as a file's address.

Serve the page over HTTP. The relative module URL above works from a project with the package installed; bare package imports need a bundler or import map. Direct `mount` requires schemas; see [browser embedding](docs/browser-embedding.md).

## 2. The rule for settings, and the formula rule

Some words take a **setting** (`as`, `axis`, `transition`). **The first listed value is the default:** leave the
setting out to get it. Two things are always written: `axis` on `move` and on a `slider`, and the `kind` of every
control, input and output.

**One formula rule.** Every value slot holds a **formula**: a `set`'s `to`, a use's `with`, a choice option's
`value`, the name in `play`, an `emit`'s or a `call`'s `with`. Text in a formula is in single quotes: `"to": "'Right!'"`,
`{"play": "'bell'", "as": "sound", "volume": 0.5}`. An empty text is `"''"`. Only words a person reads (`text` and `label` bindings)
are plain words with `{{ formula }}` inside: `"text": "Turn {{ lit ? 'off' : 'on' }}"`.

**Functions.** The list is closed; any other call is `E-FORMULA`. Each takes these arguments:

- Numbers: `min(a, b, …)` and `max(a, b, …)` (1 to 32 numbers), `clamp(n, low, high)`, `floor(n)`, `ceil(n)`,
  `round(n)`, `pow(base, power)`, `sqrt(n)`, `exp(n)`, `log(n)`, `sin(degrees)`, `cos(degrees)`.
- Lists and text: `length(list or text)`, `at(list, index, fallback)`, `includes(list, x)`,
  `lookup(rows, 'key', x, fallback)`, `append(list, item, maxItems)`, `range(count)`.
- Row functions, with `item` and `index` inside: `filter(list, test)`, `count(list, test)`, `sum(list, number)`,
  `minBy(list, number)`, `sort(list, key)` or `sort(list, key, true)` for high to low, and `fold(list, start, step)`
  with `acc`, the result so far.
- Chance, the same for the same seed: `pick(list, seed)`, `shuffle(list, seed)`, `random(min, max, seed)`.
- Mapping: `remap(x, inMin, inMax, outMin, outMax)` puts `x` at the same place from `outMin` to `outMax` as it has
  from `inMin` to `inMax`, held inside the out range: `remap(level, 10, 100, 0, 200)`. When `inMin` equals `inMax`,
  `x` below it gives `outMin` and any other `x` gives `outMax`. Added after `2.0.0-next.2`; a HyperSVG that calls it
  needs a newer player (section 1).
- `active('state')`: true while a machine of the block is in that state (section 6.4).
- Display: `numberText(n, decimals)`, `formatNumber(n, decimals, grouping)` and `plural(count, 'wordId')`. `plural`
  needs a words file with the word's plural forms (at least `wordId.other`); without one, write
  `lives === 1 ? 'life' : 'lives'`.

**The clock.** `elapsed` is the block's clock in milliseconds. A formula reads it like a value: `"rotate": "elapsed /
1000 * 36"` turns a part 36 degrees a second (the part lists `data-hsvg-motion="rotate *"`). A binding that reads
`elapsed` repaints all the time and holds still under reduced motion. For steps in time, use a machine's `after`
(section 6.4). Never name a value `elapsed`, `now`, `size` or another built-in name (`W-NAME-HIDES`).

## 3. The 15 drawing marks

Only parts need an `id`. The examples come from `docs/guide/examples/harbour/` and its crate.

| Mark | Says | Example |
|---|---|---|
| `data-hsvg-version` | the format version, on the root | `<svg viewBox="0 0 800 500" data-hsvg-version="2.0" data-hsvg-kind="screen">` |
| `data-hsvg-kind` | `part` (JSON can point at it), `component` (a block's root), `screen` (a scene's root) | `<g id="boat" data-hsvg-kind="part">` |
| `data-hsvg-role` | a part's job in one word, then any side (`left`, `right`, `near`, `far`) | `data-hsvg-role="flag"`, `data-hsvg-role="lid near"` |
| `data-hsvg-label` | the name a person hears | `data-hsvg-label="Harbour flag"` |
| `data-hsvg-pivot` | the point it turns and grows around | `data-hsvg-pivot="600 140"` |
| `data-hsvg-motion` | which ways it may move, and how far | `data-hsvg-motion="move-x 0..200"`, `"rotate *"` |
| `data-hsvg-follow` | the part it moves with, though drawn elsewhere | `<g id="wake" data-hsvg-follow="boat">` |
| `data-hsvg-variant` | one drawn version of a part | `<g data-hsvg-variant="bright" display="none">` |
| `data-hsvg-color` | a theme colour | `data-hsvg-color="accent"`, `"fill:surface"`, `"fill:warning stroke:muted"` |
| `data-hsvg-text-style` | a theme text style: `heading`, `body`, `caption` | `<text id="title" data-hsvg-text-style="heading">` |
| `data-hsvg-layer` | a group's job: `content`, `backdrop`, `overlay`, `decoration` | `<rect id="sea" data-hsvg-layer="backdrop">` |
| `data-hsvg-slot` | where a block is placed | `<g id="lead-spot" data-hsvg-kind="part" data-hsvg-slot="lead-spot"/>` |
| `data-hsvg-fit` | a box: `text` (default), `items` or `video` | `<rect id="title-box" data-hsvg-kind="part" data-hsvg-fit="" … fill="#2e7d32"/>` |
| `data-hsvg-repeat` | a group whose child slots hold one item each | `<g id="crates" data-hsvg-kind="part" data-hsvg-repeat="">` |
| `data-hsvg-route` | a drawn path: `track` (things move along it), `surface` (things stand on it) | `<path id="gull-path" data-hsvg-kind="part" data-hsvg-route="track" …/>` |

What the marks mean in detail:

- **Motion.** Channels with ranges `min..max`, split by `;`: `move-x`, `move-y`, `rotate`, `lean` (degrees), `scale`,
  `scale-x`, `scale-y`, `line` (line thickness), `opacity`, `draw`, `wipe` (0 to 1). `rotate *` turns without end. A
  part moves only on the channels it lists, within their ranges. Mirroring needs no range: bind `scale` on `axis` `x`
  to `-1` or `1`. Keep a range inside the stage: `check --review` warns when it can carry a part past the edge of the
  viewBox or of a clip (`W-MOTION-BOUNDS`), and when a moving part holds a blur or a drop shadow, which phones redraw
  on every frame (`W-BLUR-MOVING`).
- **Variants.** Put `data-hsvg-variant` on each direct child `<g>` of a part. All but one carry `display="none"`.
- **Roles that act.** `decoration`: ornament; screen readers skip it and it holds no control or text. `icon`: an icon
  place (a nested `<svg>`), or a `<symbol id="clock" data-hsvg-role="icon">` in an icon set. On an unpainted `<rect>`,
  one or two of `keep-inside` (never cropped), `keep-clear` (nothing painted over it), `keep-empty` (only backdrop).
  List plain role words (`flag`, `wheel`) in the experience's `roles`, or the checker warns.
- **Colours.** `data-hsvg-color` goes on any shape or group, part or not. The roles are `surface`, `ink`, `accent`,
  `accent-2`, `muted`, `success`, `warning`, `danger`. A bare role means fill.
- **Layers.** `backdrop` may run past the edges. `overlay` paints over the rest on purpose. `decoration` is paint that
  may give way when the picture is simplified.
- **Places.** A slot is an empty group. Inside a part, a slot is an attach point for `player.attach`. A fit box may
  be painted.
- **Slot names** are ids: lower case words joined by dashes, at most 48 characters, unique in the drawing
  (`data-hsvg-slot="lead-spot"`). `leadSpot` is `E-MARK-VALUE`. A use's `into` and `player.attach` name the slot.
  Values, inputs, outputs and events are the other kind of name: camelCase, no dashes (`leadName`).
- **No stylesheet.** A drawing has no `<style>` element: the checker and the player refuse it (`E-SVG-UNSAFE`). Paint
  with presentation attributes (`fill="#d84315"`) or a `style` attribute of plain declarations
  (`style="fill:#d84315;stroke-width:2"`). A `style` attribute holds no `@import`, no comment, no `url()` but a local
  `url(#id)`, no positioning property (`position`, `z-index`, `top` and the rest) and no custom property (`--name`).
  `class` is allowed, but no stylesheet reads it.
- **Add-on values never go in a drawing.** The drawing names the part; the JSON says the rest (section 6.7). Tool
  records go in `<metadata>`.

## 4. The 29 JSON words

From `docs/guide/examples/harbour/` (`harbour.json`, `shell.json`, `crate/component.json`).

**Controls** (the control's `kind`). A control sends its `event`; `enabled` is a yes-or-no formula. A control is
named by the words drawn in it, else give it a `label`.

| Word | Example |
|---|---|
| `button` | `"go": {"kind": "button", "target": "go", "event": "load", "enabled": "score < 99"}` |
| `toggle` | `"lamp": {"kind": "toggle", "target": "lamp", "value": "lampOn", "label": "Lamp"}` |
| `choice` | `"pick": {"kind": "choice", "value": "pick", "event": "picked", "options": {"a": {"target": "card-a", "value": "'a'"}, "b": {"target": "card-b", "value": "'b'"}}}` |
| `slider` | `"speed": {"kind": "slider", "axis": "x", "target": "handle", "value": "speed", "range": [0, 200], "label": "Speed", "valueText": "{{ speed }} km/h"}` |
| `dial` | `"wind": {"kind": "dial", "target": "vane", "value": "wind", "range": [-45, 45], "label": "Wind", "valueText": "{{ wind }} degrees"}` |
| `drag` | `"parcel": {"kind": "drag", "target": "parcel", "drops": ["basket", "bin"], "accept": "event.drop === 'basket'", "event": "loaded", "missEvent": "missed", "label": "Parcel"}` |

A slider's handle and a dial's part move by themselves (added after `2.0.0-next.2`). The player places the handle on its
`range` from the value: the value's minimum at the start, its maximum at the end. It turns a dial's part the same way,
in degrees. Draw the handle at the start of its travel and write no binding for it, as the charger's speed slider does
(`docs/guide/examples/charger/`). If a binding of yours writes that
channel (a `move` on the slider's `axis`, a dial's `rotate`), or a clip of yours moves a slider's handle on its `axis`,
yours wins and the player writes nothing. A clip may never turn a dial's part (`E-WRITER`). Then your binding maps the
value itself, since `move` moves by its number in drawing units and `rotate` turns by degrees: for `level` from 10 to
100 over `[0, 200]`, `"move": "(level - 10) / 90 * 200"`. Such a writer that does not read the value is
`W-CONTROL-STILL`. The harbour binds its handle and vane anyway; there the value is the distance: `{"target": "handle",
"move": "speed", "axis": "x"}`, `{"target": "vane", "rotate": "wind"}`. Without `positions`, a drag gives round values:
whole numbers for 0 to 200, tenths for 10 to 100.

Keys: Up and Down raise and lower the value, whichever way the slider is drawn. On a slider that lies across the
screen, Left and Right move the handle left and right, so on one drawn backwards (`range` `[200, 0]`) Right lowers the
value. On an upright slider (`"axis": "y"`) and on a dial, Right raises the value as Up does, and Left lowers it as
Down does. Home and End go to the minimum and the maximum.

**A slider that a page listens to.** When a slider or dial writes a knob, the page hears `hsvg.changed` (the element's
`hsvg:changed`) when the value changes, at most once a frame for each knob. While the person still drags, or presses keys on it, its
detail has `held: true`. When they let go, or a moment after their last key press on it, the page hears `hsvg.settled`
(`hsvg:settled`) once, with the last value: do heavy work there. Give the slider `positions`, or the knob a `step`
(`"step": 10`), so a sweep gives only a few values. The charger's speed slider (`docs/guide/examples/charger/`) has
`"positions": 4`: a page hears at most 4 values, 1 to 4. The held flag and `hsvg.settled` are added after
`2.0.0-next.2`. A choice's `label` names the group; each option is named by its own `label`, else by the words drawn in
it. A drag reads `accept` at the drop; a refused or missed drop goes home and sends `missEvent`.

**Actions.**

| Word | Example |
|---|---|
| `set` | `{"set": "score", "to": "score + 1"}`, `{"set": "note", "to": "'Loaded!'"}` |
| `if` | `{"if": "score > 9", "then": [{"emit": "done"}], "else": [{"set": "note", "to": "'Keep going'"}]}` |
| `emit` (`as`: event, record, trigger) | `{"emit": "done"}`, `{"emit": "trips", "as": "record", "with": {"stop": "'quay'"}}`, `{"emit": "lead.shake", "as": "trigger"}` |
| `play` (`as`: clip, sound) | `{"play": "roll"}`, `{"play": "'bell'", "as": "sound", "volume": 0.5}` |
| `stop` | `{"stop": "roll", "keep": true}` (`keep` freezes the parts where they are) |
| `open` | `{"open": "settings"}` (a dialog slot of the shell) |
| `close` | `{"close": "settings"}` |
| `call` | `{"call": "player.attach", "with": {"part": "'lead'", "to": "'spare.lid-point'"}}` |

The built-in calls are `player.openUrl`, `player.setting`, `player.resetSaved` and `player.attach`:

```json
"mute": [{"actions": [{"call": "player.setting", "with": {"muted": true}}]}],
"forget": [{"actions": [{"call": "player.resetSaved"}]}],
"shop": [{"actions": [{"call": "player.openUrl", "with": {"field": "'shopLink'"}}]}]
```

`player.openUrl` opens the address in an input with `"contentType": "url"`; the experience asks for it, and for saved
storage for its `saved` value `best`, with `"grants": {"openUrl": true, "storage": ["saved"]}`. `player.attach` moves a use onto a slot, written `'<use>.<slot>'`; `"to": "null"`
takes it back home. The sound `bell` is made in the experience: `"audioSynths": {"bell": {"wave": "sine", "from":
880, "to": 660, "durationMs": 120, "gain": 0.4}}`.

**Bindings** (what a part shows). The key is the word; the value is a formula.

| Word | Example |
|---|---|
| `text` | `{"target": "title", "text": "{{ note }}", "fit": {"box": "title-box", "minFontPx": 18, "maxLines": 2}}` |
| `label` (what a screen reader says) | `{"target": "parcel", "label": "Parcel, {{ score }} loaded"}` |
| `visible` | `{"target": "badge", "visible": "score > 9"}` |
| `variant` (`as`: drawn, picture, icon) | `{"target": "beam", "variant": "lampOn ? 'bright' : 'dim'"}` |
| `color` (`as`: marked, fill, stroke) | `{"target": "lamp", "color": "lampOn ? 'success' : 'ink'"}`, `{"target": "rope", "color": "tension > 3 ? '#b3261e' : '#5a3a30'", "as": "stroke"}` |
| `move` (`axis`: x, y, route) | `{"target": "boat", "move": "speed", "axis": "x"}`, `{"target": "gull", "move": "flight", "axis": "route", "route": "gull-path"}` |
| `rotate` (`as`: spin, lean) | `{"target": "vane", "rotate": "wind"}`, `{"target": "flag", "rotate": "wind / 2", "as": "lean"}` |
| `scale` (`as`: stretch, line, box; `axis`: both, x, y) | `{"target": "rope", "scale": "tension", "as": "line"}`, `{"target": "gull", "scale": "wind < 0 ? -1 : 1", "axis": "x"}` (−1 mirrors) |
| `opacity` | `{"target": "haze", "opacity": "lampOn ? 0.3 : 1"}` |
| `draw` (`as`: line, wipe, points) | `{"target": "trail", "draw": "speed / 200"}`, `{"target": "curtain", "draw": "flight", "as": "wipe"}` |

`color` `as` `marked` (the default) gives a theme role to the paints the drawing marks with `data-hsvg-color`; `fill`
and `stroke` take `#rrggbb`. A colour is a theme role wherever it can be. `variant` with `"as": "icon"` picks an icon
by its `id` on an icon place. `draw` is a share from 0 to 1; a path that draws carries `pathLength="1"`.

On a control's part, variants named `idle`, `hover`, `pressed`, `selected`, `focus` and `disabled` are the control's
own looks: the player shows them by itself. Do not bind that part's `variant` as well, and give your own variants other
names (`E-WRITER`).

**Structure.**

| Word | Example |
|---|---|
| `reaction` (an entry in `on`) | `"picked": [{"actions": [{"set": "flight", "to": "pick === 'a' ? 1 : 0"}]}]`; a reaction may add a `"guard": "speed > 0"` |
| `machine` | section 6.4 |
| `clip` | `"roll": {"durationMs": 800, "loop": true, "speed": "max(0.25, pace)", "tracks": [{"target": "wheel", "channel": "rotate", "keys": [[0, 0], [800, 360]]}]}` |
| `link` (`transition`: cut, fade, slide) | `{"id": "in", "from": "gate", "on": "start", "to": "harbour", "transition": "fade", "transitionMs": 300}` in the story's `links` |
| `use` | `{"id": "lead", "use": "crate", "into": "lead-spot", "with": {"name": "'Lead'"}}` |

A clip's tracks hold keys `[ms, value]` on a `channel` named like a binding word, with its `as` or `axis`:
`{"target": "lid", "channel": "move", "axis": "y", "keys": [[0, 0], [150, -8], [300, 0]]}`. The motion mark names
the channel with its axis: `channel` `scale` with `axis` `y` is `scale-y`, so the flag lists
`data-hsvg-motion="lean -30..30; scale-y 0.8..1"` for
`"flutter": {"durationMs": 600, "tracks": [{"target": "flag", "channel": "scale", "axis": "y", "keys": [[0, 1], [300, 0.8], [600, 1]]}]}`.
When a clip run ends, its block hears `ended:<clip>`, once; `event.interrupted` is true when a `stop` or a new play
cut it short. This says "done" only after a full run:
`"ended:wave": [{"guard": "!event.interrupted", "actions": [{"emit": "waved"}]}]`. A looping clip that starts when
its block starts should begin at the drawn pose, or the part jumps (`W-IDLE-JUMP`, with `check --review`).

A plain idle loop is played by the browser itself (added after `2.0.0-next.2`), so an idling piece costs the page
almost nothing. A clip is a plain idle loop when it loops (`"loop": true`, or 2 or more), has no `markers`, and every
track moves, turns, scales or fades a part with number keys: no formula, and no scale below 0. On one part, the
tracks that move it share their key times and easings, and so do the tracks that fade it. Any other clip plays as
before, and so does a loop under reduced motion, or one stopped with `keep` or replaced. It looks the same either way.

**Values, inputs and outputs.** A value has a `type` (`number`, `boolean`, `string`, `array`, `object`) and lives as
long as its owner; `"lifetime": "saved"` keeps it for next time. Inputs are what a parent or a host may change:
`content` (words or pictures), `knob` (a value with limits) or `trigger` (a signal). Outputs leave the block: `result`
(a value others read), `event` or `record`.

```json
"best": {"type": "number", "initial": 0, "minimum": 0, "maximum": 99, "lifetime": "saved"},
"pace": {"kind": "knob", "type": "number", "initial": 2, "minimum": 1, "maximum": 5},
"inputs": {"name": {"kind": "content", "type": "string", "maxLength": 12, "initial": "Crate"}, "shake": {"kind": "trigger"}},
"score": {"kind": "result", "type": "number", "minimum": 0, "maximum": 99, "value": "score"},
"done": {"kind": "event"},
```

**A button that cycles** (`docs/guide/examples/light/`). A block's values sit in one `values` block, beside
`controls` and `on`. Here a number value with bounds, a button and one reaction cycle a light through three states:

```json
"values": {"light": {"type": "number", "initial": 0, "minimum": 0, "maximum": 2}},
"controls": {"next": {"kind": "button", "target": "next", "event": "nextLight", "label": "Next light"}},
"on": {"nextLight": [{"actions": [{"set": "light", "to": "(light + 1) % 3"}]}]},
```

A binding shows it: `{"target": "lamp-red", "variant": "light === 0 ? 'on' : 'off'"}`. For states with their own
timers, use a machine (section 6.4); each of its event transitions has an `id`.

Put `values` in a scene for state that only that scene uses. Put it in `experience.json` for state that every scene
shares; an experience's outputs read only these. Every number states its `minimum` and `maximum`. A `set` writes a
value, never an input (`E-WRITE-INPUT`); a control may write a knob directly with `"value"`.

**Computed values** (`docs/guide/examples/charger/`). When the same formula is needed in more than one place, name it
once in `computed`, beside `values`. A computed value is read like a value and never written. The checker works out
its type and range. Here the charge time follows the `speed` knob:

```json
"computed": {"chargeMs": "round(4000 / speed)"},
"bindings": [
  {"target": "time-words", "text": "Full in {{ numberText(chargeMs / 1000, 1) }} s"}
]
```

A machine's timer reads it too: `"delayMs": "chargeMs"`. The engine keeps the result and works it out again only when
a name it reads changes. A host that sets `speed` changes the words at once. The timer reads `chargeMs` only when
`charging` starts, so a charge that is running keeps its time; the next charge uses the new one. A computed value may
read values, inputs, other computed values and `active('<state>')`. It may not read itself, directly or through
others (`E-CYCLE`). A computed value that reads a name that changes with no write (`now`, `elapsed`, `uses`,
`spoken`, `chapter`, `event`) is not kept: it is worked out again at every read. So keep `elapsed` out of computed
values where you can, and read the clock in a binding. When one long formula is written in three or more bindings of
a block, the checker gives the hint `H-FORMULA-REPEATED`: name it here.

Bindings keep their results the same way (added after `2.0.0-next.2`): a binding is worked out again only when a name
it reads changes, so a change to one value costs only the bindings that read it. A kept result costs no formula steps,
so many quiet bindings no longer use up the bindings' step budget. A binding that reads the clock (`elapsed`, `now`)
or a parent's uses is worked out at every paint, as before.

## 5. Level 2: an experience

An experience is a story of scenes. `docs/guide/examples/harbour/` has two scenes, a link between them, a shell with
a settings dialog, and a crate block used four times.

```json
"shell": "shell.json",
"blocks": {
  "crate": "crate/component.json"
},
```

The story names the first scene, the scenes, the links and the endings:

```json
"story": {
  "start": "gate",
  "scenes": {"gate": "gate.json", "harbour": "harbour.json"},
  "links": [{"id": "in", "from": "gate", "on": "start", "to": "harbour", "transition": "fade", "transitionMs": 300}],
  "ends": ["harbour"]
}
```

A link fires on an event of its `from` scene: here the gate's button, `"go": {"kind": "button", "target": "go",
"event": "start"}`. The scene needs no reaction for it. A link back is one more entry with `from` and `to` swapped.
Without `ends`, a scene with no way out is an ending; `"endless": true` says there is none. A block inside
another is a `use`; its `with` fills the block's inputs. A shell holds the scenes: its slot `kind` is `widget`,
`stage`, `overlay` or `dialog`.

```json
"slots": {
  "stage": {"kind": "stage", "label": "Harbour"},
  "settings": {"kind": "dialog", "label": "Settings", "openValue": "settingsOpen"}
},
```

## 6. Seven structures, one example each

**6.1 Layouts per size** (`docs/guide/examples/ad/`). A scene drawn once per size lists `layouts` instead of
`drawing`. Every drawing has the same part ids, and sets `width` and `height` equal to its `viewBox`.

```json
"layouts": [{"id": "wide", "size": "728x90", "drawing": "ad-728x90.svg"},
            {"id": "tall", "size": "160x600", "drawing": "ad-160x600.svg"}],
```

The experience names the sizes: `"axes": [{"axis": "shape", "select": "space", "sizes": {"728x90": "must", "160x600":
"must"}}]`.

**6.2 The theme** (`docs/guide/examples/ad/`). The colours that colour marks paint, changed once here:

```json
"theme": "harbour",
"themes": {"harbour": {"colorRoles": {"surface": "#fff7ec", "ink": "#3e2723", "accent": "#d84315",
  "accent-2": "#168e91", "muted": "#8d6e63", "success": "#2e7d32", "warning": "#8a5a00", "danger": "#b3261e"}}},
```

A host may pass its own colours for these roles (browser embedding). The player checks a host's colour only where its
role paints text or the focus ring, or where a `contrast` rule of yours names it. A role that fails is dropped alone,
with one `W-HOST-COLOR-CONTRAST`, and keeps the theme's colour; the host's other colours stay. Put `accent` and
`accent-2` on parts that show at rest, so the host's colour is seen: the hint `H-COLOR-ROLE-FAINT` says when they
paint almost nothing.

**6.3 Repeated uses.** A use with `items` repeats once per item into the child slots of a repeat group. `key` names
the item:

```json
{"id": "crates", "use": "crate", "into": "crates", "items": "range(3)", "key": "item", "with": {"name": "stops[item]"}}
```

**6.4 A timed machine.** A machine moves between states on events (`on`) and on timers (`after`). A formula asks
`active('<state>')`. A transition on an event always names itself with an `id`; a timer in `after` needs none. Both
may run `actions`. A blinking buoy light, and a ferry that sails on `load` and comes back two seconds later:

```json
"machines": [{"id": "buoy", "initial": "on", "states": {
  "on": {"after": [{"delayMs": 1000, "target": "off"}]}, "off": {"after": [{"delayMs": 500, "target": "on"}]}}},
  {"id": "ferry", "initial": "docked", "states": {
  "docked": {"on": {"load": [{"id": "sail", "target": "sailing"}]}},
  "sailing": {"after": [{"delayMs": 2000, "target": "docked", "actions": [{"set": "note", "to": "'Back in port'"}]}]}}}],
"bindings": [
  {"target": "buoy-light", "variant": "active('on') ? 'on' : 'off'"}
]
```

A timer whose `target` leads back to its own state repeats: the state itself, a state inside it, or a state around
it whose `initial` leads back. Timers may also chase each other round a loop. Give one round 50 ms or more: when it
can take less (a formula counts at its lowest), the checker warns `W-TIMER-FAST`. A `delayMs` is 1 to 3,600,000: a
formula outside that faults `E-RANGE` when its state is entered, also when a transition enters it on the way down to
a state inside it. A state may also have `entry` and
`exit` actions. The machines in the list run side by side. Give their states different names, and names other than
the machines' ids: `active()` cannot tell two machines' states of one name apart, nor a state from a machine of that
name (`W-ACTIVE-AMBIGUOUS`).

**States that must never meet** (added after `2.0.0-next.2`). A guard such as `!active('moving')` keeps two states
apart on one transition only. When another path of events and timers still reaches both, the checker gives the hint
`H-INTERLOCK-PATH` and names the path. For a proof, add a rule of kind `interlock` to the block's `rules`, with two
or more `states`, no two of which may be active together. Besides its `id`, such a rule holds `"kind": "interlock",
"states": ["open", "moving"]`. The checker tries every event and timer, and a path that
breaks the rule is `E-RULE`; a rule with `"strength": "should"` gives the hint `H-INTERLOCK-PATH` instead. The proof
follows `active()` guards, and values that hold still while the block takes an event: inputs, data props, knobs,
the event's payload, body values that no action writes and no add-on may write, and computed values made only of
those, never through `plural()` or `formatNumber()` (a component's inputs only when the component writes nothing or its uses pass a fixed value or the parent's body
values, since a use fills them again after a write, and never through a repeated use's `item` or `index`; a kit's input fed `from` an experience value only while that value
is not written). A player call anywhere counts in every block, since a new list row's entry actions run inside the
event that added it: a dialog's open flag that any `open` or `close` changes, a knob that any `player.setting` sets,
and every session and saved value while any block calls `player.resetSaved`. Within one event,
guards on the same such value agree, so `progress >= goal` on one machine and `progress < goal` on the other never
both pass. A value that an action of the block writes may pass at any step, so a rule kept only by such a flag is not
proven. Guard with `active()` of the other state instead, or drive both guards from a value that holds still. When the machines can reach more than 20,000
combinations of states, the checker stops, and a `must` rule is `E-RULE` (not proven).

**Nested states** (`docs/guide/examples/charger/`). A state may hold its own `states`, with an `initial`. The charger
is `off` or `on`, and while `on` it is `ready`, `charging` or `full`:

```json
"machines": [{"id": "power", "initial": "off", "states": {
  "off": {"on": {"plugChanged": [{"id": "plug-in", "guard": "plugged", "target": "on"}]}},
  "on": {"initial": "ready",
    "on": {"plugChanged": [{"id": "unplug", "guard": "!plugged", "target": "off"}]},
    "states": {
      "ready": {"on": {"charge": [{"id": "begin", "target": "charging"}]}},
      "charging": {"after": [{"delayMs": "chargeMs", "target": "full", "actions": [{"emit": "charged"}]}]},
      "full": {"on": {"charge": [{"id": "again", "target": "charging"}]}}
    }}}}]
```

- Entering `on` enters its `initial` child, `ready`.
- An event is looked up in the active state first, then in each state around it. So the one `unplug` transition on
  `on` works from `ready`, `charging` and `full`.
- Leaving a state runs the `exit` lists from the inside out and cancels the timers of every state it leaves: unplug
  while `charging`, and `charged` is never sent.
- The Charge button works in `ready` and in `full` (`"enabled": "active('ready') || active('full')"`), so `again`
  starts a new charge from `full`. A transition whose event only a disabled control sends never runs.
- `active('on')` is true in any state inside `on`. State ids are unique in a machine, so a `target` is a plain id.

**6.5 `entry`.** A scene's `entry` actions run each time the scene starts:

```json
"entry": [{"set": "note", "to": "'Ahoy!'"}, {"play": "roll"}],
```

**6.6 What a choice sends.** A choice writes the picked option's `value` into its own value, then sends its `event`.
With `"pick": {"type": "string", "initial": "", "maxLength": 1}` nothing is picked at the start. Each option is named
by its own `label`, else by the words drawn in it.

```json
"picked": [{"actions": [{"set": "flight", "to": "pick === 'a' ? 1 : 0"}]}]
```

**6.7 An add-on block and its event** (`docs/guide/examples/physics/`, in the add-ons release). An add-on works only when `needs` lists it. Its
settings go in the block's `addons.<name>`, never in a drawing. Its values start with its name (`physics.kick`). Its
events are `<add-on>:<event>:<subject>`.

```json
"needs": ["physics"],
"addons": {"physics": {"bodies": {
  "ball": {"target": "ball", "shape": {"kind": "circle", "radius": 20}, "origin": [100, 300], "rest": [0, 0], "bounce": 0.4}}}},
"throw": [{"actions": [{"call": "physics.kick", "with": {"body": "'ball'", "vx": 300, "vy": -500}}]}],
"physics:hit:ball": [{"guard": "baskets < 99", "actions": [{"set": "baskets", "to": "baskets + 1"}]}]
```

`needs` goes on the experience; `addons` goes on the scene that uses it. The official add-ons, physics among them,
come in their own release: without it the checker says `W-ADDON-ABSENT` and the packer waits. `EXTENDING.md` shows
how to write your own.

Two add-on pieces added after `2.0.0-next.2`, for Experiences (a HyperSVG may need only the `effects` and
`physics` add-ons):

- A `widgets` form item with `"low": "priceMin", "high": "priceMax"` and a `label` is one slider with two handles
  over two number inputs with the same `minimum`, `maximum` and `step`; `low` starts at or below `high`, and neither
  input is in another item of the form (`E-WIDGET-RANGE`). The handles never cross.
- A `rich-text` style may name a colour font: `colorFont` names a font resource, and `palette` lists up to 16 colour
  roles for the font's first palette entries (`"palette": ["accent", "ink"]`). The checker reads every font file: it
  must be WOFF2, and a colour font needs a COLR table of version 1 and a CPAL palette (`E-RESOURCE`). Where the
  browser does not draw COLRv1 colour fonts, the runs draw in the style's plain font with its fill.

## 7. Content is data: the list pattern

Keep content in values, not inside formulas. Then a tool can add, change or remove it without touching the rest. What
repeats (questions, steps, towns) is one list of rows (`docs/guide/examples/list/`):

```json
"towns": {"type": "array", "maxItems": 4, "items": {"type": "object", "properties": {
            "name": {"type": "string", "maxLength": 20}, "x": {"type": "number", "minimum": 0, "maximum": 400}},
            "required": ["name", "x"], "additionalProperties": false},
          "initial": [{"name": "Harbour Row", "x": 0}, {"name": "Mill Lane", "x": 200}, {"name": "The Point", "x": 400}]},
"stop": {"type": "number", "initial": 0, "minimum": 0, "maximum": 3}
```

Formulas read the list: `list[i].key`, `at(list, i, fallback)`, `length(list)`, `includes(list, x)`,
`lookup(list, 'key', x, fallback)` and `append(list, x, maxItems)`. A number that counts along the list takes
`maxItems - 1` as its bound. Everything else counts the list, so a new row needs no other change:

```json
"controls": {"next": {"kind": "button", "target": "next", "event": "next", "label": "Next town", "enabled": "stop < length(towns) - 1"}},
"bindings": [
  {"target": "where", "text": "{{ towns[stop].name }} ({{ stop + 1 }} of {{ length(towns) }})"},
  {"target": "boat", "move": "towns[stop].x", "axis": "x"}
]
```

A block drawn once per row is a use with `items`: `"items": "range(length(towns))", "key": "item",` and
`"with": {"name": "towns[item].name"}`. A colour is a theme role, never a colour in a formula. A new size is one more
layout.

## 8. Check, test, pack

```sh
npx @hypersvg/core check <folder>             # every file, before anything plays
npx @hypersvg/core test <folder> --quick      # play every scene and control; a browser pass if Playwright is there
npx @hypersvg/core pack <folder> <out>        # one Experience: an offline HTML page
npx @hypersvg/core pack --asset <folder> <out> # one HyperSVG (an asset)
```

`pack` writes `<out>/<id>.html` and `<out>/package.json`, a short description of the page (packing a second
experience into the same folder replaces it). `pack --asset` writes `<out>/<id>.svg`; for several scenes it says
that the still picture is the start scene. Both print the engine's size (`engine sizes, gzip 9: core 118812 of
120000`) and count the files they left out because nothing reaches them. The notes `init` writes (`AGENTS.md`,
`CLAUDE.md`, `GUIDE.md`, `.claude/`) are never part of a page and are left out without a word. A finding prints the
same in `check` and `pack`: `E-SVG-UNSAFE lamp.svg:12:5 switch: event attribute onclick`. `test --quick` still opens a
browser when Playwright is there; `--node-only` opens none.

For an asset, `npx @hypersvg/core test <folder> --min-width 320` runs the phone pass at the narrowest width it is meant for;
the touch-size and text-size rules apply there. `npx @hypersvg/core check <folder> --json` gives each finding with its
level (`error`, `warning` or `hint`), its file and its line, for a tool to read. The browser pass also finds text cut off at
the drawing's edge (`T-TEXT-CLIPPED`) and a sound that never starts (`T-SOUND-SILENT`). Without Playwright the test
says `SKIPPED`; `--browser required` makes that an error, and `--json` lists what ran and what did not (`coverage`).

`check --review` adds the review findings: among them `W-MOTION-BOUNDS`, `W-BLUR-MOVING` and `W-IDLE-JUMP`. `test`
always runs them. After the count, `check` lists **hints** (`H-` codes): a simpler or safer way to write something,
such as `H-FORMULA-REPEATED`. A hint never fails a check. Two experimental pack options:
`pack --asset <folder> <out> --types` also writes `<out>/<id>.d.ts`, the asset's inputs, outputs and host API as
TypeScript types. `--shapes` (with or without `--asset`) lists identical shapes a drawing could draw once in `<defs>`
and reuse with `<use>`, with the bytes each group would save. It changes nothing: a `<use>` copy cannot take its own
colour role or motion, so share only shapes that never need to differ. These are added after `2.0.0-next.2`.

From a clone of the repository, the same tools are `node engine/v2/tools/check.mjs`, `test.mjs` and `pack.mjs`.
Always check before you pack. Fix every error; read every warning. A message that names a word names the right one:
copy it. The packed page opens from a file, makes no network requests and runs no code but the engine and the add-ons
`needs` names.

## 9. Where to go next

The spec is in `spec/2.0/` (in a folder made by `init`: `node_modules/@hypersvg/core/spec/2.0/`):

- `01-model.md`: the model in one page.
- `03-story.md`: scenes, links and endings.
- `04-blocks.md`, `05-faces-and-body.md`: blocks, values, inputs, outputs, actions.
- `06-drawing.md`: the marks in full.
- `07-representations.md`: sizes, themes, languages, text fit.
- `10-hosts-and-delivery.md`: hosts, the host API, packing, HyperSVG assets, the checker.
- `12-writing-an-addon.md` and `EXTENDING.md`: the doors.
