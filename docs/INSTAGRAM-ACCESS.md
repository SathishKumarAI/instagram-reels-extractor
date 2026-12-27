# Giving the tool access to your Instagram

> Four ways to hand this tool a logged-in session, what each one risks, how to harden
> it, and what to do when it stops working. **No password is ever typed into this tool
> — not in any of the four.**

Your saved reels and your collections are private. Instagram has **no official API that
exposes them**: the Basic Display API is retired, and the Graph API covers Business and
Creator publishing, not your own saved posts. So every path below reuses the session
your browser already has. That is a real trade-off, and this page states it rather than
hiding it.

## The four approaches

| | Exported `cookies.txt` | Browser extraction | instaloader session | No auth |
|---|---|---|---|---|
| Works on | everywhere | **Linux/macOS only** | everywhere | everywhere |
| Secret at rest | a file in the repo root | none — read live, held in memory | `~/.config/instaloader`, outside the repo | none |
| Reaches your saved reels | yes | yes | yes | **no** |
| Survives a reboot | yes | yes (browser keeps it) | yes | n/a |
| Effort to rotate | re-export | log out, log in | re-run `login` | n/a |
| Dies when the browser session rotates | **yes** | no | **no** | n/a |
| Blast radius if leaked | **full account** | full account | full account | none |
| Pick it when | Windows, quickest to set up | Linux, and you want nothing on disk | you want the secret outside the project | public reels by URL |

### 1. Exported `cookies.txt` — the Windows path

