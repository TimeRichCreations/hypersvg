# The 2.0 engine

Plays `hsvg/2.0` experiences. Plain ES modules, no dependencies. Node 20 or later for the tools and tests.

It stands on its own: nothing in `src/`, `web/`, `check/`, `tools/` or `schema/` imports from outside `engine/v2/`
(a fast test, `tests/w2e-load.test.mjs`, proves it). Other tools may import the schema tools from here.

## Commands

From the repository root.

```sh
node engine/v2/tests/run.mjs [filter]                       # the fast tests, no browser (about 2 to 4 minutes)
node engine/v2/tests/rows-soak.mjs                          # the long run of made lists over whole seed ranges (4.5 rows); run it before calling a change to lists or rows done
node engine/v2/tools/check.mjs <experience folder>          # the checker (10.12)
node engine/v2/tools/check.mjs <folder> --json              # the same, as one JSON array
node engine/v2/tools/check.mjs <folder> --only refs,story   # some rule families only
node engine/v2/tools/check.mjs <folder> --paint             # also painted extent (E-PAINT)
node engine/v2/tools/check.mjs <folder> --review            # also the review findings: W-NAME-HIDES-LABEL, W-TEXT-SMALL, W-MOTION-BOUNDS, W-BLUR-MOVING, W-IDLE-JUMP
node engine/v2/tools/pack.mjs <experience folder> <out folder>              # an Experience: one offline HTML file + package.json
node engine/v2/tools/pack.mjs <folder> <out> --host <host-profile.json>     # with a host profile in the page
node engine/v2/tools/pack.mjs <folder> <out> --accept-findings              # pack despite errors (tests only)
node engine/v2/tools/bundle-asset.mjs [--check]                            # the one-file HyperSVG players for a CDN: engine/v2/web/hypersvg-asset.js (full) and hypersvg-asset-lean.js (lean, no schemas inside); run it after an engine change
node engine/v2/tools/module-list.mjs [--core] <entry> [<entry> ...]        # every repository file the entries load as modules, sorted (what a host copies)
node engine/v2/tools/bundle-addons.mjs [--check]                           # the modules a page loads for a HyperSVG that pins effects or physics: engine/v2/web/addons/ (D55; comes with the add-ons)
node engine/v2/tools/pack.mjs <folder> <out> --allow <owner.name>           # carry a module or capability add-on: you allow it as the page's host (spec 12)
node engine/v2/tools/pack.mjs --asset <asset folder> <out>                  # one HyperSVG, <out>/<id>.svg (spec 2.13, 10.14)
node engine/v2/tools/unpack.mjs <id>.svg <folder>                           # the asset folder back; pack again gives the same bytes
node engine/v2/tools/pack.mjs --asset <asset folder> <out> --types          # also <out>/<id>.d.ts, the asset's contract for TypeScript
node engine/v2/tools/pack.mjs <folder> <out> --shapes                       # also list identical shapes a drawing could share with <use>, and the bytes each saves (a hint; nothing is changed)
node engine/v2/tools/contract-types.mjs <asset folder | id.svg> [<out.d.ts>] # the asset's inputs, outputs and host API as TypeScript types, made from its checked contract
node engine/v2/tools/contract-types.mjs --player [<out.d.ts>]              # the host API types for any HyperSVG (spec 10.16)
node engine/v2/tools/make-conformance.mjs [--check]                         # the HyperSVG conformance files (spec 10.15, spec/2.0/conformance/hypersvg)
node engine/v2/tools/make-state.mjs [--check]                              # the state fingerprint's conformance files (spec 9.6.1, spec/2.0/conformance/state); added after 2.0.0-next.0
node engine/v2/tools/make-plays.mjs [--check]                              # the whole-play test files (spec 9.6.2, spec/2.0/conformance/plays); added after 2.0.0-next.0
node engine/v2/tools/make-formula-conformance.mjs [--check]                 # the formula conformance files (spec 5.6.8, spec/2.0/conformance/formula)
node engine/v2/tools/addon.mjs new <preset|module|capability> <owner.name> [--in <folder>]   # a working add-on with a test (spec 12)
node engine/v2/tools/addon.mjs check <add-on folder>          # the manifest and files, each finding with its fix, and the digest
node engine/v2/tools/addon.mjs pin <experience folder>        # pin every outside add-on it names, after review
# engine/v2/tools/addons.mjs: the add-on door's file side (digest, code review, loadAddons for a host in Node); the pure
# part is src/addons.mjs, the engine side src/addon-door.mjs. Starter presets and examples: engine/v2/addons/.
node engine/v2/tools/library.mjs new <name> --from <template> [--in <folder>]   # a new experience from a template folder (A14.3); the templates come with the kit
node engine/v2/tools/library.mjs add <library> <item> [--to <experience>]      # pick one library item (A14.1); the libraries have their own repository
node engine/v2/tools/library.mjs check <kit folder>            # a kit alone: kit.json and its catalogue (E-CATALOGUE)
node engine/v2/tools/check.mjs <folder> --kit <kit folder>     # find a pinned or picked kit in that folder
node engine/v2/tools/preview.mjs <folder> [<folders> ...] <out>        # every size side by side at true size, and a free slot to drag
node engine/v2/tools/change.mjs apply <folder> <request.json> --right <id> --who <who> --source <source> [--out <folder>]   # a change request: eight checks, a new revision, a receipt; the flags are the authenticated by (9.10)
node engine/v2/tools/change.mjs make <before> <after folder | edits.json> --id <id> --right <id> --who <who>   # a request from an edit
node engine/v2/tools/change.mjs rights <folder>                # the rights table (A9.1)
node engine/v2/tools/check.mjs <folder> --rights               # the same rights table, from the checker
node engine/v2/tools/check.mjs <folder> --previous-kit <kit>    # E-KIT-VERSION against the kit before a version change (engine/v2/tools/previous-kit.mjs)
node engine/v2/tools/proof/proof.mjs certify <folder> <out>     # play it in a browser; write a certificate (one browser)
node engine/v2/tools/proof/proof.mjs guide <folder> <out> <guide.json>   # play a guided path only (a proof-guide file, tools/proof/FORMAT.md)
node engine/v2/tools/proof/proof.mjs baked <folder> <out>       # measure each baked page in a browser: text in its cell, above its floor
node engine/v2/tools/make-limits.mjs [--check]              # src/limits.mjs from spec/2.0/limits.json
node engine/v2/tools/make-owned.mjs [--check]               # OWNED_FIELDS in src/capabilities.mjs
node engine/v2/tools/make-renames.mjs [--check]             # spec/2.0/renames.json from A13.4 and 11.5
# engine/v2/tools/strip.mjs: the packer builds the engine without its comments; sizes (10.7) are measured on that
# engine/v2/tools/meter.mjs: the packer and the add-on loader add a time check to every loop and function of a logic module
```

