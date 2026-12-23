# First Chair

An unofficial lesson-a-day study app for ski instructor certification, based on the 26/27 PSIA-RM Alpine Curriculum Guide. Plain HTML, CSS and JavaScript with no build step.

- **Run:** `python3 -m http.server 8091`, then open http://localhost:8091
- **Test:** `node tests/run-tests.js`
- **Release:** update the version in `js/engine.js`, `sw.js` and `CHANGELOG.md` together.

`content/levels.js`, `level2.js` and `other-levels.js` are copies from Fall Line. Edit them there, then run `tools/sync-content.sh`. `content/extras.js` belongs to this app. Add new items at the end of a list, because saved progress is tied to position.
