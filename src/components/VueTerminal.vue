<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import type { TerminalLine, CommandHandler, TerminalTheme } from '../types'

interface Props {
  commands?: Record<string, CommandHandler>
  title?: string
  prompt?: string
  greeting?: string
  height?: string
  theme?: TerminalTheme
}

const props = withDefaults(defineProps<Props>(), {
  commands: () => ({}),
  title: 'terminal',
  prompt: '$',
  greeting: '',
  height: '400px',
  theme: 'dark',
})

const emit = defineEmits<{
  command: [payload: { cmd: string; args: string[] }]
  clear: []
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const outputRef = ref<HTMLDivElement | null>(null)
const currentInput = ref('')
const lines = ref<TerminalLine[]>([])
const history = ref<string[]>([])
const historyIndex = ref(-1)
const isProcessing = ref(false)
let lineId = 0

const themeClass = computed(() => `vue-terminal--${props.theme}`)

const builtInCommands: Record<string, CommandHandler> = {
  clear: () => {
    lines.value = []
    emit('clear')
    return ''
  },
  help: () => {
    const userCommands = Object.keys(props.commands)
    const allCommands = ['clear', 'help', ...userCommands]
    return `Available commands: ${allCommands.join(', ')}`
  },
}

function addLine(type: 'input' | 'output', content: string, prompt?: string): void {
  lines.value.push({
    id: lineId++,
    type,
    content,
    prompt,
  })
}

async function executeCommand(input: string): Promise<void> {
  const trimmed = input.trim()
  if (!trimmed) return

  addLine('input', trimmed, props.prompt)
  history.value.unshift(trimmed)
  historyIndex.value = -1

  const [cmd, ...args] = trimmed.split(/\s+/)
  emit('command', { cmd, args })

  isProcessing.value = true

  try {
    const handler = builtInCommands[cmd] || props.commands[cmd]

    if (handler) {
      const result = await handler(args)
      if (result) {
        addLine('output', result)
      }
    } else {
      addLine('output', `Command not found: ${cmd}. Type 'help' for available commands.`)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    addLine('output', `Error: ${message}`)
  } finally {
    isProcessing.value = false
    scrollToBottom()
  }
}

function handleKeyDown(event: KeyboardEvent): void {
  switch (event.key) {
    case 'Enter':
      event.preventDefault()
      executeCommand(currentInput.value)
      currentInput.value = ''
      break

    case 'ArrowUp':
      event.preventDefault()
      if (history.value.length > 0 && historyIndex.value < history.value.length - 1) {
        historyIndex.value++
        currentInput.value = history.value[historyIndex.value]
      }
      break

    case 'ArrowDown':
      event.preventDefault()
      if (historyIndex.value > 0) {
        historyIndex.value--
        currentInput.value = history.value[historyIndex.value]
      } else if (historyIndex.value === 0) {
        historyIndex.value = -1
        currentInput.value = ''
      }
      break

    case 'c':
      if (event.ctrlKey) {
        event.preventDefault()
        currentInput.value = ''
        addLine('input', '^C', props.prompt)
      }
      break

    case 'l':
      if (event.ctrlKey) {
        event.preventDefault()
        builtInCommands.clear([])
      }
      break
  }
}

function focusInput(): void {
  inputRef.value?.focus()
}

function scrollToBottom(): void {
  nextTick(() => {
    if (outputRef.value) {
      outputRef.value.scrollTop = outputRef.value.scrollHeight
    }
  })
}

watch(lines, scrollToBottom, { deep: true })

onMounted(() => {
  if (props.greeting) {
    addLine('output', props.greeting)
  }
  focusInput()
})
</script>

<template>
  <div :class="['vue-terminal', themeClass]" :style="{ height }" @click="focusInput">
    <div class="vue-terminal__header">
      <div class="vue-terminal__buttons">
        <span class="vue-terminal__button vue-terminal__button--close"></span>
        <span class="vue-terminal__button vue-terminal__button--minimize"></span>
        <span class="vue-terminal__button vue-terminal__button--maximize"></span>
      </div>
      <span class="vue-terminal__title">{{ title }}</span>
      <div class="vue-terminal__spacer"></div>
    </div>

    <div ref="outputRef" class="vue-terminal__body">
      <div v-for="line in lines" :key="line.id" class="vue-terminal__line">
        <template v-if="line.type === 'input'">
          <span class="vue-terminal__prompt">{{ line.prompt }}</span>
          <span class="vue-terminal__input-text">{{ line.content }}</span>
        </template>
        <template v-else>
          <pre class="vue-terminal__output">{{ line.content }}</pre>
        </template>
      </div>

      <div class="vue-terminal__input-line">
        <span class="vue-terminal__prompt">{{ prompt }}</span>
        <input
          ref="inputRef"
          v-model="currentInput"
          type="text"
          class="vue-terminal__input"
          :disabled="isProcessing"
          autocomplete="off"
          autocorrect="off"
          autocapitalize="off"
          spellcheck="false"
          @keydown="handleKeyDown"
        />
        <span v-if="isProcessing" class="vue-terminal__cursor vue-terminal__cursor--loading"></span>
      </div>
    </div>
  </div>
</template>

<style>
.vue-terminal {
  --vt-bg: #0d1117;
  --vt-header-bg: #161b22;
  --vt-text: #c9d1d9;
  --vt-prompt: #58a6ff;
  --vt-border: #30363d;
  --vt-button-close: #ff5f56;
  --vt-button-minimize: #ffbd2e;
  --vt-button-maximize: #27c93f;
  --vt-font: 'JetBrains Mono', 'Fira Code', 'SF Mono', Consolas, monospace;

  display: flex;
  flex-direction: column;
  border-radius: 10px;
  overflow: hidden;
  font-family: var(--vt-font);
  font-size: 14px;
  line-height: 1.6;
  border: 1px solid var(--vt-border);
  background: var(--vt-bg);
  color: var(--vt-text);
}

.vue-terminal--light {
  --vt-bg: #ffffff;
  --vt-header-bg: #f6f8fa;
  --vt-text: #24292f;
  --vt-prompt: #0969da;
  --vt-border: #d0d7de;
}

.vue-terminal__header {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  background: var(--vt-header-bg);
  border-bottom: 1px solid var(--vt-border);
  user-select: none;
}

.vue-terminal__buttons {
  display: flex;
  gap: 8px;
}

.vue-terminal__button {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.vue-terminal__button--close {
  background: var(--vt-button-close);
}

.vue-terminal__button--minimize {
  background: var(--vt-button-minimize);
}

.vue-terminal__button--maximize {
  background: var(--vt-button-maximize);
}

.vue-terminal__title {
  flex: 1;
  text-align: center;
  font-size: 13px;
  opacity: 0.7;
}

.vue-terminal__spacer {
  width: 52px;
}

.vue-terminal__body {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  cursor: text;
}

.vue-terminal__line {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.vue-terminal__prompt {
  color: var(--vt-prompt);
  margin-right: 8px;
  flex-shrink: 0;
}

.vue-terminal__input-text {
  color: var(--vt-text);
}

.vue-terminal__output {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: inherit;
  color: var(--vt-text);
  opacity: 0.85;
}

.vue-terminal__input-line {
  display: flex;
  align-items: center;
}

.vue-terminal__input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--vt-text);
  font-family: inherit;
  font-size: inherit;
  caret-color: var(--vt-prompt);
  padding: 0;
}

.vue-terminal__input:disabled {
  opacity: 0.5;
}

.vue-terminal__cursor--loading {
  display: inline-block;
  width: 8px;
  height: 16px;
  background: var(--vt-prompt);
  animation: blink 1s step-end infinite;
  margin-left: 2px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.vue-terminal::-webkit-scrollbar {
  width: 8px;
}

.vue-terminal::-webkit-scrollbar-track {
  background: transparent;
}

.vue-terminal::-webkit-scrollbar-thumb {
  background: var(--vt-border);
  border-radius: 4px;
}

.vue-terminal__body::-webkit-scrollbar {
  width: 8px;
}

.vue-terminal__body::-webkit-scrollbar-track {
  background: transparent;
}

.vue-terminal__body::-webkit-scrollbar-thumb {
  background: var(--vt-border);
  border-radius: 4px;
}
</style>