- The checker and the packer stop on errors (`E-`). Warnings (`W-`) are listed only. Hints (`H-`, added after
  2.0.0-next.2: `check/hints.mjs` and `check/interlock.mjs`) follow the count, then their own count; they never change
  the exit code, and `--json` gives them `level: "hint"`.
- The change tool (9.10, A9.2) saves edits as new revisions. It runs shape, replay, revision, reach, type and bounds,
  rights, rules and apply, in order, and writes nothing unless all pass. The receipt goes beside the request
  (`<request>.receipt.json`) and, on a pass, into `evidence/changes/<target>/<id>.json`. A retry with the same id gives the first
  receipt. `--right`, `--who` and `--source` are the authenticated `by`; they replace the request's own.
- `--accept-findings` is for tests while a person decides. Never use it to publish.
- The packer bakes layout plans (7.5) that do not solve while playing: a derived frame per declared size beside the
  block's document (`<layout>-<W>x<H>.derived.svg`, listed in its `layouts`), and a fit receipt per frame in
  `<out>/evidence/`. A block whose `needs` (or the experience's) names `fit` solves while playing instead.
- `--json` gives severity, line, column, pointer, address, reason and fix for each finding (10.12). Plain output adds
  `:line:column`.
- After `set-limit.mjs` or a change to `spec/2.0/capabilities.json`, run `make-limits.mjs` or `make-owned.mjs`; after
  a change to the rename tables (11.5, A13.4), run `make-renames.mjs`. A fast test fails while a generated file is stale.

The spec's tools, which use `schema/`. They are the authors' tools and are not in this repository
(`docs/spec-2.0-work/`); the generated files they write are, and the fast tests check them. An older file is upgraded with the upgrade tool (A13.3, `spec/2.0/reference/a13-migration.md`), which the base does not ship.

```sh
node docs/spec-2.0-work/tools/schema/make-schemas.mjs spec/2.0 [--check]   # spec/2.0/schemas from the machine files
node docs/spec-2.0-work/tools/schema/check-schemas.mjs spec/2.0 --strict   # schemas, examples, limits
node docs/spec-2.0-work/tools/schema/check-folder.mjs spec/2.0 <folder>    # every file of a folder against the schemas
node docs/spec-2.0-work/tools/upgrade/upgrade.mjs <old folder> <new folder> # hsvg/0.1 to 2.0
```

## Browser tests

Each one starts a browser. Run them **one at a time**, never in parallel. They need Playwright, which is never a
dependency: set `PW_PATH` to a folder that holds `node_modules/playwright`. `PW_CHANNEL=chrome` uses an installed
Chrome. `w9e4-press` and `w9e6-touch` need Firefox too.

These are the suites in this repository. A suite that plays an official add-on, the kit or a library stops at its
start with a missing file here: it runs in that repository. The npm package holds none of them.

```sh
node engine/v2/tests/browser/fault-browser.mjs        # a fault from a control, key, test hook or timer stops with a message
node engine/v2/tests/browser/x3-browser.mjs           # a key fault stops before its shortcut; size and changed:size; destroy leaves nothing
node engine/v2/tests/browser/input-browser.mjs        # controls by real mouse and keyboard, roles, focus
node engine/v2/tests/browser/mount-browser.mjs        # the host API: mount, read, set, pause, restart, destroy
node engine/v2/tests/browser/copies-browser.mjs       # many copies of one HyperSVG: read and checked once, each plays on its own
node engine/v2/tests/browser/r1-replay-browser.mjs    # record a play in a page through mount (onMove, clock), replay it in Node: the same fingerprint after every move
node engine/v2/tests/browser/sleep-browser.mjs        # sleep: no frames while idle, no drawing off the screen; timers, outputs, diaries and plays as with sleep off; main-thread cost
node engine/v2/tests/browser/idle-loops-browser.mjs   # idle loops run by the browser: the same pose as from script, pause, speed, reduced motion, stop with pose, sleep; script time a frame
node engine/v2/tests/browser/shell-browser.mjs        # the shell: stage, dialogs, the settings form, the table widget
node engine/v2/tests/browser/ai-browser.mjs           # the AI fixture: quick replies, written answers, intents
node engine/v2/tests/browser/fit-browser.mjs          # text fitting on a small fixture
node engine/v2/tests/browser/layout-browser.mjs       # an ad in four sizes: exact sizes, true size, resize
node engine/v2/tests/browser/plan-browser.mjs         # layout plans: an offer at five sizes, live and baked give the same boxes
node engine/v2/tests/browser/stage-browser.mjs        # a stage slot sized by values: drag handles, turn, theme and language by input
node engine/v2/tests/browser/preview-browser.mjs      # the preview page: a kit family side by side, the free slot dragged
node engine/v2/tests/browser/ladder-browser.mjs       # content tiers and give-way steps in four ad sizes, live and baked
node engine/v2/tests/browser/joins-browser.mjs        # layouts tried unreduced before give-way steps; the ladder read-out
node engine/v2/tests/browser/richtext-browser.mjs     # rich text: runs, styles, linked parts, highlight, the form's run editor, at three sizes
node engine/v2/tests/browser/colour-font-browser.mjs  # a COLRv1 colour-font style (added after 2.0.0-next.2): colour where the browser draws it, the plain font where it does not or the font fails; COLR_FONT=<font file> for the colour pixel check, PW_BROWSER=webkit for the plain path
node engine/v2/tests/browser/range-slider-browser.mjs # the widgets form's two-handle range slider (added after 2.0.0-next.2): handles never cross, keys, pointer, number entry, right to left
node engine/v2/tests/run.mjs font-files               # the checker reads each font resource: WOFF2 only, a colour font's COLR v1 and CPAL tables (tests/font-bytes.mjs makes WOFF2 bytes for tests)
node engine/v2/tests/browser/drawing-browser.mjs      # slots, repeats, pivots, motion, snap by mouse and keys
node engine/v2/tests/browser/motion-browser.mjs       # route, morph, fill and stroke channels, slide, stop keep
node engine/v2/tests/browser/kit-ads-browser.mjs      # the kit ads, packed, each at its own size
node engine/v2/tests/browser/host-outputs-browser.mjs # a packed page: player.on and the host API's on
node engine/v2/tests/browser/api1-browser.mjs        # D63: firstInput on each mount, hsvg:error's code, the partition attribute
node engine/v2/tests/browser/q1-player-browser.mjs  # pressed variants, true size in the stage, language from boot, shell outputs, layout, themed form
node engine/v2/tests/browser/lines-browser.mjs        # spoken lines: captions, words, the mouth, muted, Spanish, a recording
node engine/v2/tests/browser/x2-paint-browser.mjs     # paints only what changed: no writes when idle, a change while paused is painted
node engine/v2/tests/browser/baked-browser.mjs        # the proof tool measures the Ad Studio's baked pages: text in its cell, above its floor
node engine/v2/tests/browser/x1-browser.mjs           # a published page has no test hooks; a --test page keeps them
node engine/v2/tests/browser/x6-addons-browser.mjs    # an outside module, capability and preset from a folder outside the engine, packed and played
node engine/v2/tests/browser/f1b-tint-browser.mjs     # the door 2 example (example.tint): a draws binding and a content type, packed and played
node engine/v2/tests/browser/f1c-browser.mjs          # inputs of the Q1c review that froze or broke a packed page now stop with a fault message
node engine/v2/tests/browser/f1a-openurl-browser.mjs   # a link press with no host: one console line on a page alone, a notice in the dev player
node engine/v2/tests/browser/f2-slider-browser.mjs    # every showcase slider, wide and tall: a press on its path, a drag of its handle, touch and keys
node engine/v2/tests/browser/slider-reversed-browser.mjs    # a slider drawn backwards: Left and Right follow the handle on screen, Up and Down mean more and less
node engine/v2/tests/browser/scaled-pages-browser.mjs  # a slider and a dial under CSS zoom, scale() wrappers and turned slots: drags, band presses and taps give the right value
node engine/v2/tests/browser/k1-dial-browser.mjs      # dials, wide and tall: grab, turn both ways, past 180 degrees and the ends, taps, touch, keys, reduced motion
node engine/v2/tests/browser/k2b-marks-browser.mjs     # icons by id drawn in an icon place; player.attach puts a use on a slot, it rides with the part, and goes back home
node engine/v2/tests/browser/k2d-doors-browser.mjs     # the doors of D39 and D40: an add-on control kind (role, value text, keys) and channel (binding, clip track); a host picture shown in a picture place
node engine/v2/tests/browser/events-browser.mjs        # calmer events: ten slider sweeps send a few dozen events, held and hsvg:settled, emit waits for its clip, mount()'s element events
node engine/v2/tests/browser/k2f-asset-browser.mjs     # the HyperSVG (D45): the <img> rest pose, three <hypersvg-asset> cars on one player, inputs(), the latest change wins, events, the tall layout, mount(), refused assets
node engine/v2/tests/browser/asset-integrity-browser.mjs   # integrity (D56): a match plays with no schemas fetched, a wrong value is refused, hostile files never reach the page
node engine/v2/tests/browser/min-player-browser.mjs        # a file made for a newer player (minPlayer, 10.15): refused, both versions named, the still picture shows
node engine/v2/tests/browser/d55-on-demand-browser.mjs     # a HyperSVG that pins effects or physics (D55): the module loaded on demand, its digest checked, refusals show the rest pose
node engine/v2/tests/browser/sound-on-demand-browser.mjs  # sound only when used (after 2.0.0-next.0): no audio code for a silent HyperSVG; a made sound plays at the first press on every path
node engine/v2/tests/browser/onefile-lean-browser.mjs     # the lean one-file player: an integrity mount fetches nothing but the file; a made sound plays at the first press
node engine/v2/tests/browser/lean-fallback-browser.mjs    # the lean player without integrity: plays through the full one-file player (fullPlayer), no schemas from the host, every option unchanged, under two content security policies
node engine/v2/tests/browser/host-additions-browser.mjs   # HyperSVG mounts: a box with no height takes the viewBox's proportions, unknown start inputs warn and are skipped, loading="lazy" plays only near the screen, controls="pointer-only" takes no tab stops, host.bounds() and check()
node engine/v2/tests/browser/host-mirror-browser.mjs      # HyperSVG mounts: facing="left" mirrors the art with readable text, the pointer and keys work as the screen shows, host.facing() turns it live; restart(inputs) starts a new run with new start inputs
node engine/v2/tests/browser/n5-host-browser.mjs          # host additions (after 2.0.0-next.0): theme pick, CSP nonce, hidden fault box, host words, place(name), the one-file player
node engine/v2/tests/browser/f1-host-picks-browser.mjs     # the host's pick on a host-selected language or theme axis applies, and the host's theme wins over an input pick (7.1)
node engine/v2/tests/browser/host-colors-browser.mjs      # host colours (experimental, 7.7.1): checked at mount role by role (a weak pair drops only its role), on every mount and the element; host.colors and theme switches in place; --shots <folder>
node engine/v2/tests/browser/still-browser.mjs            # the still picture and describe() on the mounts (experimental, 10.14): equal to the live first paint
node engine/v2/tests/browser/f1-choice-roles-browser.mjs   # choice options stay radios while a clip on another part plays (5.11)
node engine/v2/tests/browser/host-mute-browser.mjs        # the host's mute (experimental, next.2): muted at mount, host.mute(on) at once, the person's mute stays, safe without sound
node engine/v2/tests/browser/k2g-hooks-browser.mjs     # a --test page's hooks: play and stop a clip and paint, each part's painted box, a fault stops the page
node engine/v2/tests/browser/k2g-sound-browser.mjs     # made sounds (audioSynths) really play: after a click each tone and noise node starts, and its stop comes after its start
node engine/v2/tests/browser/k2g-polish-browser.mjs    # a control's name on the page: its label, else its part's data-hsvg-label, else its drawn words (10.13); test.mjs --min-width runs the phone pass at that width
node engine/v2/tests/browser/k2h-test-browser.mjs      # test.mjs finds clipped text (T-TEXT-CLIPPED, wide and phone) and a sound that never starts (T-SOUND-SILENT); no false late settle under reduced motion
node engine/v2/tests/browser/t1-test-browser.mjs     # the test tool on a fixture with planted problems (--browsers all: Firefox and WebKit too)
node engine/v2/tests/browser/e1-controls-browser.mjs  # how controls reach people: a finger drag on a drag item, group names, Page Up and Down, the focus ring, the held drag
node engine/v2/tests/browser/e2-pointer-browser.mjs   # after a click or a tap no focus ring (Tab shows it); a disabled control shows the default cursor
node engine/v2/tests/browser/e3-dialog-browser.mjs   # a shell dialog is a real dialog: role, aria-modal, name; the rest inert; Tab cycles inside; Escape and focus return
node engine/v2/tests/browser/w9e4-press-browser.mjs  # a mouse press on a button, a toggle or a choice's option activates it once, also in Firefox when the pressed variant swaps the part (firefox, chromium)
node engine/v2/tests/browser/w9e6-touch-browser.mjs  # a finger's tap on a button, a toggle or a choice's option activates it once, also in Firefox; a touch that moves 30 px activates nothing (firefox, chromium, webkit)
node engine/v2/tests/browser/f1a-quiz-focus-browser.mjs   # the quiz template by keyboard: after Next, focus is on the first answer (the group's tab stop)
node engine/v2/tests/browser/frame-link-browser.mjs   # the frame link: a host page drives a packed page in a sandboxed srcdoc frame
node engine/v2/tests/browser/x7a-library-browser.mjs   # the six starter templates made with library.mjs new (they come with the kit), and a page of picked items, packed and played by keyboard
node engine/v2/tests/browser/b4a-access-browser.mjs     # the accessibility contract (10.13): scene titles announced
node engine/v2/tests/browser/b4b-browser.mjs           # a control's label defaults to its only <text> (the flower's "Grow")
node engine/v2/tests/browser/b4c-motion-browser.mjs     # the motion examples (examples/2.0-motion): face, wipe and an authored clock, packed and played
node engine/v2/tests/bench/frames-bench.mjs <folder> 600 1 4 --full  # speed: ms per frame of an experience's steps in Node (advance 16 ms and paint)
node engine/v2/tests/bench/bind-index-bench.mjs 100 2000 [--all]   # speed: µs per change with 100 bindings, kept results or (--all) every binding evaluated
node engine/v2/tests/bench/copies-bench.mjs 10                       # speed: ms per copy when a page places one HyperSVG 10 times (Node, up to play)
node engine/v2/tests/bench/speed-browser.mjs <page.html> <scene,...>    # speed: fps and longest task at 4x CPU in Chromium (a --test page)
```

To play an experience in a browser, serve the repository and open `engine/v2/web/index.html` (the browser tests
show how the page gets its files). `?start=<scene>` starts at a scene. `?clock=manual` stops the clock for tests.
`?partition=<id>` keeps a separate set of saved values.

A packed page is a published page: it has none of these hooks, and `window.hsvg` is the host API only (10.6). Pack
with `--test` (or `pack(..., { test: true })`) for a test page that keeps them: the address hooks above, and
`window.hsvg` as the whole page state (`player`, `advance`, `press`, `drawing`, `errors`). Its test hooks:

- `advance(ms)` moves the manual clock; `press(address, control, arg)` presses a control by id.
- `play(address, clip)` and `stop(address, clip)` play or stop a clip as the `play` and `stop` actions do, in one
  transaction, and paint. With no address (`null`), the scene on the stage. A clip the block does not have is the
  action's own fault, and the page stops (9.2).
- `boxes()` gives each part's painted box as drawn now (clips, glides and bindings applied), in page pixels from the
  stage's top left: `{<id>: {x, y, width, height, shown}}`, keyed `<scene>__<id>`. In the page itself every id also
  carries the player's mount prefix (`hsvg1__lamp__switch`), so several players on one page never reach each other's
  gradients, clips or uses; `boxes()` leaves the prefix out. Page ids are not addresses: a host names things by
  address. `shown` is false for a part that is not displayed, is hidden or has no size.

After a stop, every hook does nothing.

## How a host mounts a package

A packed page needs nothing: it carries its files, its checked flag and the add-on modules its needs names.

A host page that plays a package itself calls `mount` from `web/mount-web.mjs` (it carries the checkers; the player
and a packed page do not):

```js
import { mount } from './engine/v2/web/mount-web.mjs';
import './engine/v2/src/capabilities/all.mjs';   // the capability modules the host serves (none in the base)

const schemas = await fetch('/schemas.json').then(r => r.json());   // the host serves these
const host = mount(container, pkg, {
  schemas,                       // required: the objects of spec/2.0/schemas, as schema/load.mjs gives them
  host: profile,                 // the host profile (A10.1), or null
  partition: 'device',           // which saved values to use
  capabilities: { ... },         // experimental: ports for the add-ons the host grants (aiPort, pagePort, modulePort)
  onError: (e) => { ... },       // always {code, message}, with source and what else is known
});
host.on('entered', fn); host.read('score'); host.set('name', 'Ana'); host.pause('menu'); host.resume('menu');
```

- `pkg` maps each member path to its bytes (`Uint8Array`) and includes `package.json` (10.8).
- `package.json` lists every member with the SHA-256 digest of its bytes. `mount` checks them first: a changed
  member throws `E-PACKAGE-DIGEST`; a missing or extra one throws `E-PACKAGE-MEMBER`. Nothing plays.
- `schemas` is required. In Node, `loadSchemas(path.join(repo, 'spec', '2.0'))` from `schema/load.mjs` gives them;
  serve them to the page as JSON.
- A mounted package does not vouch for itself (10.9). Every document and drawing goes through the document checker
  first. A refused document throws with its code (`e.code`, `e.diagnostics`) before anything plays. An `hsvg/0.1`
  file is `E-HEADER`; upgrade it with the upgrade tool first.
- Capability modules register themselves when imported. The engine installs only those the package's needs names.
  A need with no module stops play with `E-NEEDS-MISSING`. Instead of imports, pass `modules: [...]` (the records
  the modules register).
- The host profile limits what the package may do: raised limits (`E-HOST-LIMIT`), grants (`E-GRANT`), axes
  (`E-AXIS-INPUT`), budgets, retention.
- The returned API is face-only (10.6): `on`, `read`, `set`, `emit` (a promise of the step's result, once its clips have ended), `picture`,
  `timeLimits`, `pause`, `resume`, `paused`, `scene`, `restart`, `clearStorage`, `setPartition`, `destroy`. `set` is
  checked before any write. Experimental (spec 10.16): `place(name)` on a page, `seat()` with the seats add-on and
  `ladder()` with the ladder add-on. In test mode it also has `internal` (internal).
- The host's mute (experimental, added for 2.0.0-next.2): the option `muted: true` on every mount (and `play()`)
  starts the piece silent; `host.mute(on)` silences it at once, or lets it sound again. Sound plays only when neither
  the host nor the person muted it: `mute(false)` never unmutes a person's own mute. `mute` does nothing on a piece
  without sound and never throws for `true` or `false`, so a host can call it on every mount. It changes no state and
  nothing in a diary.
- The host ports `aiPort`, `pagePort` and `modulePort` come from `web/mount-web.mjs` too (`@hypersvg/core/mount`).
  They are experimental.
- Added after 2.0.0-next.2 (experimental unless marked): `colors(set)` gives new host colours while it plays, checked
  role by role and applied in place, and returns `{roles, dropped}` (7.7.1; a refused set keeps the earlier colours and
  adds `refused: true`; `null` once stopped); `bounds()` gives the visible drawn art's box on a page (`null` once
  stopped); the option `controls: 'pointer-only'` gives the drawn controls no tab stop. `hsvg.changed` comes at most
  once a frame per input on a page, with `held: true` during a person's drag, and `hsvg.settled` `{name, value}` once at
  the release (or a moment after the last key); each output event is heard at most 30 times a second (10.6). These
  three need the page part for dragged controls (`web/drag-web.mjs`), loaded only with a slider, dial or drag item. The
  HyperSVG mounts add `check(asset)` (the mount's checks without placing it; it always resolves), the `loading: 'lazy'`
  option, the viewBox's proportions for a box with no height, and skip an undeclared start input (`mount` and
  `mountAsync` warn `W-HOST-INPUT-UNKNOWN`; stable). The option `facing: 'left'` (and the element's `facing` attribute)
  draws the art mirrored, text readable, the pointer, a slider's arrow keys and a group of options as the screen
  shows (a dial's keys keep their meaning); `facing(side)` turns it live
  (`web/facing-web.mjs`). `restart(inputs)` starts a new run as a new mount with those inputs would
  (`src/restart-inputs.mjs`); `restart()` with none is stable, as before. On a mount of a package or a HyperSVG (not a
  packed page), `still(options)` gives the first paint as plain SVG and `describe()` the asset's name, size, inputs,
  outputs and roles; `stillOf(asset, options)` and `describe(asset)` from `web/asset-web.mjs` do the same with no page
  (`src/still.mjs`, `src/still-asset.mjs`).

### Stable, experimental and internal

Spec 10.16 lists what a host may build on for all of 2.x (stable), what may still change in a minor version
(experimental) and what is not for outside code (internal), for every entry, option, host call, element attribute,
event, built-in output, move source, command and packed page global. `tests/api1-stable.test.mjs` fails when a
stable name is removed or renamed. The entry modules' header comments mark their experimental and internal exports.

### Frame link

A host can show a packed page in a sandboxed iframe and still use the host API. The two windows talk by
`postMessage` (10.6). Every packed page carries the page side (`web/frame-link.mjs`). The host page uses
`connectFrame` from `web/frame-host.mjs`, which is not part of a packed page.

```js
import { connectFrame } from './engine/v2/web/frame-host.mjs';

const iframe = document.createElement('iframe');
iframe.setAttribute('sandbox', 'allow-scripts');   // no allow-same-origin
const link = connectFrame(iframe);                 // makes a random channel token, sends hello
iframe.srcdoc = packedHtml;                        // or iframe.src = 'ad.html'
document.body.append(iframe);
await link.ready;                                  // the page answered: {v: 1}
await link.set('musicVolume', 0.2);
const score = await link.read('score');
const off = await link.on('entered', ({ name, detail }) => { ... });
const step = await link.emit('start');             // the step's result {name, payload, outputs}
link.close();
```

- Every call returns a promise. A refused call rejects with an `Error` that carries the page's `code`.
- The calls are `set`, `emit`, `read`, `on`, `off`, `pause`, `resume`, `restart`, `scene`, `seat`, `clearStorage`,
  `setPartition` and `ladder`. Any other call is refused with `E-HOST-CALL`. `seat` and `ladder` are experimental.
- `emit` resolves once the trigger's step is over and its clips have ended, with the step's result, as the host API's
  `emit` does.
- The page takes the first `hello` from its parent window only. Every later message must carry the same token and
  come from the parent. Anything else is dropped with no reply.
- A message over 64 KiB is refused with `E-RANGE`.
- The page's `window.hsvg` stays out of reach: the frame is cross-origin to the host.
- `destroy` inside the page, or the page closing, ends the link.
- Test: `node engine/v2/tests/browser/frame-link-browser.mjs` (fast page-side tests: `tests/x5-frame-link.test.mjs`).

## Files a host copies for the module player

A host that serves the module player (`web/asset-web.mjs`, not a one-file build) copies exactly these files, at
these paths: `node engine/v2/tools/module-list.mjs --core engine/v2/web/asset-web.mjs` prints them. The tool follows
static imports and relative dynamic imports to the end; `--core` reads `src/capabilities/all.mjs` as the empty module
the core ships. A test fails when this list and the tool differ. The core schemas (`spec/2.0/schemas/core/`) and the
add-ons (`engine/v2/web/addons/`) are fetched as data, not loaded as modules, so they are not in the list.

```text
engine/v2/schema/check-document.mjs
engine/v2/schema/drafts.mjs
engine/v2/schema/drawing-check.mjs
engine/v2/schema/json-strict.mjs
engine/v2/schema/validate.mjs
engine/v2/schema/xml.mjs
engine/v2/src/addons.mjs
engine/v2/src/asset-safety.mjs
engine/v2/src/asset.mjs
engine/v2/src/binding-words.mjs
engine/v2/src/capabilities.mjs
engine/v2/src/capabilities/all.mjs
engine/v2/src/control-move.mjs
engine/v2/src/drawing.mjs
engine/v2/src/ends.mjs
engine/v2/src/entry-key.mjs
engine/v2/src/error-detail.mjs
engine/v2/src/fit.mjs
engine/v2/src/formula.mjs
engine/v2/src/grants-asked.mjs
engine/v2/src/host-colors.mjs
engine/v2/src/host-profile.mjs
engine/v2/src/host-words.mjs
engine/v2/src/host.mjs
engine/v2/src/idle-loops.mjs
engine/v2/src/integrity.mjs
engine/v2/src/kit.mjs
engine/v2/src/layout.mjs
engine/v2/src/limits-runtime.mjs
engine/v2/src/limits.mjs
engine/v2/src/load-asset.mjs
engine/v2/src/load-checks.mjs
engine/v2/src/load.mjs
engine/v2/src/logic-core.mjs
engine/v2/src/marks.mjs
engine/v2/src/members.mjs
engine/v2/src/min-player.mjs
engine/v2/src/mixer.mjs
engine/v2/src/on-demand.mjs
engine/v2/src/paint-channels.mjs
engine/v2/src/physics.mjs
engine/v2/src/read.mjs
engine/v2/src/repack.mjs
engine/v2/src/restart-inputs.mjs
engine/v2/src/route.mjs
engine/v2/src/runtime.mjs
engine/v2/src/sleep.mjs
engine/v2/src/still-asset.mjs
engine/v2/src/still.mjs
engine/v2/src/storage.mjs
engine/v2/src/story.mjs
engine/v2/src/svg-limits.mjs
engine/v2/src/tiers.mjs
engine/v2/src/transform.mjs
engine/v2/src/version.mjs
engine/v2/web/aspect-web.mjs
engine/v2/web/asset-lean.mjs
engine/v2/web/asset-schemas.mjs
engine/v2/web/asset-web.mjs
engine/v2/web/audio-web.mjs
engine/v2/web/controls-web.mjs
engine/v2/web/drag-web.mjs
engine/v2/web/facing-web.mjs
engine/v2/web/idle-web.mjs
engine/v2/web/input-web.mjs
engine/v2/web/lazy-web.mjs
engine/v2/web/logic-port.mjs
engine/v2/web/mount-checked.mjs
engine/v2/web/on-demand-web.mjs
engine/v2/web/place-web.mjs
engine/v2/web/player-web.mjs
```

## How the engine is built

The engine has three layers. Each lives in its own files.

| Layer | Does | Files |
|---|---|---|
| **Checker** | Proves what it can from the files before anything plays: the schemas, the drawing rules, the format's limits and every rule family. The packer runs it; a packed page carries none of it (D19) | `schema/`, `check/`, `src/load.mjs` |
| **Logic** | Keeps the values, evaluates formulas, runs reactions and machines, and follows the story | `src/runtime.mjs`, `src/formula.mjs`, `src/story.mjs`, `src/storage.mjs`, `src/limits.mjs`, `src/limits-runtime.mjs`, `src/tiers.mjs`, `src/capabilities.mjs` |
| **Presentation** | Builds the drawing's tree, applies bindings, clips and the theme, and hears presses and keys. In a page it mirrors the tree to real SVG and adds sound, focus and the accessible structure | `src/drawing.mjs` and its helpers (`fit`, `route`, `marks`, `physics`), `web/` |

- Nothing in `src/` touches the page: it uses no `document` and no `window`. Only `web/` does.
- **The logic-only entry**, `src/logic.mjs` (the package's `./logic`, added after `2.0.0-next.0`), plays a checked
  experience with no page. It takes the moves a page's move hook heard and gives the state fingerprint (9.6, 9.6.1).
  It checks a package before playing it, so it loads the checker too.
- The logic shares two small helpers with the drawing, and neither imports anything: `src/transform.mjs` (SVG
  transforms, for the art-size limits) and `src/layout.mjs` (size ranges, for content tiers). A fast test,
  `tests/layers.test.mjs`, fails if the logic ever reaches the drawing or the page.
- The presentation reads the logic's values and sends it the presses and keys it hears. It reaches a drawing only by
  part names and declared sizes (1.6).
- The player's reader, `src/read.mjs`, parses files without checking them, so a packed page needs no checker.
- `web/player-web.mjs` joins the logic and the presentation in a page; `web/mount-web.mjs` and `web/asset-web.mjs`
  add the host's doors (10.6, 10.14).

## What is in it

| Folder or file | Does |
|---|---|
| `schema/` | The schema tools: `load.mjs` (reads `spec/2.0/schemas`), `validate.mjs` (the JSON Schema subset), `json-strict.mjs` (the strict JSON reader), `check-document.mjs` (headers, keys, types and bounds of a document), `drafts.mjs` (grammar that is a 2.1 draft, refused with `E-DRAFT`), `xml.mjs` (the XML reader), `drawing-check.mjs` (the drawing rules) |
| `src/read.mjs` | The player's reader (stage 1): parses 2.0 files, words and data tables. It checks nothing and reads no kit, so a packed page carries no checker (D19) |
| `src/load.mjs` | Reads and checks 2.0 files against the schemas, with the limits the experience raises, and kits: it passes the schema and drawing checkers and the kit loader to `read.mjs`. The dev player, `mount` and the tools use it |
| `src/kit.mjs` | Turns a kit experience into the form the player plays (4.8, 4.9). The dev player loads it; the packer flattens a kit experience with it (`flattenKit`), so a packed page carries no kit loader |
| `src/limits.mjs`, `src/limits-runtime.mjs` | The format limits, raised limits and admission (9.8.1). `limits.mjs` is generated |
| `src/runtime.mjs`, `src/formula.mjs` | Values, formulas, reactions, machines, actions, steps that roll back (stage 2) |
| `src/story.mjs` | Scenes, links, timed links, visits, chapters (stage 3) |
| `src/sleep.mjs` | Sleep (experimental): what is scheduled next (`nextDue`) and the frames a sleeping page catches up (`framesSince`) |
| `src/idle-loops.mjs` | Idle loops (6.7): which looping clips the browser may play, and their keyframes; no DOM |
| `src/control-move.mjs` | A slider's handle and a dial's part move by themselves from the value (5.11), unless the author writes that channel; the checker uses the same rules. It comes with `web/idle-web.mjs` |
| `src/logic.mjs` | The logic-only entry (9.6, added after `2.0.0-next.0`): plays a checked experience with no page, feeds it the moves a page's move hook heard, and gives the state fingerprint (9.6.1); it checks a package, then plays it with `src/logic-core.mjs`. Also exports `readAsset` and `VERSION` (experimental, added for `2.0.0-next.2`) |
| `src/logic-core.mjs` | The logic core (added for `2.0.0-next.2`): `logic()` for an experience already read, and the state fingerprint; no checker in its imports (`tests/n15c-logic-port.test.mjs`) |
| `src/drawing.mjs` | Frames, uses, bindings, clips, variants, the theme (stage 4) |
| `src/layout.mjs`, `src/fit.mjs` | Which layout applies (7.4), and text fitting (7.6) |
| `src/plan.mjs` | The layout-plan solver (7.5). The core never imports it; the packer bakes plans with it, and the `fit` add-on solves them while playing |
| `src/tiers.mjs` | Content tiers (7.9) and the give-way rules' step tables and step order (8.4): the core's part. The drawing chooses each block's tier and wording; a baked page shows the packer's ladder result |
| `src/ladder.mjs` | The give-way ladder (8.4) and its text steps, as plain functions. The packer runs it when it bakes; the `ladder` add-on runs it while playing |
| `src/storage.mjs` | Saved and session values, saved knobs and the story's memory (5.1.2, 3.8) |
| `src/host.mjs`, `src/host-profile.mjs` | The host API (10.6), the add-ons' host ports, and the host profile (A10.1) |
| `src/mixer.mjs` | Sound and music (6.10) |
| `src/words.mjs` | The one word splitter (a bundled subset of UAX #29), shared by the add-ons that count words |
| `src/capabilities.mjs` | The capability registry, the doors and the generated `OWNED_FIELDS` |
| `src/capabilities/all.mjs` | Empty in the base: the official add-ons (`ai`, `effects`, `fit`, `ladder`, `lines`, `live-data`, `media`, `motion`, `page`, `physics`, `rich-text`, `seats`, `snapshot`, `synth`, `widgets`) come with the add-ons release, each with its module, page and tests |
| `check/seats.mjs`, `check/media.mjs`, `check/page.mjs`, `check/live.mjs` | The checks of the `seats`, `media`, `page` and `live-data` add-ons, run on files that name them |
| `src/modules.mjs`, `modules/`, `check/modules.mjs` | Logic modules (10.7): the `call` action, step and time budgets, the host's module port and the reviewed lock |
| `src/physics.mjs` | Motion ranges of drawn parts (6.2.1), which the core and the add-ons read |
| `src/transform.mjs` | SVG transforms as matrices (`parseTransform`), shared by the drawing and the logic's art-size limits; it imports nothing |
| `web/player-web.mjs` | The player in a page: `boot()` for test and packed pages, `play()` |
| `web/mount-web.mjs` | `mount()` for hosts (10.6): checks the package, then plays it |
| `web/asset-web.mjs` | HyperSVGs in a page (D45, 10.14): `mount(element, assetSvg, inputs)`, the `<hypersvg-asset>` element, `inputs()`; one player for many assets. Not in the core bundle |
| `web/asset-lean.mjs` | The lean entry (D56, added after 2.0.0-next.0), the package's `./asset-lean` (D58): the `<hypersvg-asset>` element and `mountAsync` with `integrity`; loads the checker and schemas only for a file placed without integrity; with `fullPlayer` (experimental), or by default in the lean one-file player, that file is checked by the full one-file player, fetched once per page |
| `web/logic-port.mjs` | `logicPort` (internal, added for `2.0.0-next.2`): a page player's logic-only engine for the replay recorder, frozen; `loadTrusted(files)` reads a file as the lean mount does. `asset-lean.mjs`, `asset-web.mjs` and the one-file players export it |
| `src/asset.mjs` | The HyperSVG file: write it, read it and check its record and digests (shared by the packer, `unpack` and the page) |
| `src/min-player.mjs` | The minimum player of a HyperSVG (10.15): the one table of what came in which player, versions compared by semantic versioning, and `minPlayerOf(files)` for the packer |
| `src/asset-safety.mjs` | The safety pass for a HyperSVG (D56): no script, foreign content, event handler or outside address; needs no schemas |
| `src/integrity.mjs` | A HyperSVG's integrity value (`sha256-<base64>`, D56): parse, hash and compare |
| `src/members.mjs` | A package's member rules (10.8) and a plain SHA-256, shared by the checker and `mount` |
| `web/input-web.mjs` | Controls by pointer and keyboard, roles, tab stops, names, focus (5.11, 10.3) |
| `web/audio-web.mjs` | Sound in a page |
| `web/idle-web.mjs` | Idle loops in a page: plays them with Web Animations, in step with the engine's clock. It also moves a slider's handle and a dial's part (`src/control-move.mjs`). A page carries it only when a clip may run as an idle loop, or it has a slider or dial |
| `web/drag-web.mjs` | Sliders, dials and drag items a person drags (added for 2.0 final): calmer host events and the pointer under scaled pages. A page carries it only when its experience has one |
| `web/packed-entry.mjs` | The packed page's entry |
| `web/export-web.mjs` | A studio's "save changes" export: the edited input values as a change draft for `change.mjs make` |
| `check/` | The checker (10.12): one module per rule family, listed in `check/index.mjs`. Every code is in `spec/2.0/errors.json` |
| `tools/` | `check.mjs`, `pack.mjs` (10.8, 10.9), `preview.mjs` (every size side by side), `change.mjs` (change requests), `previous-kit.mjs` (the kit before a version change), `make-limits.mjs`, `make-owned.mjs`, `make-renames.mjs`, `unpack.mjs` (a HyperSVG back into its folder, D45), `strip.mjs` (the production build's comment stripper), `test.mjs` and `test/` (one test for any experience: checker, Node walk, browser measures) |
| `tools/change/` | Change requests (9.10, A9.2): `request.mjs` (shape, replay, value checks shared by edit and play), `targets.mjs` (reach: inputs, `@<tag>`, waivers, reviews, kit pins, pointers), `rights.mjs` (the rights table, A9.1), `rules.mjs` (rules on the copy), `apply.mjs` (the eight checks and the receipt), `play.mjs` (play-time requests to a running player), `make.mjs`, `folder.mjs` (the copy in memory and digests, A9.3) |
| `tests/` | `run.mjs` and the `*.test.mjs` files (fast); `browser/` (one at a time); `bench/` |

## What is built

The one status table of 2.0 is in [`spec/2.0/README.md`](../../spec/2.0/README.md#status): what is built, built in
part, not built, experimental and a 2.1 draft, each with its evidence. A fast test (`tests/x5-status.test.mjs`)
keeps it true.

## Parity with the old engine

The authors compared this engine with the 0.1 player (`parity.mjs`, A13.3 rule 9): the same presses and time, scene
by scene. That comparison and its report stay with the authors, since 0.1 files were never public.

## Play-time rules worth knowing

- **Needs** are the union of the needs of the experience, its scenes, its shell and its blocks (10.11).
- **Computed values** (5.2, `src/runtime.mjs` `computed()`): each result is kept with the names it read and their
  values, and worked out again only when one of them changes. One that reads a name that changes with no write (`now`,
  `elapsed`, `uses`, `spoken`, `chapter`, `event`) is not kept: it is worked out at every read. A loop is `E-CYCLE`,
  from the checker and at play. Example: `docs/guide/examples/charger/` (`chargeMs`, read by a timer and a text
  binding).
- **Nested machine states** (5.14): an event is looked up in the active leaf state, then in each state around it.
  A transition exits from the leaf up to the common parent, cancelling each exited state's timers before its `exit`
  list, then enters parent first, down to each `initial` child. `active(id)` is true for the leaf and every state
  around it. Example: the charger's `power` machine.
- **Sliders a host listens to** (5.11, 10.6): a drag writes the value only when it moves to a new one: the nearest of
  `positions` stops, else the knob's `minimum` plus a whole number of `step`s, else a round number (at least 100 between
  the bounds). The page hears `hsvg.changed` at most once a frame for each knob, with the last value. `positions` or
  `step` is how an asset keeps a drag to a few events.
- **Handles that move by themselves** (5.11, added after 2.0.0-next.2, `src/binding-words.mjs`): a slider's handle
  and a dial's part are placed from the value at `start + (v - min) / (max - min) * span`, unless a binding of the
  block writes that channel of the part or its leader, or a clip track does on a slider. An author's writer wins; one
  that does not read the value is `W-CONTROL-STILL`. A clip track on a dial's `rotate` is `E-WRITER`.
- **Slider keys** (5.11, added after 2.0.0-next.2, `web/drag-web.mjs` `keyStep`): Up and Down move toward the
  value's maximum and minimum. On a slider whose handle travels across the screen, Left and Right follow the handle,
  so on one drawn backwards Right lowers the value. An upright slider and a dial keep Right with Up.
- **`emit` waits for clips** (10.6, added after 2.0.0-next.2): it resolves when every clip its step started has
  ended, not for a clip that loops for ever, timers or later steps. If the player stops first it rejects: with the
  fault's code after a fault, with `E-HOST-CLOSED` on `stop` and `destroy`. A `restart` (also `clearStorage`,
  `setPartition`) ends the step's clips, so it resolves.
- **The minimum player** (10.15, added after 2.0.0-next.2, `src/min-player.mjs`): the packer writes `minPlayer` in the
  record when the documents use something newer than 2.0.0-next.2 (such as `remap`). A player compares it with the
  level it plays (`PLAYER`), not its version name, so this tree plays the files it packs. A file too new for it is
  `E-ASSET` with both versions named, before any other key of the record is read. A player of 2.0.0-next.2 or before
  knows no `minPlayer` and refuses the file as a record key it does not read (`E-ASSET`). With `integrity`, the bytes are
  checked first (`E-ASSET-INTEGRITY`). The record may sit beside other tools' items in its `<metadata>`.
- **Text, not an address** (10.14): `mount` in `web/asset-web.mjs` takes the HyperSVG's text; `mountAsync` takes
  the text, a `Uint8Array` or an `ArrayBuffer`. The element reads `src` with `fetch`, so a `blob:` address works
  like any other.
- **Drawings** (2.11, 2.12): no `<style>` element; a `style` attribute holds plain declarations only
  (`E-SVG-UNSAFE`, from the checker and from `src/asset-safety.mjs` before a HyperSVG plays). Slot names
  (`data-hsvg-slot`) follow the id grammar, lower case with dashes (`E-MARK-VALUE`).
- **Bindings keep their results** (9.2, added after 2.0.0-next.2, `src/runtime.mjs` `bound()`): a binding's result is
  kept per mounted block with the names it read, and used again while each reads the same. The compute phase and the
  paint share it, so a change works a binding out once, and only when a name it read changed. A kept result costs no
  steps of the bindings' budget. Reads that change with no write (`now`, `elapsed`, `uses`, `spoken`, `chapter`,
  `event`) make it worked out each time, as for computed values.
- **Idle loops by the browser** (6.7, added after 2.0.0-next.2, `src/idle-loops.mjs`, `web/idle-web.mjs`): a clip
  that loops, has no markers, and whose tracks move, rotate, skew, scale or fade parts with number keys (no formula,
  no scale below 0; on one part, the tracks of one property share key times and easings) is played with
  `Element.animate`, on the engine's time. Reduced motion, `stop` with keep, a replacing clip, and a page without
  `Element.animate` keep the script path. The code is a page part, as sound: a packed page carries it, and a HyperSVG
  page loads it, only when a document has such a clip, a slider or a dial (`src/on-demand.mjs` `usesMotionPart`; the
  same part moves a slider's handle and a dial's part, `src/control-move.mjs`).
- **Many copies, one check** (10.14, added after 2.0.0-next.2): `web/asset-lean.mjs` reads each HyperSVG text once
  per page (`readOnce`), and `web/mount-checked.mjs` checks each package's bytes once per schemas object; later copies
  take a copy of the checked result. A HyperSVG copy placed with other start inputs or another theme makes another
  package, so it is checked again. Refusals are not kept.
- **Zoomed and scaled pages** (5.11, added after 2.0.0-next.2, `web/drag-web.mjs` `screenFix`): sliders, dials and
  drag items measure the drawing against a probe box, so CSS `zoom` and `transform: scale()` around the player are
  allowed for. The old non-standard `zoom` (Safari today, Chromium before 128) and a CSS rotation the browser leaves out
  of `getScreenCTM` are not.
- **Names:** a role-prefixed field such as `action.text` is one name, in the engine as in the checker (5.3.1).
- **At mount**, every value's and input's `initial` must fit its type and bounds, else the mount faults (5.1, 5.3).
- **`changed:`** is queued only when a value, knob or setting differs (9.2 step 4).
- **Snap** (5.11): an accepted drop of a `snap` drag rests in the same step as the drop.
- **Repeated uses** (4.5) follow a changed list: kept keys keep their uses, new keys mount, gone keys leave after
  their exit lists. Duplicate keys are `E-ID-DUPLICATE`.
- **Focus** (5.11): after a scene change, focus is on the new scene's first control.
- **Sleep** (`play()` option `sleep`, experimental, off by default): with nothing scheduled and nothing moving, the
  page asks for no frames. A timer set for the next deadline, input, `set`, `emit`, any host call, a size or
  visibility change wakes it; it first runs the frames it missed, so every deadline and output keeps its engine time.
  Off the screen, nothing is drawn and the engine runs on; the current state is drawn when the piece comes back.
  `node engine/v2/tests/run.mjs sleep` and `tests/browser/sleep-browser.mjs` prove both.
- **Resizable slots** (6.8 `scale` as `box`, 5.10): a `scale` binding as `box` gives a `<rect>` slot or fit box a
  size about its anchor; what is placed in it chooses its frame and layout again, with every value kept. A slider
  handle can write the values.
- **Picking by input** (7.1): an axis with `select: "input"` follows its value at once (shape, layout, content, language,
  theme). A pick outside the axis's options stops with `E-AXIS-INPUT`.
- **True size** (7.3): a booted page made only in exact sizes shows the size nearest the window at one unit per CSS
  pixel, centred, never scaled up. A page in a frame, or mounted by a host, fills its slot.
- **A resize** (7.3, 7.4) keeps each block's current layout while it applies and fits unreduced. A use whose kept
  layout takes give-way steps, or whose text comes out incomplete, chooses again in list order, as a fresh load at
  that size does (`web/player-web.mjs` `learnFits`).
- **Outputs** (10.6, 5.16): in a dev or `--test` page, `window.hsvg.player.on(name, fn)` hears what the host API's `on`
  hears; in a published page, `window.hsvg.on(name, fn)` is the host API's `on`.
- **Layout plans** (7.5): a block that solves while playing solves when its frame mounts, before its uses mount, and
  again when its space changes. Parts move by a translate and a scale on their transform; a use's `<rect>` slot takes
  the solved box; a cropped or covering item sits in a group clipped to its box. A plan-only layout grows the block's
  viewBox to the space (7.4). Without the solver, a plan-only layout shows the nearest baked frame by aspect.

## Testing a 2.0 experience in one command

`engine/v2/tools/test.mjs` tests an experience folder, or a packed page, in one go:

```sh
node engine/v2/tools/test.mjs <experience folder | page.html> [--out <dir>] [--quick] [--speed] [--browsers all]
node engine/v2/tools/test.mjs --all [--only <part>] [--quick] [--baseline <dir> | --compare <dir>]
```

- It runs the checker, then plays the experience in the Node player: every scene it can reach, every control used.
- It packs the folder with the test hooks and opens it from `file:` in Chromium, wide (1280 x 800) and phone
  (390 x 844, touch). In each scene it measures text sizes, hit areas, names and values, radio groups, image
  containers, Tab order and focus marks, keys, clicks and taps, dialogs, reduced motion and fitted text.
- `--speed` runs each scene 5 s with the CPU 4x slower and a slider in use. `--browsers all` repeats the pass in
  Firefox and WebKit and lists differences against Chromium.
- Each finding is one line with a code (`T-TEXT-SMALL`, `T-HIT-SMALL`, ...). The report (`<name>.report.json`) and
  a JPEG per scene and layout go to `--out`. It exits 0 when there is no error.
- Playwright is a test tool only: set `PW_PATH` to a folder holding `node_modules/playwright`. Without it the Node
  part runs and the tool says so. Browsers run one at a time.
- A page packed without `--test` is tested through a copy with its hooks turned on. The page itself is not changed.
- The checker runs with `--review` here: W-NAME-HIDES-LABEL (a name without the visible words), W-TEXT-SMALL (text
  under the floor where a layout's scale is known), and, added after 2.0.0-next.2, W-MOTION-BOUNDS (a range that
  carries a part past the stage), W-BLUR-MOVING (a blur on a moving part) and W-IDLE-JUMP (a looping entry clip that
  starts away from the drawing).
- Fast tests: `node engine/v2/tests/run.mjs t1-`. Browser test: `node engine/v2/tests/browser/t1-test-browser.mjs`.
