import {
  Activity,
  Award,
  Brain,
  Cloud,
  GitBranch,
  Headphones,
  MessageSquare,
  Scale,
  Search,
  Server,
  Shield,
  Shuffle,
  Terminal,
} from "lucide-react"

const ICONS = {
  shield: Shield,
  scale: Scale,
  cloud: Cloud,
  terminal: Terminal,
  server: Server,
  activity: Activity,
  headphones: Headphones,
  "git-branch": GitBranch,
  award: Award,
  message: MessageSquare,
  brain: Brain,
  search: Search,
  shuffle: Shuffle,
} as const

export function ContentIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? Award
  return <Icon className={className} />
}
