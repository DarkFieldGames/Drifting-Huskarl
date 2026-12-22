# Drifting Huskarl: original Lua browser port

This is DarkFieldGames' original 2011 Ludum Dare 22 survival game, running its original Lua in a compiled Lua VM with Canvas2D rendering. WebGL is not required. It preserves the original procedural ship, food, oxygen, pressure, power, doors, computers, and helm objective. It is not the later JavaScript prototype.

Click **New Game**, then use the **arrow keys** to move and interact with adjacent objects. The survival simulation starts with the first keypress. Restore enough power to reactivate the helm. Following a death, press any key to generate another ship. The page's **Restart** button returns to the original title screen. Click the game to focus it if the keys do not respond.

## Source and license

- Original released archive: [driftinghuskarl_webbish.love](https://darkfieldgames.com/files/driftinghuskarl_webbish.love).
- Original archive SHA-256: `54b6a466a11deeb6015d8dc5c669e57ab0e2c765f3c2f77e76151a71fd93db52`.
- Checked against original repository commit `299fefbeff94a57b1a0facd038c48f650c4ab508`; `main.lua` and `conf.lua` are byte-identical to that release.
- The complete browser game and editable Lua source are packed in `game.love`. A `.love` file is a ZIP archive. Original `main.lua` and `conf.lua` remain byte-for-byte in `legacy/`; all other original files retain their names, including the original artwork and `DocSteppe.mp3` music.
- Original game code is distributed under [GNU GPL v3](LICENSE), as supplied in the original repository. Preserve the original asset attribution when redistributing.

The [Canvas2D platform adapter](canvas-runtime.js) implements only the original LÖVE 0.7 graphics, input and audio calls. It loads the untouched `legacy/main.lua`, `map7.lua` and `bucketfill.lua` directly from the archive. Lua owns all ship generation, movement, resources, object interactions, death, victory and retry. Compatibility aliases restore Lua 5.1's `table.getn` and `math.pow` in Lua 5.4. There is no JavaScript gameplay reimplementation.

The [source/](source/) folder retains the small LÖVE 11 adapters used by the downloadable `.love` package; the Canvas2D browser path uses the original legacy entry instead. The page adds responsive sizing, focus, loading status, and a reload button. No game data is sent to a service. A separate [loader adapter](loader.js) reports archive, VM, or script failures with a Retry action. It sends `dfg-game-error` and `dfg-game-ready` messages to the same-origin parent; readiness follows the first successfully drawn frame.

## Rebuild

From the repository root, run `make web` or `python3 web_build/build.py`. It packs the files in this repository into `game.love`, and always produces the same file from the same input. Play it with `python3 play_local.py`. Opening `index.html` directly is unsupported.

## Browser runtime

- [Wasmoon 1.16.0](https://github.com/ceifa/wasmoon) embeds the official Lua VM compiled to WebAssembly. [Wasmoon MIT license](vendor/wasmoon-LICENSE), [Lua MIT license](vendor/lua-LICENSE).
- [fflate 0.8.2](https://github.com/101arrowz/fflate) reads the original ZIP source archive. [MIT license](vendor/fflate-LICENSE).
- Both distributions are vendored without changes. Versions, npm archive hashes and individual file hashes are recorded in `provenance.json`.

The game uses `canvas.getContext('2d')` exclusively. WebAssembly is used only to execute Lua; neither WebGL nor a GPU context is needed. The browser tests explicitly disable WebGL and WebGL2 and verify both contexts return `null` while the original game renders and runs. Serve ordinary HTTP without cross-origin isolation headers. Audio autoplay may wait until the first click. Removing the iframe stops the game; `pagehide` also stops music and releases the VM and asset URLs.
