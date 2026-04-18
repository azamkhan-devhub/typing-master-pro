import React from 'react'
import styles from './StatsBar.module.css'

export default function StatsBar({ wpm, accuracy, score, combo, bestStreak, multiplier }) {
  return (
    <div className={styles.row}>
      <StatCard label="WPM"        value={wpm}                         accent />
      <StatCard label="Accuracy"   value={accuracy !== null ? `${accuracy}%` : '—'} />
      <StatCard label="Score"      value={score.toLocaleString()}       purple combo={multiplier > 1} mult={multiplier} />
      <StatCard label="Combo"      value={combo}                        warn={combo >= 5} />
      <StatCard label="Best Streak" value={bestStreak} />
    </div>
  )
}

function StatCard({ label, value, accent, purple, warn, combo, mult }) {
  return (
    <div className={`${styles.card} ${combo ? styles.highlight : ''}`}>
      <span className={styles.label}>{label}</span>
      <span className={`${styles.val} ${accent ? styles.accent : ''} ${purple ? styles.purple : ''} ${warn ? styles.warn : ''}`}>
        {value}
      </span>
      {combo && <span className={styles.badge}>×{mult}</span>}
    </div>
  )
}
