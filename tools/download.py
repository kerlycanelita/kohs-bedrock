"""The file the site hands out: the players' copy in a zip, put in a release of this repository on GitHub (which counts how many
times it is downloaded), and its SHA-256 written on the page.

    py -3 tools/download.py --count                                         how many times each one was downloaded, and whether the
                                                                            page's button still brings the file the page tells of
    py -3 tools/download.py --change <version> [folder of the players' copy]      another zip, and its SHA-256 on the page
    py -3 tools/download.py --change <version> --put                              that zip, in a release of that name: from then on it
                                                                                  is what the page's button brings

**It stays the same from one version to the next** (the owner, 2026-12-24). Windows stops a program it does not know, and it knows one
by how many people have downloaded that very file: hundreds, Microsoft says, over some weeks (learn.microsoft.com/windows/apps/
package-and-deploy/smartscreen-reputation). With a file for each version none would ever get there. The launcher inside brings the newest
one as it opens, so nobody is left behind. Another file starts from nothing: `--change` is for the day whoever opens this one cannot get
to the newest, or for a signature of an authority's.

The folder is the one the client's `tools/players-copy.py` fills («para repartir (nueva)», beside the owner's own copy). The zip
holds one folder, so that nobody opens the launcher from inside it without its DLL. Put it and push the page one after the
other: the page says the SHA-256 of what its button brings. Needs `gh`, signed in.
"""
import hashlib, json, pathlib, re, subprocess, sys, zipfile

SITE = pathlib.Path(__file__).resolve().parent.parent
REPO = 'kerlycanelita/kohs-bedrock'
OUT = SITE / 'downloads/KoHs-Bedrock.zip'
NAMES = ('KoHs Bedrock.exe', 'kohs_bedrock.dll', 'LEEME.txt')


def gh(*args):
    return subprocess.run(['gh', *args], check=True, capture_output=True, text=True, encoding='utf-8').stdout


def make(folder):
    # The owner's own copy has no limit and never leaves his PC: the players' launcher knows the server's address.
    if b'https://kohs-bedrock-api.pages.dev' not in (folder / NAMES[0]).read_bytes() or b'gave this PC no permit' not in (folder / NAMES[1]).read_bytes():
        sys.exit(f"{folder}: that is not the players' copy")
    OUT.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name in NAMES:
            z.write(folder / name, f'KoHs Bedrock/{name}')
    if zipfile.ZipFile(OUT).testzip():
        sys.exit('the zip came out broken')
    sha = hashlib.sha256(OUT.read_bytes()).hexdigest()
    page = SITE / 'index.html'
    text, n = re.subn(r'(<p class="sum"><code>)[^<]*(</code></p>)', rf'\g<1>{sha}\2', page.read_text(encoding='utf-8'))
    if n != 1:
        sys.exit('the page has no place for the SHA-256')
    page.write_text(text, encoding='utf-8', newline='\n')
    print(OUT, f'{OUT.stat().st_size / 1048576:.1f} MB', sha)


def put(version):
    sha = hashlib.sha256(OUT.read_bytes()).hexdigest()
    if sha not in (SITE / 'index.html').read_text(encoding='utf-8'):
        sys.exit('the page says the SHA-256 of another zip: make it again')
    notes = f'The launcher and the client, for Minecraft Bedrock 1.26.60 on Windows. How to install it: https://kerlycanelita.github.io/kohs-bedrock/#install\n\nSHA-256 of `KoHs-Bedrock.zip`: `{sha}`\n'
    print(gh('release', 'create', version, str(OUT), '--repo', REPO, '--target', 'main', '--title', f'KoHs Bedrock {version}', '--notes', notes).strip())


def count():
    total = 0
    for release in json.loads(gh('api', f'repos/{REPO}/releases?per_page=100')):
        for asset in release['assets']:
            total += asset['download_count']
            print(f"{release['tag_name']:<10} {asset['download_count']:>6}  since {release['published_at'][:10]}")
    print(f"{'all':<10} {total:>6}")
    # GitHub's own SHA-256 of it: nobody has to download it to know.
    last = json.loads(gh('api', f'repos/{REPO}/releases/latest'))
    sha = next((a['digest'].removeprefix('sha256:') for a in last['assets'] if a['name'] == OUT.name), '')
    if not sha or sha not in (SITE / 'index.html').read_text(encoding='utf-8'):
        sys.exit(f"WRONG: the button brings {last['tag_name']} ({sha[:12]}), and the page tells of another file")
    print(f"the button brings {last['tag_name']} ({sha[:12]}), the file the page tells of")


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['--count']:
        count()
    elif len(args) in (2, 3) and args[0] == '--change' and re.fullmatch(r'\d+\.\d+\.\d+', args[1]):
        if args[2:] == ['--put']:
            put(args[1])
        else:
            make(pathlib.Path(args[2]) if args[2:] else pathlib.Path.home() / 'Desktop' / 'KoHs Bedrock' / 'para repartir (nueva)')
    else:
        sys.exit(__doc__)
