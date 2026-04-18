import React, { useEffect, useRef } from 'react'
import styles from './WordsDisplay.module.css'

export default function WordsDisplay({ charState, caretIdx, currentWordIdx }) {
  const containerRef = useRef(null)

  // group charState into words
  const wordGroups = React.useMemo(() => {
    const groups = {}
    charState.forEach((c, i) => {
      if (!groups[c.wordIdx]) groups[c.wordIdx] = []
      groups[c.wordIdx].push({ ...c, flatIdx: i })
    })
    return groups
  }, [charState])

  // scroll current word into view
  useEffect(() => {
    if (!containerRef.current) return
    const activeEl = containerRef.current.querySelector('[data-active="true"]')
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [currentWordIdx])

  return (
    <div className={styles.container} ref={containerRef} aria-label="Words to type">
      {Object.entries(wordGroups).map(([wi, chars]) => {
        const wordIdx = parseInt(wi)
        const isCurrentWord = chars.some(c => c.state === 'active')
        const nonSpace = chars.filter(c => !c.isSpace)

        return (
          <span
            key={wi}
            className={`${styles.word} ${isCurrentWord ? styles.current : ''}`}
            data-active={isCurrentWord}
          >
            {nonSpace.map((c) => {
              const isCaretHere = c.flatIdx === caretIdx
              return (
                <React.Fragment key={c.charIdx}>
                  {isCaretHere && <span className={styles.caret} />}
                  <span className={`${styles.char} ${styles[c.state]}`}>
                    {c.char}
                  </span>
                </React.Fragment>
              )
            })}
            {/* caret at end of word (after last char) */}
            {chars.find(c => c.isSpace && c.flatIdx === caretIdx) && (
              <span className={styles.caret} />
            )}
          </span>
        )
      })}
    </div>
  )
}
