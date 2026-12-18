# Put a HyperSVG in a page

Install `@hypersvg/core`, pack the lamp with `hypersvg pack --asset my-lamp out`, and serve the project folder over HTTP. The package name is a release candidate; use a locally packed tarball when testing an unpublished build.

For a plain browser, save this as `index.html` at the project root:

```html
<script type="module" src="./node_modules/@hypersvg/core/engine/v2/web/asset-web.mjs"></script>
<hypersvg-asset src="./out/lamp.svg" lit="true" height="1.2"></hypersvg-asset>
```

The element fetches its SVG and the package's schemas. Keep the package directory structure intact. A bundler or import map can resolve `@hypersvg/core/asset`; an ordinary browser does not resolve npm names by itself. With a bundler, supply schemas using `useSchemas(schemas)` or arrange for the schema files to be served at the module's expected relative location.

For direct mounting, provide schemas explicitly:

```html
<div id="lamp"></div>
<script type="module">
import { mount, sharedSchemas } from './node_modules/@hypersvg/core/engine/v2/web/asset-web.mjs';
const svg = await fetch('./out/lamp.svg').then(r => {
  if (!r.ok) throw new Error(`Asset request failed: ${r.status}`);
  return r.text();
});
const schemas = await sharedSchemas();
const lamp = mount(document.querySelector('#lamp'), svg, { lit: true }, { schemas });
lamp.on('hsvg.changed', e => console.log(e.detail));
lamp.set('lit', false);
// When removing the player yourself: lamp.destroy();
</script>
```

`sharedSchemas()` loads the core schemas used by assets. The package-mount API (`@hypersvg/core/mount`) instead accepts a map of member paths to `Uint8Array` bytes, including `package.json`, and also requires `{schemas}`. Experiences using extensions need their corresponding schema records and host capability setup; the asset helper covers core assets only.

The host and a drawn toggle share the same input. `lamp.read('lit')` reflects either source's latest change. Each placed player has independent state and SVG IDs, including when two copies use the same authored names. Use the host API and authored marks to interact with it; generated DOM IDs are private.

Each attribute of `<hypersvg-asset>` sets the input of the same name. Case does not matter, so a knob named
`roofOpen` is set by `roof-open` or `roofopen`.

## Pass the file's text, not an address

A page that already holds the HyperSVG, from a database, a form upload or its own cache, needs no address. `mount`
takes the text, and `mountAsync` takes the text, a `Uint8Array` or an `ArrayBuffer`:

```js
import { mount, mountAsync, sharedSchemas } from './node_modules/@hypersvg/core/engine/v2/web/asset-web.mjs';
const text = await file.text();   // a File from <input type="file">, or text from your own store
const lamp = mount(document.querySelector('#lamp'), text, { lit: true }, { schemas: await sharedSchemas() });
// or: const lamp = await mountAsync(document.querySelector('#lamp'), text, { lit: true });
```

`mountAsync` without `integrity` loads the shared schemas itself. The element reads its `src` with `fetch`, resolved
against the page's address, so a `blob:` address from `URL.createObjectURL(file)` is read like any other address.
Under a Content Security Policy, `connect-src` must then allow `blob:`.

## Listening to a slider

