# Deferred actions

Irreversible steps that `docs/specs/IMPROVEMENT_SPEC_2026-09-11.md` calls for
but that were deliberately **not** carried out ("stage, don't destroy").
Everything reversible is already done. Run these yourself once the checks
pass.

Starting state (2026-09-13): branch `graphics-specs-21-50`. `origin`
(`github.com/jfharney77/zelda`) exists, but `git ls-remote origin` returned no
refs, so nothing appears to have been pushed yet. That matters for action 4.

---

## 1. Delete `zelda_dungeon.wav`

- **What:** remove the 6.7 MB dungeon music track from the working tree.
- **Why:** spec item 5. The file has no documented origin; `PROVENANCE.md`
  lists it as unexplained, and the filename suggests a recording of the
  original soundtrack. The game already plays an original synthesized
  chiptune when the file is missing.
- **Check first:**
  - Confirm you have no record showing it is your own synthesis or recording. If you do, write that record into `PROVENANCE.md`, change its allowlist status to `ok`, and skip this action.
  - Open `index.html` with the file moved aside and confirm the synth music plays (press M to toggle).
- **Commands:**
  ```bash
  cd ~/fable5/zelda
  mv zelda_dungeon.wav zelda_dungeon.wav.off && python3 -m http.server 8080   # play-test the fallback, then Ctrl+C
  mv zelda_dungeon.wav.off zelda_dungeon.wav && git rm zelda_dungeon.wav
  sed -i '/  zelda_dungeon.wav  /d' tools/asset-allowlist.txt
  # edit PROVENANCE.md (drop the zelda_dungeon.wav section and table row),
  # README.md "Fan work" + "Music", and CLAUDE.md mentions of the wav
  npm test && git commit -am "Remove unexplained zelda_dungeon.wav; dungeon music is synthesized"
  ```
  Leave the `new Audio('zelda_dungeon.wav')` code if you want to drop in your own recording later. `tools/smoke.mjs` treats a missing `.wav` as expected. To silence the 404 entirely, remove the track loading from `Music.initTrack()` in `index.html`.

## 2. Delete `overworld.wav`

- **What:** remove the 4.0 MB overworld music track.
- **Why:** spec item 5, same reasons as action 1.
- **Check first:**
  - Same origin check as action 1.
  - The overworld has no synthesized music fallback, only sound effects. Either accept a silent overworld or compose a synth loop first (`ROADMAP.md`, "Soundtrack").
- **Commands:**
  ```bash
  cd ~/fable5/zelda
  git rm overworld.wav
  sed -i '/  overworld.wav  /d' tools/asset-allowlist.txt
  # edit PROVENANCE.md, README.md and CLAUDE.md as in action 1
  npm test && git commit -am "Remove unexplained overworld.wav"
  ```

## 3. Delete the reference captures in `docs/reference/`

- **What:** remove `starting_screen.jpg`, `savegame.png`, `dungeon_basement.png` (screen captures of the original game) and `dungeon3d.jpg` (a third-party fan render with an artist signature).
- **Why:** spec item 5 ("no unexplained binaries remain"). `CLAUDE.md` already says they must be stripped before the repo is published. They are not our work.
- **Check first:**
  - Nothing loads them. Confirm with `grep -rn "docs/reference" --include=*.html --include=*.js .`, which should find nothing.
  - `docs/specs/BASEMENT_SPEC.md` mentions `dungeon_basement.png` as its reference. That spec has shipped, so a dangling mention is harmless.
  - Keep private copies outside the repo if you still want them for composition reference.
- **Commands:**
  ```bash
  cd ~/fable5/zelda
  mkdir -p ~/zelda-reference-private && cp docs/reference/* ~/zelda-reference-private/
  git rm -r docs/reference
  sed -i '/  docs\/reference\//d' tools/asset-allowlist.txt
  # edit PROVENANCE.md (drop the reference sections/rows) and CLAUDE.md's hard-rule paragraph
  npm test && git commit -am "Remove reference captures of copyrighted work from the tree"
  ```

## 4. Purge the six binaries from git history before the first push

- **What:** rewrite history so the files in actions 1–3 never appear in any commit.
- **Why:** deleting a file only removes it from new commits. Pushing this history would publish the captures, the fan render and the unexplained audio anyway. This goes further than the spec's wording, but its "Done when" ("no unexplained binaries remain") can't hold for a published repo otherwise.
- **Check first:**
  - Actions 1–3 are done.
  - `git ls-remote origin` still prints nothing, so there is no published history to force-push over. If it prints refs, anyone who cloned needs to re-clone after this.
  - Make a full backup: `git clone --mirror ~/fable5/zelda ~/zelda-backup.git`.
  - Every other branch (`main` included) gets rewritten too.
- **Commands** (needs `git-filter-repo`, e.g. `pip install git-filter-repo`):
  ```bash
  cd ~/fable5/zelda
  git clone --mirror . ~/zelda-backup.git
  git filter-repo --invert-paths \
    --path zelda_dungeon.wav --path overworld.wav \
    --path starting_screen.jpg --path savegame.png --path dungeon_basement.png --path dungeon3d.jpg \
    --path docs/reference/
  git remote add origin https://github.com/jfharney77/zelda.git   # filter-repo removes remotes
  git count-objects -vH                                            # size should drop by roughly 11 MB
  git log --all --stat | grep -Ei '\.(wav|png|jpe?g)' || echo "clean"
  ```

---

## Not deferred (no action needed)

- **Abandoned specs to delete:** none. All 53 feature specs shipped, 3 of them with gaps that are tracked in `ROADMAP.md`. Nothing was deleted; the specs were moved to `docs/specs/`.
- **Moves inside the project:** the spec and reference-image moves into `docs/` were plain `git mv` renames with every reference updated, so they were done directly.
