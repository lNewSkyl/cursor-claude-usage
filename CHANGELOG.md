# Changelog

## 0.1.3 (2026-12-25)

- The description fits every editor based on VS Code. Nothing changed in the extension.

## 0.1.2 (2026-12-17)

- First version published to Open VSX from GitHub by the release workflow, with no access token. Nothing changed in the extension.

## 0.1.1 (2026-12-16)

- The description no longer compares the extension to a RubyMine plugin.
- The asterisk from the extension icon replaces the ✳ character in the indicator and the tooltip, and a spinner takes its place while the usage is being read.

## 0.1.0 (2026-12-16)

- Claude Code limits in the status bar: the 5-hour limit with time to reset, and a small icon with the 5-hour and weekly bars.
- Three indicator modes, like Indicator display in the RubyMine usage plugin: Percentage bar (default), Icon only and Cake diagram (`claudeUsage.display`).
- A compact RubyMine-style tooltip with both limits, their bars and the time to reset.
- Reads the limits with the Claude Code CLI (`claude -p /usage`) every few minutes: no login, no tokens, no setup, and it uses no model tokens.
