import * as Icons from 'lucide-react'

export default function IconFor({ name, className = 'w-4 h-4' }) {
  const Cmp = Icons[name] || Icons.Circle
  return <Cmp className={className} strokeWidth={2} />
}
