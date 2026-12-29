# DRA Trial Log, Claude artifact version

The files of the DRA Trial Log artifact on claude.ai. The app in the root of this repository is a separate version with its own database; it does not use these files.

| File | Holds |
|---|---|
| `index.html` | The whole app: log, charts, results, inventory, set-up |
| `dra-planner.js` | DRA Planner tab |
| `testplan.html` | Test Plan tab |
| `icons/icon-192.png` | Logo |

## Running it

The page keeps its data through `claude.use("db")`, which exists only inside claude.ai. Opened from disk or GitHub Pages it cannot load or save the log. To put changes live, ask Claude to update the artifact with these files.

No trial data is stored here. Use Set-up, Export backup in the artifact for a copy of the data.

## Two pipelines

- Entries carry `line: "1"` or `"2"`. Records without a line belong to Line 2.
- `config/skid-YYYY-MM-DD` holds tank readings: `as` and `dh` are the Line 2 skids, `as1` and `dh1` the Line 1 skids.
- `config/rates` items carry `line` in the same way.
- Stock (`stockASg`, `stockDHg`, in US gal) is one shared figure per location. Both lines draw from it.
- In the code, `LN` is the line shown, `withLine(line, fn)` runs a calculation for the other line, `stations()` works out stock, use and tank levels, and `drawSt()` draws the skids and totals.
