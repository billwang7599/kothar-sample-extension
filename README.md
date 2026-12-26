# Hello: a sample Kothar extension

An example community extension for [Kothar](https://github.com/billwang7599/kothar), and the template for your own. It's
in the Marketplace as **Hello**, so you can try installing one first, and it's small enough to read in one sitting.

What it does:

- **A Hello tab** in the right sidebar of every space and subagent: the space's name, how many messages you've sent,
  how many replies finished, and a live time since your last message. It redraws when a turn starts or ends.
- **Say hello**, a command in the command palette (⌘K) and a button on the tab, which writes a greeting into the chat.
  Agents don't see it.
- **A Greeting setting** for what Say hello writes.
- **A `hello_stats` tool** agents can call to learn how many messages you've sent in their chat.

It reads your chats' logs to count messages, and nothing else: it runs no programs, reaches no network and sends no
messages. Its `manifest.json` says so, and Kothar holds it to that.

## Try it

The Marketplace lists example extensions only in Debug mode, so turn that on first. You can turn it off again after.

1. **Settings → General → Advanced:** turn on **Debug mode**.
2. **Settings → Marketplace → Browse…** opens the Marketplace. Find **Hello**, click **Install** and confirm. That turns
   it on too, and **Community extensions** with it if that was off.
3. Click **Restart**: extensions start when Kothar does.
4. Open any space and its right sidebar. Hello's tab is the **H** among the icons at its top.

## Make your own

Click **Use this template** to start an extension in a repo of your own. You own it: Kothar's marketplace only points at
your repo and installs from your latest GitHub release.

## What's here

| File | What it is |
|---|---|
| `src/index.ts` | The extension: one object, default-exported, with a comment for each thing it lists in `uses`. |
| `manifest.json` | Its id, name, version, author, description, `api` and `uses`. |
| `types/extension-api.ts` | Kothar's extension API types (MIT), copied in. `npm run update-types` fetches the latest. |
| `scripts/check.mjs` | Checks the built extension as Kothar will. `scripts/check.test.mjs` tests it. |
| `.github/workflows/release.yml` | On a `v*` tag, builds and checks `main.mjs` and publishes it with `manifest.json`. |
| `.github/workflows/api-drift.yml` | Weekly, fetches the latest API types and fails if the copy here, or what `check.mjs` knows, is out of date, or the code no longer typechecks. Commits nothing. |

Kothar's extension API isn't on npm, so the types are copied into the repo. They're types only, so nothing from them
ends up in `main.mjs`.

1. Pick an id: lowercase letters, digits and dashes. Put it in `manifest.json`'s `id` and in `const ID` at the top of
   `src/index.ts`; the two must match. Change `name` and `description` in both files, `author` in `manifest.json`, and
   the panel's `title`.
2. Write the extension. The [extension API](types/extension-api.ts) has hooks for chats and turns, permission requests,
   panels, commands, settings, MCP servers and tools. Agents that work below a space are called **subagents**; a chat
   that is one has `worker: true`.
3. List everything it uses in `manifest.json`'s `uses`. Kothar shows this list to people before they install it, and
   won't start an extension that does more:

   | Extension field, host call or Node module | List |
   |---|---|
   | `tools`, `toolsFor`, `host.callTool` | `tools` |
   | `host.callTool` on Browser's tools | `browser`, with `tools` |
   | `mcpServers` | `mcpServers` |
   | `instructions`, `prompts` | `instructions` |
   | `onPermissionRequested`, `turnOptions`, `host.requestPermission` | `permissions` |
   | `transformMessage`, `transformOutput` | `transforms` |
   | `onEvent`, `onTurnStarted`, `onTurnCompleted`, `onStatusChanged`, `onSessionEnded`, `onChatCreated`, `onChatRemoved`, `onChatArchived`, `onMessagesRemoved`, `onSpaceRemoved`, `onLimitReached`, `onStart`, `onStop` | `events` |
   | `panels`, `messageDetails`, `noteViews`, `processes`, `host.showPanel`, `host.askUser`, `host.wait` | `panels` |
   | `commands`, `messageActions`, `composerToggles` | `commands` |
   | `settings`, `spaceSettings`, `settingsView`, `onSettingsChanged` | `settings` |
   | `chats` | `chats` |
   | `setup` | `setup` |
   | `host.chats`, `host.chat`, `host.read`, `host.space`, `host.messages`, `host.usage`, `onTurnSent`, `onActivity` | `readChats` |
   | `host.send`, `host.report`, `host.createChat`, `host.retry`, `host.continue`, `host.interrupt`, `modelRoles` | `sendMessages` |
   | `host.chatStorage`, `host.everyChatStorage` | `chatFiles` |
   | `memory`, `host.globalInstructions` | `memory` |
   | `host.reviewSubagent` | `reviewSubagents` |
   | `host.accounts`, `host.useAccount`, `host.skipEngine` | `accounts` |
   | `host.complete` | `models` |
   | `host.run`, `host.spawn`, `host.openTerminal`, `host.reveal`, `host.openInEditor`, `node:child_process` | `run` |
   | `fetch`, `node:https`, `node:net` and Node's other network modules | `network` |
   | `host.home`, `node:fs` | `files` |

   `npm run check` finds a missing field for you, but not a missing host call; Kothar refuses those as they're made.
   [The manifest and uses](https://github.com/billwang7599/kothar/blob/main/extension-documentation/reference/manifest.md)
   has the whole list.

   `host.note`, `host.storage` and `host.refresh` need nothing listed. List only what you use: every entry is something
   a user has to agree to. If your extension doesn't need Hello's tab, tool or counter, delete them and their `uses`.
4. Only if it must keep running with nothing on screen, such as a watcher, add `"background": true` to `manifest.json`.
   Otherwise Kothar stops it after a minute of nothing to do and starts it again when it's needed.

## Build and try it

```sh
npm install
npm run build      # bundles src/ into main.mjs
npm run check      # checks main.mjs and manifest.json as Kothar will
npm test           # the check's own tests
```

`main.mjs` must be a single ES module that imports only `node:` built-ins. esbuild bundles any packages you use into
it.

To try it in Kothar without publishing, open the Marketplace (**Settings → Marketplace → Browse…**), click **⋯ →
Install from folder…**, pick this folder and confirm. It installs as "Local", turned off: click **Turn on…**, confirm, then
click **Restart**. After you change it, run `npm run build`, then press **Reinstall** and **Restart** in the Marketplace.

## Publish

1. Bump `version` in `manifest.json`.
2. Tag it: `git tag v1.2.0 && git push --tags`. The tag must be `v` plus the manifest's version. The release workflow
   builds, checks and publishes `manifest.json` and `main.mjs`.
3. The first time only, submit it to the catalog with a PR to
   [kothar-marketplace](https://github.com/billwang7599/kothar-marketplace#submit-a-theme-or-extension).

After that, each release you publish reaches users as **Update** on their Marketplace page, without another review.
Users update when they choose. If an update lists more in `uses` than before, Kothar turns the extension off until they
allow it again.

## A theme instead?

Themes are JSON, not code. See [kothar-themes](https://github.com/billwang7599/kothar-themes#make-your-own-theme).
