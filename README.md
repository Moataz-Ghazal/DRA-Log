# DRA Trial Log

Web app for the DRA trial on the two SUMED pipelines. It runs on GitHub Pages from the `main` branch and keeps its data in Supabase. This is the main log; the Claude artifact of the same name is an archive.

| File | Holds |
|---|---|
| `index.html` | Log, charts, results, inventory, set-up |
| `dra-planner.js`, `testplan.html` | DRA Planner and Test Plan tabs |
| `config.js` | Supabase address and public key. The key is meant to be public; the database rules protect the data |
| `vendor/` | Supabase, Chart.js and SheetJS, served from here so that no outside site can change them |
| `sw.js` | Offline copy. Raise the number in `CACHE` with every release |

## Database scripts, in this order

`supabase-setup.sql`, `supabase-roles.sql` (put the owner's email in first), `supabase-access-levels.sql`, `supabase-planner.sql`, `supabase-inventory.sql`, `supabase-security.sql`. After running an earlier script again, run all the later ones too. Then run `supabase-check.sql`: it changes nothing and lists anything that is not as it should be.

## Two pipelines

DRA moved between skid tanks is saved with the tank levels (`transfers`, from `a` to `b`). It changes levels and, between stations, stock, but never consumption.

Entries, tank levels, skid readings and test periods carry `line` "1" or "2". Older records without it belong to the line in `oldline` of the set-up. The Test Plan follows the line named in each test period. Stock at each station is shared by both lines.

## Backup

Set-up, Export backup (.json) saves everything; Import backup restores it. Never put a backup, a password or the `service_role` key in this public repository.
