import { AnimatePresence, MotionConfig, motion } from 'framer-motion'

export default function FeatureDescription({ text }: { text: string }) {
  return <MotionConfig reducedMotion="user">
    <AnimatePresence mode="wait" initial={false}>
      <motion.p key={text} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{text}</motion.p>
    </AnimatePresence>
  </MotionConfig>
}
