# KoHs Bedrock, the website

A static site: open `index.html` through any web server. Written in English, with Spanish behind the button.

| File | What it is |
| --- | --- |
| `index.html`, `js/home.js` | The front page: the crystal, how to install it, the modules, the mods, donations |
| `api.html`, `js/api.js`, `js/apipage.js` | The whole mod API, in Rhai and in Luau |
| `js/modules.js` | The fourteen modules of the K menu and their parts, in both languages, and which have a clip; written by `tools/modules.py <client's repo>` |
| `assets/lessons/` | The clips before and after of those parts, the same ones the K menu shows |
| `js/i18n.js` | The page's words in Spanish; the English ones are in the pages |
| `samples/` | The files of the API's samples |
| `404.html` | What an old address shows (the zip was in `downloads/` until it went to a release) |

The download is a release of this repository: GitHub counts it. The mods have a website of their own, in [their repository](https://github.com/kerlycanelita/kohs-bedrock-mod-hub).

## Its pictures

Nothing is drawn by hand: each picture is what the client or the launcher draws.

`tools/pictures.py` cuts them all, and says at its top how each folder is made:

1. The menu, in both languages: the client's test `shots_of_the_windows` with `KOHS_SHOTS_ALPHA=1`, then its `tools/shots.py`.
2. The launcher, in both languages: `kohs-launcher --shot`, and its walk for the film with `--film`. Of the owner's kind, opened from a copy.
3. `pictures.py lessons`: the clips before and after, as they are in the client, and Zyme the teacher out of the launcher's sheet of her clothes.
4. The samples: `node tools/check-api.mjs <client's repo> <its test program> <folder>`, and the test of the first with `KOHS_SHOTS_MODS=<folder>`.

The download is an older launcher that updates itself: until it does, whoever opens it sees its older look, and the second step of the page says so.

`assets/img/share.jpg` is what a chat shows for a link to the site.

## Before publishing

- `tools/check-api.mjs`: every function on the page exists in both languages, and every sample runs and draws the same in both.
- `tools/pack-samples.mjs`: the mods made by the page's own button load in the client.
- In the page's console, `await import('/tools/audit.js'); audit()`: nothing said, nothing cut, out of the page or on top of something else. At 360, 768, 1280 and 1920 pixels, in both languages.
- The download stays the same from one version to the next: Windows learns to trust a file by how many people have downloaded that very one, and the launcher inside brings the newest version when it opens. `tools/download.py --count` says how many times it was downloaded and whether the button still brings the file whose SHA-256 is on the page; the same tool says when and how to change it.
- The licence server that copy asks is up (`licence-server/` in the client's repo): without it nobody can play.