Chrome 127+ encrypts its cookie store app-bound, and yt-dlp cannot decrypt it
([yt-dlp #10927](https://github.com/yt-dlp/yt-dlp/issues/10927)). Closing Chrome does
not help; nor does running as administrator. Export instead:

1. Install a "Get cookies.txt" extension (pick one that is open source and exports the
   **Netscape** format).
2. Open `instagram.com` while logged in, export, and save the file as `cookies.txt` in
   the repo root.
3. Keep the `#HttpOnly_` rows — **that is where `sessionid` lives.** An export that
   strips them looks fine and fails with `no Instagram 'sessionid' cookie`.
4. Run with `--browser cookies.txt`, or set `auth.cookies_file: cookies.txt`
   (`config-local.yaml` already does).

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli sync -c config.yaml --browser cookies.txt
```

### 2. Browser extraction — Linux/macOS, nothing on disk

```yaml
auth:
  cookies_from_browser: "chrome"     # firefox | chrome | brave | edge
  browser_profile: "Default"         # name the profile — see below
```

The cookie is read out of the browser at run time and stays in memory. Two traps:

- **Name the profile.** Without one, yt-dlp picks the most-recently-used profile, which
  is often not the one logged into Instagram.
- On Linux, Chrome needs `secretstorage` (bundled) and the **browser closed** while the
  cookie is read.

### 3. instaloader session: the secret lives outside the repo

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli login <your-username>
```

Run this in your own terminal: it prompts for your password and 2FA
**interactively, locally**, through `instaloader --login`, and stores the session
under `%LOCALAPPDATA%\Instaloader` (Windows) or `~/.config/instaloader`. This
codebase only ever *loads* that session; it never reads, stores or logs a password.
Then set it in your config:

```yaml
auth:
  instaloader_session: "<your-username>"   # wins over cookies_file
```

`sync`, the Sync tab, `discover` and the health probe all read their cookies from
that session, and yt-dlp gets them in memory, so no cookie file is written.

Why it is more robust than an export: `cookies.txt` is a frozen copy of the
**browser's** session, so it dies when the browser logs out or Instagram rotates
that session. The instaloader login is a separate session of its own. Instagram can
still end it; the auth probe then stops the sync with exit 4 and says
`re-run reels-scrap login`.

Worth choosing when you would rather no credential material sat inside a project
directory that you might zip, copy to another machine, or share.

### 5. Instagram's own data export: saved reels, no login

The user asks Instagram for their data and hands this tool the file. The tool
never holds a credential.

1. Instagram, then Accounts Centre, then **Your information and permissions**, then
   **Download your information**. Pick only **Saved**, format **JSON** (HTML has no
   usable links). Instagram emails a ZIP, usually within minutes to a few hours.
2. Upload the ZIP on the **Sources** page ("Import saved reels, no login"), or:

```bash
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli import-export instagram-export.zip --dry-run
PYTHONUTF8=1 .venv-win/Scripts/python.exe -m reels_scrap.cli import-export instagram-export.zip
```

3. Then run vision on the new reels: `extract-cmd -c config-local.yaml --missing-vision`.

Limits, stated plainly:

- **Reels from private accounts fail.** yt-dlp needs a login for those; they go to
  the dead-letter with the reason.
- **Not incremental by itself.** New saves need a new export.
- **Anonymous downloads are rate-limited harder.** The run stops on the first
  HTTP 429; re-run later and already-downloaded reels are skipped.

The parser keeps every `instagram.com/reel|p|tv/<code>` link in the export's
`saved` JSON files rather than reading one key layout, so a renamed key on
Instagram's side does not silently yield zero reels.

### 4. No auth — public reels only

The default. Put public reel URLs in `reels.txt` and run the pipeline; yt-dlp fetches
them without any session. You lose access to your saved collections, which is most of
what this tool is for — but it is the only configuration with **zero** credential risk.

## The threat model, stated plainly

`sessionid` is not a read-only token scoped to saved posts. **It is your account.**
Anyone who holds a valid one can, without your password and without triggering 2FA:

- read your DMs, your saved collections, your close-friends lists;
- post, delete, follow, and message as you;
- keep doing all of that until that session is explicitly logged out.

Which is why the rules below are not decoration.

### Hardening checklist

- [ ] **Never** paste it into a chat, an issue, a screenshot, a log, a bug report or a
      commit. Not a fragment of it — the value is the whole secret.
- [ ] **Never** put it in a cloud-synced folder. A repo under OneDrive, Dropbox, iCloud
      or Google Drive uploads `cookies.txt` to a third party the moment you save it.
- [ ] **Never** back it up. A `cookies.txt.bak`, a dated copy, a `.zip` of the repo —
      each is a second live login with the same power and none of the protection.
      This repo gitignores `*.bak` and `cookies*.bak` for exactly that reason.
- [ ] **Tighten the file permissions** so other accounts on the machine cannot read it:

      ```powershell
      icacls cookies.txt /inheritance:r /grant:r "$($env:USERNAME):(R,W)"   # Windows
      ```

      ```bash
      chmod 600 cookies.txt                                                  # Linux/macOS
      ```

- [ ] **Enable the pre-commit hook** on every clone — it blocks the file, and the
      `sessionid`-shaped value, even via `git add -f`:

      ```bash
      git config core.hooksPath .githooks
      ```

- [ ] **Rotate on any doubt.** Instagram → Settings → Accounts Centre → Password and
      security → **Where you're logged in** → log out the session. That invalidates
      **every** copy of the cookie at once, everywhere, immediately. It is the only
      revocation that actually works: deleting the file does nothing to the session.

### What this tool does with it

| | |
|---|---|
| Reads it | to enumerate your saved feed and download reels you already saved |
| Sends it to | `instagram.com` only |
| Writes it | never — it is read, held in memory, and dropped |
| Logs it | never — errors print the *source* (`cookies.txt`), never the value |
| Egress | the cookie never leaves the machine; only sampled **frames** do, and only if you use cloud vision ([PRIVACY.md](PRIVACY.md#data-egress--the-one-external-call)) |

## When it expires

A session dies on its own schedule — a password change, a suspicious-login prompt, or
Instagram simply deciding. **The expiry timestamp inside `cookies.txt` is not the
answer**: a file claiming a 2027 expiry can already be dead, because the invalidation
happens server-side.

The symptom is one probe, then a stop — `sync` exits **4** without touching a single
source:

```
auth: network error: Exceeded 30 redirects.
every source would fail the same way — re-export cookies.txt (see
docs/INSTAGRAM-ACCESS.md), or REELS_IGNORE_AUTH=1 to run anyway
```

Logged out, Instagram bounces the request around its login redirect until yt-dlp gives
up counting. Other faces of the same cause: `no Instagram 'sessionid' cookie`,
`session expired (HTTP 401)`, `status: fail` from `i.instagram.com`, or a collection
page that returns logged-out HTML. A `rate-limited (HTTP 429)` probe stops the run too —
more requests are the last thing a 429 needs.

> Before 2026-09-08 the probe printed its warning and then ran every source anyway,
> producing 20 identical `Exceeded 30 redirects.` lines and spending 20 Instagram
> requests while logged out. If you see that shape, you are on an older build.

**Fix:** re-export `cookies.txt` (step 1 above) and re-run. Sync is incremental, so
nothing is lost and nothing is re-downloaded.

Check it before a long run rather than after:

```bash
curl "http://127.0.0.1:8000/api/health?deep=true"    # cookie age + a live session probe
```

## Rate limits are part of access

Instagram rate-limits hard, and a 429 while logged in is worse than a 429 while
anonymous. The rules this repo holds to:

- **Never parallelise Instagram calls.** Ingest is sequential on purpose; only
  extraction is concurrent.
- **Sleep between pages**, and **stop on the first `HTTP 429`** rather than hammering.
- `discover` reads more of Instagram than you do by hand — which is why it is opt-in,
  carries a request budget (`--max-requests`), and stops on the first 429.

## See also

- [PRIVACY.md](PRIVACY.md) — what is private, what leaves the machine, what git must never see
- [SETUP.md](SETUP.md) — the install this fits into
- [SYNC.md](SYNC.md) — what a sync run actually does with the session
- [README.md](../README.md#your-data-stays-yours) — the three layers keeping personal files out of git
