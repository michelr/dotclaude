# command-card

Makes approval questions easier to read. When Claude asks you a question (AskUserQuestion) whose text holds a command, in backticks or on its own line indented four spaces, this mod lifts the command out and draws it above the dialog in a rounded yellow box, colour coded: program in bold cyan, flags in yellow, their values and quoted strings in green, operators (`&&`, `|`, `;`, `>`) in bold magenta. The dialog keeps the context and the effect and ends with "Run the command above?". Questions without a command are drawn as usual. Bash permission prompts get the same colour-coded command card above them.

## Install

```
/plugin install command-card --marketplace michelr/dotclaude
```
