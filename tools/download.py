"""The file the site hands out: the players' copy in a zip, and its SHA-256 written on the page.

    py -3 tools/download.py [folder of the players' copy]

The folder is the one the client's `tools/players-copy.py` fills («para repartir», beside the owner's own copy). The zip holds
one folder, so that nobody opens the launcher from inside it without its DLL. What is said on the page is read back from the
zip as it is on the disk.
"""
import hashlib, pathlib, re, sys, zipfile

SITE = pathlib.Path(__file__).resolve().parent.parent
FROM = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path.home() / 'Desktop' / 'KoHs Bedrock' / 'para repartir'
NAMES = ('KoHs Bedrock.exe', 'kohs_bedrock.dll', 'LEEME.txt')
# The owner's own copy has no limit and never leaves his PC: the players' launcher knows the server's address.
if b'https://kohs-bedrock-api.pages.dev' not in (FROM / NAMES[0]).read_bytes() or b'gave this PC no permit' not in (FROM / NAMES[1]).read_bytes():
    sys.exit(f"{FROM}: that is not the players' copy")

out = SITE / 'downloads/KoHs-Bedrock.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for name in NAMES:
        z.write(FROM / name, f'KoHs Bedrock/{name}')
if zipfile.ZipFile(out).testzip():
    sys.exit('the zip came out broken')
sha = hashlib.sha256(out.read_bytes()).hexdigest()
page = SITE / 'index.html'
text, n = re.subn(r'(<p class="sum"><code>)[^<]*(</code></p>)', rf'\g<1>{sha}\2', page.read_text(encoding='utf-8'))
if n != 1:
    sys.exit('the page has no place for the SHA-256')
page.write_text(text, encoding='utf-8', newline='\n')
print(out, f'{out.stat().st_size / 1048576:.1f} MB', sha)
