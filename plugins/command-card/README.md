# command-card

Makes approval questions easier to read. When Claude asks you a question (AskUserQuestion) whose text holds a command, in backticks or on its own line indented four spaces, this mod lifts the command out and draws it above the dialog in a rounded yellow box, colour coded: program in bold cyan, flags in yellow, their values and quoted strings in green, operators (`&&`, `|`, `;`, `>`) in bold magenta. The dialog keeps the context and the effect and ends with "Run the command above?". Questions without a command are drawn as usual. Bash permission prompts get the same colour-coded command card above them.

In Claude's replies, a closing question (the last paragraph, ending in `?`) is drawn in black on a padded gold band, like the status line's Sesh and Ctx, and a draft to post (a `markdown`/`md` fence, or a bare fence with `#` headings, such as a PR description) is drawn as rendered markdown in a rounded blue box on a faint background, headed "📝 Draft". Your own typed prompts are drawn on a bluish-gray band, like Codex.

## Install

```
/plugin install command-card --marketplace michelr/dotclaude
```
