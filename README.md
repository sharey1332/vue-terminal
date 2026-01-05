# vue-terminal

Lightweight terminal emulator component for Vue 3. Perfect for portfolios, documentation, or interactive demos.

```bash
npm install @sharey1332/vue-terminal
```

---

## Demo

```vue
<script setup>
import { VueTerminal } from '@sharey1332/vue-terminal'

const commands = {
  help: () => 'Available commands: help, whoami, clear',
  whoami: () => 'guest@portfolio',
  echo: (args) => args.join(' '),
  date: () => new Date().toLocaleString(),
}
</script>

<template>
  <VueTerminal
    :commands="commands"
    title="terminal"
    prompt="guest@dev:~$"
  />
</template>
```

---

## Features

- ⌨️ **Command handling** — Define custom commands with arguments
- 📜 **Command history** — Navigate with ↑/↓ arrows
- 🎨 **Fully customizable** — Colors, fonts, prompt, title
- 📱 **Responsive** — Works on mobile
- 🔌 **Async commands** — Support for promises
- 🧹 **Built-in clear** — `clear` command included
- 💾 **TypeScript** — Full type support

---

## Installation

```bash
# npm
npm install @sharey1332/vue-terminal

# yarn
yarn add @sharey1332/vue-terminal

# pnpm
pnpm add @sharey1332/vue-terminal
```

---

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `commands` | `Record<string, Function>` | `{}` | Command handlers |
| `title` | `string` | `'terminal'` | Window title |
| `prompt` | `string` | `'$'` | Command prompt |
| `greeting` | `string` | `''` | Initial message |
| `height` | `string` | `'400px'` | Terminal height |
| `theme` | `'dark' \| 'light'` | `'dark'` | Color theme |

---

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `command` | `{ cmd: string, args: string[] }` | Fired on command execution |
| `clear` | — | Fired when terminal is cleared |

---

## Async Commands

```js
const commands = {
  fetch: async (args) => {
    const res = await fetch(args[0])
    return await res.text()
  },
  wait: async () => {
    await new Promise(r => setTimeout(r, 1000))
    return 'Done waiting!'
  }
}
```

---

## Styling

Override CSS variables:

```css
.vue-terminal {
  --vt-bg: #0d1117;
  --vt-text: #c9d1d9;
  --vt-prompt: #58a6ff;
  --vt-border: #30363d;
  --vt-font: 'JetBrains Mono', monospace;
}
```

---

## License

MIT

---

<div align="center">
<sub>built by <a href="https://github.com/sharey1332">@sharey1332</a></sub>
</div>
