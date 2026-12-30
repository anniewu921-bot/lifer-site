# Lifer collection

A wildlife life list for the iNaturalist user `anniewu921`. It loads public observations from iNaturalist each time you open it, so there is nothing to update by hand.

## Put it online

1. On GitHub, create a new public repository, for example `lifers`.
2. Choose **Add file > Upload files** and drag in `index.html`, `style.css`, `app.js`, `counties.js` and `README.md`. Upload the files themselves, not the folder or the zip.
3. Choose **Commit changes**.
4. Open **Settings > Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main** and folder to **/ (root)**, then **Save**.
5. After a minute or two the page is at `https://YOUR-GITHUB-NAME.github.io/lifers/`.

If you open `index.html` straight from your computer, the background map may stay blank. It is meant to run from the web address.

## What it counts

- **Confirmed lifer**: a species with at least one research-grade observation. Subspecies count towards their species.
- **Need ID**: a species with no research-grade observation. Shown with the yellow dashed square and kept out of the confirmed count.
- **Taiwan checklist**: species with a research-grade record in Taiwan on iNaturalist. This is not an official checklist.
- **Left out in Taiwan**: introduced and invasive species and escaped pets. The list is `EXCLUDE` near the top of `app.js`: 274 species, mostly those that TaiCOL (臺灣物種名錄, checked December 2026) calls invasive, naturalized or captive. It is a fixed list, so newly arrived species need adding by hand. Delete a name to show that species again.
- **Left out everywhere**: plants, fungi, humans, casual records, and animals outside the listed groups, such as sea stars, corals and worms.
- Months and places come from other people's research-grade records. iNaturalist blurs the location of some sensitive species. Those stay blurred here, and only the county is shown.

## Good to know

- The first visit takes longest: about one request per second, 200 observations each. Later visits only fetch what changed.
- Your "Yes, I have" and "Not yet" answers are saved in the browser you used. They do not move to another device, and clearing site data removes them.
- After you upload a new version, reload the page once. If you edit `app.js` or `style.css`, also raise the `?v=` number in `index.html` so browsers fetch the new file.
- To change the username, map radius or animal groups, edit the top of `app.js`.

## Credits

Data and photos: [iNaturalist](https://www.inaturalist.org) and its contributors. Native and introduced status: [TaiCOL](https://taicol.tw). Maps: OpenStreetMap contributors and 內政部國土測繪中心. County outlines: [taiwan-atlas](https://github.com/dkaoster/taiwan-atlas) (MIT), from the Ministry of the Interior. Map code: Leaflet and Leaflet.markercluster. Typeface: Alegreya Sans.
