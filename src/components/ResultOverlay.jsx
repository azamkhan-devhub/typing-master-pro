import React from 'react'
import styles from './ResultOverlay.module.css'

export default function ResultOverlay({ result, onReset }) {
  if (!result) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.box}>
        <div className={styles.title}>test complete</div>

        <div className={styles.wpm}>
          {result.wpm}
          <span className={styles.wpmUnit}>wpm</span>
        </div>

        <div className={styles.grid}>
          <Stat label="accuracy"    value={result.acc !== null ? `${result.acc}%` : '—'} />
          <Stat label="score"       value={result.score.toLocaleString()} />
          <Stat label="best streak" value={result.streak} />
          <Stat label="chars typed" value={result.chars} />
        </div>

        <div className={styles.rating}>{getRating(result.wpm)}</div>

        <button className={styles.btn} onClick={onReset}>
          ▶ PLAY AGAIN
        </button>

        <div className={styles.hint}>or press Tab / Esc</div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className={styles.stat}>
      <b className={styles.statVal}>{value}</b>
      <span className={styles.statLabel}>{label}</span>
    </div>
  )
}

function getRating(wpm) {
  if (wpm >= 100) return '🔥 blazing fast'
  if (wpm >= 70)  return '⚡ above average'
  if (wpm >= 40)  return '✓ solid'
  return '↑ keep practicing'
}
