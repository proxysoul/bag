import { Star } from 'lucide-react'
import * as motion from 'motion/react-m'
import { BEST, SCORES } from '@/data/rating'
import { settle } from '@/lib/motion'

const Row = ({ filled, size }: { filled?: boolean; size: number }) => (
  <span className="flex gap-0.5">
    {SCORES.map((star) => (
      <Star key={star} size={size} className="shrink-0" strokeWidth={0} fill={filled ? 'var(--star)' : 'var(--border)'} />
    ))}
  </span>
)

export function Stars({ score, size = 18 }: { score: number; size?: number }) {
  return (
    <span className="relative inline-block">
      <Row size={size} />
      <motion.span
        className="absolute inset-y-0 left-0 overflow-hidden"
        initial={{ width: 0 }}
        animate={{ width: `${(score / BEST) * 100}%` }}
        transition={settle}
      >
        <Row filled size={size} />
      </motion.span>
    </span>
  )
}