A slider or dial that writes a knob changes it on every new value during a drag, and the page hears each change as
`hsvg.changed` (the element's `hsvg:changed`), with `{name, value, by}`. Added after `2.0.0-next.2`, the page
player keeps this calm by itself:

- `hsvg.changed` comes at most once a frame for each input: the first change of a frame at once, the latest of the
  rest in the next frame. A host's own `set` is always heard at once.
- While the person still drags, the detail has `held: true`. When they let go, the page hears `hsvg.settled`
  (`hsvg:settled`) once for each input they changed, with `{name, value}`, its last value. Keys send it too: arrows,
  Home, End and the Page keys on a slider or dial hold it too (`held: true`) and bring one `hsvg.settled` about half a
  second after the last key press. Do heavy
  work there:

  ```js
  lamp.on('hsvg.changed', (e) => preview(e.detail.value));   // light work, every frame of a drag
  lamp.on('hsvg.settled', (e) => save(e.detail));            // heavy work, once, at the release
  ```

- Each output event of the asset is heard at most 30 times a second; over that, the latest waits until the second
  has room, and the ones between are not heard. Records and built-in outputs are never held back.
- These three come with the code for dragged controls, which the page loads only for an asset with a slider, dial or
  drag item. An asset without one has no `held` and no `hsvg.settled`, and every notice is heard as it comes.

The asset can calm it too. Give the slider `positions` (`"positions": 4` gives 4 values), or the knob a `step`
(`"step": 10`). A drag then gives only those values, and the page hears a change only when the value moves to
another one.

## Place a checked file with its fingerprint

Added after `2.0.0-next.0`.

A host that checks a HyperSVG once can skip the check on every page. `pack --asset` prints the file's fingerprint:

```sh
hypersvg pack --asset my-lamp out
# ...
# integrity sha256-2bL8+yr62lvHcX3oRuHoyS+t3R/DE9NL5tEP7cg7+i0=
```

Store that value on your server, beside the file. Then place the file with it, as browsers check scripts
(Subresource Integrity):

```html
<script type="module" src="./node_modules/@hypersvg/core/engine/v2/web/asset-lean.mjs"></script>
<hypersvg-asset src="./out/lamp.svg" integrity="sha256-2bL8+yr62lvHcX3oRuHoyS+t3R/DE9NL5tEP7cg7+i0=" lit="true"></hypersvg-asset>
```

Or from code. `mountAsync` returns a promise of the same host API as `mount`:

```js
import { mountAsync } from './node_modules/@hypersvg/core/engine/v2/web/asset-lean.mjs';
const bytes = new Uint8Array(await (await fetch('./out/lamp.svg')).arrayBuffer());
const lamp = await mountAsync(document.querySelector('#lamp'), bytes, { lit: true }, { integrity: storedValue });
```

- The value is `sha256-` and the base64 SHA-256 of the file's exact bytes. Give the bytes to `mountAsync` when you
  can; text is hashed as its UTF-8.
- On a match, the player skips the schema check, so the page loads no schemas and no checking code.
  `asset-lean.mjs` is about a third smaller than `asset-web.mjs` with its schemas. A bundler or import map resolves
  it as `@hypersvg/core/asset-lean`.
- On a mismatch, it refuses with `E-ASSET-INTEGRITY` and nothing plays. Nothing of the changed file shows: the
  element keeps what it holds, or stays empty.
- A small safety pass always runs, with or without `integrity`: no script, no foreign content, no event handlers, no
  outside addresses.
- **The fingerprint must come from your server, never from the file.** The digests inside a HyperSVG catch accidents,
  not tampering: whoever edits the file can make them again.
- The hash uses the browser's Web Crypto on pages served over HTTPS or from `localhost`, and a plain SHA-256
  elsewhere. Both give the same value, so a match skips the check on either.
- A file placed without `integrity` on an `asset-lean.mjs` page still plays: the player loads the checker and the
  schemas when it needs them. `asset-web.mjs` takes `integrity` too, and keeps the synchronous `mount`.

## What is stable

Spec 10.16 labels every part of the API. **Stable** parts stay for all of 2.x: a minor version only adds to them.
**Experimental** parts work and are documented, but may change in a minor version, with a note in the changelog.
**Internal** parts are not for your code, even when a module exports them. Below, an item is stable unless it says
**Experimental**.

## More host options (added after 2.0.0-next.0)

These are built and tested, but not yet part of a release. Every earlier call works as before.

- **Wait for a trigger.** `await lamp.emit('flash')` resolves once the trigger's reactions have run and every clip that
  step started has ended, with `{name, payload, outputs}`. It does not wait for timers, for a clip that loops for ever,
  or for clips that later steps start. If the player stops first, it rejects: after a fault, with the fault's code; on
  `stop` or `destroy`, with `E-HOST-CLOSED`. A `restart` ends the step's clips, so the promise resolves. The element has `emit` too:
  before the asset plays, up to 16 calls wait and play in order once it plays; one more is refused with
  `E-HOST-CLOSED`, and a refused file or the element leaving the page rejects those waiting. (Waiting for clips, and the
  element's `emit`, are added after `2.0.0-next.2`; before that, `emit` did not wait for clips.)
- **The version.** `asset-web.mjs`, `asset-lean.mjs`, `mount-web.mjs` and `player-web.mjs` export `VERSION`.
  `elementVersion()` gives the version of the copy that defined `<hypersvg-asset>` on the page. A second copy of the
  player uses the first copy's element and says so once in the console when the versions differ.
- **Pick a theme.** **Experimental.** `mount(el, svg, inputs, {schemas, theme: 'night'})`, `mountAsync(..., {theme})` or
  `<hypersvg-asset theme="night">` shows the HyperSVG in one of the themes it declares (`themes` in its
  `experience.json`). Each was contrast-checked by its author. Any other name is refused with `E-AXIS-INPUT`. The
  `options` mount option (`{<axis id>: <option>}`, 10.6) is passed on too. If the HyperSVG has an input named
  `theme`, the attribute sets that input instead. Changing the attribute places the file again.
- **Your own colours (experimental).** Pass colours for the HyperSVG's colour roles, the roles its theme names (such
  as `surface`, `ink`, `accent`, `on-accent`):

  ```js
  mount(el, svg, inputs, {schemas, colors: {accent: '#bf360c', 'on-accent': '#ffffff'}});
  ```

  ```html
  <hypersvg-asset src="./lamp.svg" colors="accent: #bf360c; on-accent: #ffffff"></hypersvg-asset>
  ```

  `mountAsync` and the package `mount` take `colors` too; `element.colors = {accent: '#bf360c'}` sets the attribute.
  - Give six-digit hex values only. Roles you leave out keep the theme's colour.
  - The player checks the colours against the same contrast rules as the author's themes, but only where a role paints
    text (at 4.5:1 on its ground; an accent or any other role that paints text, on surface) or the focus ring
    (`accent-2`, else `accent`, at 3:1 on surface, when something takes focus), and wherever the author's own `contrast`
    rule names the role. Any other role that paints only artwork is not held to a ratio. With `theme`, it checks that
    theme; without it, every theme the file declares.
  - Role by role (added after `2.0.0-next.2`; before, one weak pair dropped every colour). A weak pair drops only
    your colour for that role, which keeps the theme's colour; your other colours apply. For each dropped role,
    `onError` (or the element's `hsvg:error`) gets `W-HOST-COLOR-CONTRAST` with the role, the pair, the theme and the
    ratio, such as `on-accent on accent is 4.44:1 in theme day, under 4.5:1`. A wrong role or value gets
    `W-HOST-COLOR-VALUE` and refuses the whole set. The HyperSVG still plays.
  - Change them while it plays (added after `2.0.0-next.2`): `lamp.colors({accent: '#00695c'})` checks the new set
    the same way and re-colours the drawing in place, so focus, values and clip time stay. It returns
    `{roles, dropped}`: the colours in use (`null` for none) and the roles dropped. A refused set
    (`W-HOST-COLOR-VALUE`) changes nothing: your earlier colours stay, and the result has `refused: true`.
    `lamp.colors(null)` takes your colours away. A part whose colour a binding or a clip writes keeps that colour; the
    new role colour is what it goes back to when nothing writes it. A theme picked by an input also re-colours in
    place when it changes only colours. Once the player has stopped, `colors()` does nothing and returns `null`. Not
    on a packed page.
  - Only parts the author gave a colour role change. A logo or other brand part without one keeps its own colours.
  - This option may change in a minor version.
- **A strict Content-Security-Policy.** Pass the page's nonce: `{nonce: 'abc'}`, or `<hypersvg-asset nonce="abc">`.
  The player adds a few `<style>` elements (the focus ring; a shell's widgets; the page add-on) and gives each the
  nonce. Its own inline styles are set through the style object, which CSP allows. With the nonce, a drawing's own
  `style` attributes are set the same way. Scripts need nothing: the player adds none. A policy such as
  `script-src 'self' 'nonce-abc'; style-src 'self' 'nonce-abc'` then works.
- **Hide the fault box.** `{faultBox: false}`, or `<hypersvg-asset fault-box="hidden">`, shows no fault message in
  the player. The fault still goes to `onError` and to `hsvg:error`; the player stops as before.
- **Errors.** `onError` and the element's `hsvg:error` always give `code` and `message`. Other fields when known:
  `source` (where it happened, such as `start`, `control` or `listener`), `address` (the block of a fault while
  playing), `path` (a sound that cannot play) and `diagnostics` (the findings of a refused file). A failure with no
  code of its own, such as your listener throwing a plain error, has the code `E-HOST-ERROR`.
- **Keep two copies apart.** **Experimental.** Each placed copy keys its stored values by a partition,
  `asset-<id>` by default, so two copies of one HyperSVG share them. Give each copy its own:
  `<hypersvg-asset src="./lamp.svg" partition="kitchen">`, or `{partition: 'kitchen'}` when you mount. A partition is
  1 to 128 of `A-Z a-z 0-9 . _ -`; another one is refused with `E-RANGE`. If the HyperSVG has an input named
  `partition`, the attribute sets that input instead. Note: a HyperSVG mount takes no host profile, so today it gets
  no storage grant and keeps its values for the visit only.
- **The first press.** `lamp.on('firstInput', fn)` hears the visitor's first press, key press or pointer-down in the
  player, once per run, before the press itself (so before `openUrl` on a link button).
- **Where is a place?** **Experimental.** `lamp.place('switch')` gives `{x, y, width, height}` in CSS pixels from the top left of the
  document, for a place the scene on the stage (or its shell) lists in its `places` (4.3). It is `null` while the place
  is not drawn. An unlisted name is refused (`E-REF-UNKNOWN`). Use it to lay your own things over the drawing; the
  player's element ids stay private. A packed page does not have it.
- **Host words.** **Experimental.** `{hostWords: {language: 'fr', words: {power: 'Lampe allumée'}}}` shows the HyperSVG in a language
  it has no words for. Each id must be one of its default-language word ids; each text is plain text, at most twice
  as long as the default word (at least 24 and at most 400 characters). Ids you leave out keep the default word.
  Anything else is refused with `E-WORDS` before anything plays. The checker never saw these words, so it could not
  fit-check them: they fit at play time only, with the drawing's own fit and give-way steps. Text the author wrote
  straight into a file, not as a word, stays as written.
- **Make the file again after an edit.** **Experimental.** `repack(files)` (from `asset-web.mjs`) gives the same bytes as
  `hypersvg pack --asset` for the same files. Read the files with `readAsset(svgText).files`, change one (for example a
  cleaned drawing), then `repack(files)`. It makes the record and its digests; it does not check the documents. Place
  the result with the full check, or run `hypersvg check` on the files, before you store its new `integrity` value.
- **Leaner loads.** A page that places HyperSVGs loads no kit or add-on code, with or without `integrity`: a
  HyperSVG cannot use either (2.13). The full check uses `mount-checked.mjs` and `src/load-asset.mjs`; a HyperSVG
  that pins a kit, an add-on or a preset is refused.
- **One file from a CDN.** **Experimental.** `engine/v2/web/hypersvg-asset.js` is the whole HyperSVG player in one module: the
  player, its full check and the core schemas. A page then makes one request for the player instead of about fifty,
  and fetches no schemas:

  ```html
  <script type="module" src="https://cdn.jsdelivr.net/npm/@hypersvg/core@<version>/engine/v2/web/hypersvg-asset.js"></script>
  <hypersvg-asset src="./lamp.svg" lit="true"></hypersvg-asset>
  ```

  Put a published version of `@hypersvg/core` in place of `<version>`. The file is in every version after
  `2.0.0-next.0`; `2.0.0-next.0` itself does not hold it. Pin an exact version, not a tag such as `next`, so the page
  keeps the player it was tested with.

  It exports what `asset-web.mjs` exports. `node engine/v2/tools/bundle-asset.mjs` makes it again after an engine
  change; `--check` says whether the committed file is current.
- **A HyperSVG with confetti, sparkle or a bouncing ball.** These presets need the `effects` or `physics`
  capability. `pack --asset` expands the preset into the file and pins the capability's module by version and digest
  in `about.trust.pins`. The file never carries the code. When you place it with `mountAsync` or `<hypersvg-asset>`,
  the player fetches the module, checks its digest, then plays. A page whose HyperSVGs pin nothing fetches no module.
  - The modules are served from `engine/v2/web/addons/` beside the player. Serve them elsewhere with
    `{addonBase: 'https://cdn.example/hypersvg/addons/'}` or `<hypersvg-asset addon-base="...">` (both
    **experimental**).
  - A module that cannot be loaded is refused with `E-ADDON-MISSING`; one that is not the pinned bytes with
    `E-ADDON-DIGEST`. Nothing plays, and the element shows the rest pose: what it holds, or the still picture.
  - Under a Content Security Policy, allow `blob:` in `script-src`: the player runs the checked bytes from a blob,
    so it never fetches them twice.
  - The synchronous `mount()` cannot load code, so it refuses such a file. Use `mountAsync`.
  - These modules come with the add-ons, not with the base yet.
- **Sound only when used.** `asset-lean.mjs` loads the audio code only for a HyperSVG that has a sound or a made
  sound, before it plays. A silent HyperSVG downloads about 7 KB less. Nothing changes for you: the first sound still
  plays at the visitor's first press.

## More host options (added after 2.0.0-next.2)

These are built and tested, but not yet part of a release. Every earlier call works as before. Each is
**experimental** unless it says otherwise.

- **Start inputs you share between assets.** A start input the asset does not declare is skipped. On `mount` and
  `mountAsync`, `onError` (else the console) gets the warning `W-HOST-INPUT-UNKNOWN`. The element sets only the inputs
  its attributes name, so another attribute is simply not an input. So one page can hand the same inputs to assets that
  declare different ones. A wrong value, or a trigger's name, still refuses the mount. This rule is stable. The
  start inputs are a plain object `{name: value}`; a `Map`, a `Date` or an array is refused with `E-TYPE`.
- **A box with no height.** Every mount gives an element with no height of its own the proportions of the drawing's
  `viewBox` (CSS `aspect-ratio`), so the art is never drawn into a box of no height.
- **Load near the screen.** `<hypersvg-asset loading="lazy">`, or `{loading: 'lazy'}` for `mountAsync`, waits until
  the element comes within 200 px of the screen before it reads, checks and plays the file, as an image does. A lazy
  mount of an element that never comes near the screen never settles. The option takes `'lazy'` or `'eager'` (else
  `E-TYPE`); the attribute loads at once for any value but `lazy`. The synchronous `mount` has no `loading`.
- **Your own button around the art.** `<hypersvg-asset controls="pointer-only">`, or `{controls: 'pointer-only'}`
  on a mount, gives the drawn controls no tab stop of their own, for a page that wraps the art in its own button or
  link. The pointer works as before. Keyboard access is then yours: your control calls `set` or `emit`.
- **Where is the art?** `lamp.bounds()` gives the box of the visible drawn art, `{x, y, width, height}` in CSS pixels
  from the top left of the document: hidden parts and the controls' own hit areas and focus rings are left out; a
  background that paints counts, as the person sees it. It is `null` when nothing is drawn, and once the player has stopped. Use it to guard taps or place your own things by the
  art.
- **Check an upload once.** `check(asset)` from `asset-web.mjs` or `asset-lean.mjs` runs the checks a mount makes,
  without placing anything. It always resolves, to `{ok, code, message, diagnostics, warnings, id, integrity}`, and
  never throws. A refused file has its own code (such as `E-ASSET`); when the page cannot load the checker or the
  schemas, `ok` is false with `E-HOST-ERROR`, which blames the page, not the file. On `ok`, store
  `integrity` beside the file and place it with that value from then on (the lean path above). It checks the file,
  not a placement: inputs, theme, colours and host words are not part of it.

  ```js
  import { check } from './node_modules/@hypersvg/core/engine/v2/web/asset-lean.mjs';
  const r = await check(new Uint8Array(await file.arrayBuffer()));
  if (r.ok) store(file, r.integrity); else show(r.code, r.message);
  ```

- **A file made for a newer player.** An asset that uses something newer, such as the formula function `remap`, names
  the lowest player it needs in its record (`minPlayer`). This player plays it. A player of `2.0.0-next.2` or before
  does not know `minPlayer` and refuses the file with `E-ASSET`, as a record key it does not read. From now on, a
  player that a file is too new for refuses it with `E-ASSET`, names both versions, and the element and `mountAsync`
  show the file as a still picture when they hold nothing else. With
  `integrity`, the bytes are checked first: a file that does not match is `E-ASSET-INTEGRITY` and shows nothing. An
  asset that uses nothing newer has no `minPlayer`, so every 2.0 player reads it.
- **A stamped file.** Another tool may add its own items, such as a content-credentials stamp, to the `<metadata>`
  that holds the record. The player still finds the record. Your integrity value covers the whole file, so stamp the
  file before you store its value: a file stamped later no longer matches.
- **Types for TypeScript.** `hypersvg pack --asset my-lamp out --types` also writes `out/lamp.d.ts`: the asset's
  inputs, outputs and host API as types, made from its checked contract.
- **The asset's own events on the mount.** `mount` and `mountAsync` send `hsvg:changed`, `hsvg:settled` and
  `hsvg:<output>` as DOM events on the element they were given, as `<hypersvg-asset>` does. These events do not bubble.
- **A still picture.** `stillOf(asset, options)` from `asset-web.mjs` (`@hypersvg/core/asset`; the full one-file
  player has it too) draws the asset's first paint as one plain SVG, at the starting values you give. It needs no page,
  so it runs in Node too. Use it while the player loads, in a list of products, in an e-mail or on a server page.

  ```js
  import { stillOf, describe } from '@hypersvg/core/asset';
  const { svg, dropped } = stillOf(lampSvg, { inputs: { lit: true }, colors: { accent: '#bf360c' } });
  ```

  - `inputs` are checked as a mount checks them. `colors` are checked role by role, as above. `size`
    (`{width, height}`) picks the layout, as the player's box does, and is written on the picture.
  - With `schemas` the file gets the full check. Without it the file is only read: check it once on your side first.
    A refused file throws `{code, message}`.
  - It returns `{svg, roles, dropped, warnings}`. The picture has no script and no `data-hsvg-*` marks, so it shows
    in an `<img>`.
  - On a mount, `lamp.still()` draws the same picture from the mount's own values, theme and colours, at the
    player's size. Give `inputs`, `colors` or `size` to change them for that picture only; the playing art does not
    change. It is `null` once the player has stopped. Not on a packed page.
  - A still is one picture: nothing has focus, the shell's widgets and captions are not drawn, and fitted text shows
    at its drawn size.
- **What the file holds.** `describe(asset)` tells a host about the asset without playing it:
  `{name, version, viewBox, size, inputs, outputs, roles}`. `inputs` lists each knob and content field as
  `{name, type, start, min, max}`, `outputs` the names of its events and records, `roles` its colour roles.
  `minPlayer` follows `version` when the record has one. `lamp.describe()` gives the same on a mount.
- **Face the other way.** `{facing: 'left'}` on a mount, or `<hypersvg-asset facing="left">`, draws the art mirrored
  left to right. Text still reads the right way round. A drag works as the screen shows. On a slider, ArrowLeft and ArrowRight move the
  handle the way the screen shows it; a group of options runs right to left; a dial keeps ArrowRight and ArrowUp as one
  stop up. Keys the asset itself listens to do not change.
  `lamp.facing('right')` turns it back at once, with no new mount and nothing in a diary; `lamp.facing()` says which
  way it faces. Changing the attribute does the same. Any other value is `E-TYPE`.
- **Start again with new inputs.** `lamp.restart({lit: true})` starts a new run, as a new mount with these inputs
  would: values, clips, timers and outputs start again. Each named input starts at its value, every other input at its
  initial, also one the mount or an attribute gave. The page hears no `hsvg.changed` for the start values. A wrong
  value refuses (`E-TYPE`, `E-RANGE`). So does an unknown name (`E-REF-UNKNOWN`), except on a HyperSVG mount, which
  skips it with `W-HOST-INPUT-UNKNOWN`.
  `restart()` with nothing keeps the values, as before (stable); the inputs are experimental. A diary replays across
  it (see Record and replay).
- **Zoomed and scaled pages.** Sliders, dials and drag items follow the pointer when the page or a wrapper around the
  player is zoomed with CSS `zoom` or scaled with `transform: scale(...)`. Nothing to set. Not covered: the older,
  non-standard `zoom` (Safari today, Chromium before 128), where the browser's own measures disagree, and a wrapper
  turned with a CSS rotation.
- **Many copies of one file.** A page that places the same HyperSVG many times reads it and runs the safety pass
  once. Each further copy of the same bytes skips the digests, and plays with its own values. The schema check is
  shared by the copies placed with the same start inputs and theme. A refused file is checked again each time.
- **Idle loops run by the browser.** When a HyperSVG has a plain looping clip (see the guide, section 4), the page
  loads a small extra part, as it does for sound, and the browser plays the loop. An idling piece then writes nothing
  each frame, so the page can rest. Without that browser support, the loop plays as before.

## Record and replay (added after 2.0.0-next.0)

A host can record a play in the page and replay it later, in Node or in a browser, with no page.

```js
import { mount } from '@hypersvg/core/mount';
import { logic } from '@hypersvg/core/logic';

const epoch = Date.now();
const moves = [];
const lamp = mount(el, pkg, { schemas, clock: (t) => epoch + t, onMove: (m) => moves.push(m) });
// ... the person plays; store epoch and moves ...

const replay = logic(pkg, { schemas, clock: (t) => epoch + t });
for (const m of moves) replay.feed(m);
replay.fingerprint(); // 'sha256:…': the same as the page's state after its last move
```

- `onMove` hears every input that reaches the logic, before it runs, as `{t, source, payload}`: the engine time in ms,
  the input's name and its arguments (spec 9.6 lists them). Typed free text is heard by its length only.
- `clock` gives the wall clock that `now` reads. It is called with the engine time. Give `(t) => epoch + t` when a
  replay must give the same `now`; without `clock` the browser's clock is read, and a replay cannot repeat it.
- `logic(pkg, options)` plays the same package with no page. `feed(move)` advances to the move's time and runs it.
  It also has `advance(ms)`, `read(name)`, `heard` (the outputs it sent), `state()` and `fingerprint()` (spec 9.6.1).
  Give it the same stored values, host profile, grants and module lock as the page had.
- A replay proves that these moves, from this start, are legal and give this result. It does not prove that a person
  made them. It cannot repeat what needs a page: layout measures, sound timing, video places, page hooks and
  snapshots. Effects and physics are exact only on the same kind of engine.
- A host's `restart(inputs)` (added after `2.0.0-next.2`) is one move that holds its new inputs, so a diary recorded
  across it replays with nothing more. The diary's start inputs stay the mount's.

## Without the player

An `<img src="./out/lamp.svg">` shows the static fallback without running the player. For a picture at other
starting values or colours, draw one with `stillOf` (above). A packed HTML experience already carries its player and opens directly as an offline page.
