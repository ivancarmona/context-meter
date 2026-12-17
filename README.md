# context-meter

A Claude Code mod that shows, next to the prompt, how full the context window is and what is filling it. It works in the terminal, the desktop app and the VS Code extension.

## Quick install

In a terminal session of Claude Code, run:

```
/plugin marketplace add ivancarmona/context-meter
/plugin install context-meter@context-meter
```

Or, from a shell, in one command:

```
claude plugin install context-meter --marketplace ivancarmona/context-meter
```

Then open a new session (or run `/reload-plugins`): a `Context …` line appears in the prompt footer (terminal, desktop app) or in a band above the prompt (VS Code). It needs Claude Code 2.1.322 or later ([Requirements](#requirements)). Other ways to install are under [Install](#install).

## What you see

Always, in the prompt footer (terminal, desktop app) or a band above the prompt (VS Code). Each percentage is green, yellow or red by level; the rest is dim:

```
Context 13 % · 131k/1.0M · 5 h 34 % · Weekly 12 %   [Detail]
```

**Detail** opens the full pane (and turns into **Hide**):

```
███████████░░░░░░░░░  58 %  116k/200k
estimated · updated 21:40
[Refresh] [Exact recount]
Messages                     71k
MCP tools                    18k
  playwright                 14k
System prompt                12k
Memory files                  9k
Free                         84k
Guidelines                   15k
User                          2k
  ~/.claude/CLAUDE.md         2k
Project                       7k
  CLAUDE.md                   4k
  docs/style.md               3k
Skills                        6k
  ...
Plan limits
5 h: 34 % (resets 23:00)
Weekly: 12 % (resets Thu 15:00)
```

## What it does

- **Updates after every turn** with the session's own usage figures (the same source as the status line and `/context`). The per-turn reading is a local estimate and costs nothing.
- **Measures against the window the session fills**: when the session compacts in a smaller window than the model's (for example 400K on a 1M model), the percentage, the `tokens/window` figure and the warning use that smaller window, and the pane says where it comes from.
- **Cache expiry warning**: Claude Code tells you *after* a long pause that the next message will re-cache the whole context. context-meter warns *before*, 10 minutes ahead of the main session's cache expiring (one hour, or five minutes in overage), while closing is still cheap: a system notification held by the desktop or mobile app, which it drops if you come back first, or the mod's own timer in the terminal and VS Code. The pane shows when the cache expires. The lifetime is read from each request, so it is approximate, and with Claude Code before 2.1.332, which does not report it, the warning stays off.
- **Exact recount** button: counts every category with the token-count API, as `/context` does. Runs only when pressed.
- **Breakdown**: used categories (biggest first) and the loaded MCP servers, free space and autocompact reserve.
- **Guidelines**: what the standing instructions cost, file by file. Every memory file (CLAUDE.md and the files it imports) grouped by origin (managed, user, project, local, auto memory), then the skill and agent listings. Hook output is not listed: it lands in Messages and the usage figures do not say which hook added it.
- **Plan limits**: the 5-hour and weekly windows, when the account reports them.
- **API billing**: with an API key (no plan windows in the responses, or `billing: api`) the summary shows the session's cost instead of the plan windows (`Context 5 % · 47k/1.0M · Session €3.42`), and the pane adds **Usage by model**: total tokens, then each model with its cost, folding into input, output, cache read and cache write. The total is the engine's own ledger (as `/cost`); the per-model amounts use first-party API prices built into the mod, and are marked ≈ when they drift more than 5 % from the total (a model the table lacks, Bedrock or Vertex rates, 1-hour cache writes). A gateway's spend limit still shows.
- **Warning**: one toast when usage crosses the threshold (80 % by default), re-armed once it drops below. It never compacts on its own.
- **Summary** in the prompt footer (terminal, desktop) or a band above the prompt (VS Code), with a Detail/Hide button for the pane; only the percentages are coloured. It is never shown twice. Where a surface does not seat panes, the detail unfolds under the band.
- `/context-meter` opens the pane.

## Install

The plugin installs at user scope, so it loads in every new session: terminal, desktop app and VS Code panel. Every option has a default; change them later in `/config` (see [Options](#options)).

### In a terminal session of Claude Code

```
/plugin marketplace add ivancarmona/context-meter
/plugin install context-meter@context-meter
```

### From a shell

One command adds the marketplace and installs the plugin:

```
claude plugin install context-meter --marketplace ivancarmona/context-meter
```

### VS Code without the `claude` CLI

If `claude` is not on your PATH, run the same shell command with the binary that ships inside the extension. For example, in PowerShell on Windows:

```
~/.vscode/extensions/anthropic.claude-code-2.1.340-win32-x64/resources/native-binary/claude.exe plugin install context-meter --marketplace ivancarmona/context-meter
```

The folder name carries your extension's version and platform; on macOS and Linux the binary is `claude`, without `.exe`.

### From a local folder

```
claude plugin marketplace add /path/to/context-meter
claude plugin install context-meter@context-meter
```

The plugin is then read from that folder: edit it and run `/reload-plugins`.

## Options

Set them in the config menu (`/config`) or under `pluginConfigs` in settings.

| Option | Default | Meaning |
|---|---|---|
| `language` | `auto` | `auto` (settings language, then system locale), `es` or `en` |
| `warnPercent` | `80` | Threshold for the one-off toast |
| `showRateLimits` | `true` | Show the 5-hour and weekly windows |
| `showCost` | `false` | On a subscription, show the session's API-equivalent cost (not a real charge on Pro/Max plans); on API billing the cost is always shown |
| `billing` | `auto` | `auto` (subscription when responses report the 5-hour and weekly windows, API otherwise), `plan` or `api` |
| `currency` | `eur` | `eur` or `usd` for amounts |
| `usdToEur` | `0.86` | Euros per US dollar, a fixed rate to update now and then |
| `openPaneOnStart` | `false` | Open the detail pane when a session starts |
| `cacheWarn` | `true` | Notify some minutes before the main session's prompt cache expires (needs Claude Code 2.1.332) |
| `cacheWarnMinutes` | `10` | How many minutes before expiry to warn, 1 to 59 |
| `placement` | `auto` | Where the summary goes: `auto` (prompt footer on terminal and desktop, band above the prompt elsewhere), `footer` or `above` |

## Requirements

Claude Code 2.1.322 or later; the cache expiry warning needs 2.1.332. Mods run on the hooks-module API, which is in early access and changes between releases: if a new version breaks the pane, run `claude plugin validate` on the folder and open an issue.

## Development

```
claude plugin validate .
claude plugin test .
```

## Uninstall

```
claude plugin uninstall context-meter
claude plugin marketplace remove context-meter
```

## License

[MIT](LICENSE)
