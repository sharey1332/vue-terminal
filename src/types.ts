export type TerminalTheme = 'dark' | 'light'

export type CommandHandler = (args: string[]) => string | Promise<string>

export interface TerminalCommand {
  cmd: string
  args: string[]
}

export interface TerminalLine {
  id: number
  type: 'input' | 'output'
  content: string
  prompt?: string
}

export interface TerminalProps {
  commands?: Record<string, CommandHandler>
  title?: string
  prompt?: string
  greeting?: string
  height?: string
  theme?: TerminalTheme
}
