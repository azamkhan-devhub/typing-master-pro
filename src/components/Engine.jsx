import React, { useRef, useEffect } from 'react'
import { useGameEngine } from '../hooks/useGameEngine'
import StatsBar from './StatsBar'
import WordsDisplay from './WordsDisplay'
import ResultOverlay from './ResultOverlay'
import styles from './Engine.module.css'

const MODES = [
  { id: 'timed',    label: 'TIMED'    },
  { id: 'words',    label: '50 WORDS' },
  { id: 'zen',      label: 'ZEN'      },
]

export default function Engine() {
  const [mode, setMode] = React.useState('timed')
  const [sessionBests, setSessionBests] = React.useState([])
  const inputRef = useRef(null)

  const game = useGameEngine(mode)

  // focus input on mount and after reset
  useEffect(() => {
    inputRef.current?.focus()
  }, [mode, game.finished])

  // save result to session bests
  useEffect(() => {
    if (game.result) {
      setSessionBests(prev => {
        const updated = [...prev, game.result].sort((a, b) => b.wpm - a.wpm)
        return updated.slice(0, 5)
      })
    }
  }, [game.result])

  const handleModeChange = (m) => {
    setMode(m)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleReset = () => {
    game.reset()
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const progress = mode === 'timed'
    ? ((60 - game.timeLeft) / 60) * 100
    : mode === 'words'
    ? (game.words.filter((_, i) => i < /* wordIdx */ 0).length / 50) * 100
    : 0

  return (
    <div className={styles.page} onClick={() => inputRef.current?.focus()}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logo}>
          TYPING<span className={styles.logoDim}>_</span>MASTER
          <span className={styles.logoDim}> // pro</span>
        </div>
        <div className={styles.tabs}>
          {MODES.map(m => (
            <button
              key={m.id}
              className={`${styles.tab} ${mode === m.id ? styles.tabActive : ''}`}
              onClick={() => handleModeChange(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <StatsBar
        wpm={game.wpm}
        accuracy={game.accuracy}
        score={game.score}
        combo={game.combo}
        bestStreak={game.bestStreak}
        multiplier={game.multiplier}
      />

      {/* Arena */}
      <div className={styles.arena}>

        {/* Progress + Timer */}
        <div className={styles.arenaTop}>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${Math.min(100, ((60 - game.timeLeft) / 60) * 100)}%` }}
            />
          </div>
          <div className={`${styles.timer} ${game.timeLeft <= 10 && game.started ? styles.timerDanger : ''}`}>
            {mode === 'zen' ? '∞' : mode === 'words' ? '50w' : String(game.timeLeft).padStart(2, '0')}
          </div>
        </div>

        {/* Words */}
        <WordsDisplay
          charState={game.charState}
          caretIdx={game.caretIdx}
          currentWordIdx={0}
        />

        {/* Input */}
        <div className={styles.inputRow}>
          <input
            ref={inputRef}
            className={`${styles.input} ${game.inputError ? styles.inputError : ''}`}
            type="text"
            value={game.inputVal}
            onChange={e => game.handleInput(e.target.value)}
            onKeyDown={game.handleKeyDown}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={game.started ? '' : 'start typing to begin…'}
            disabled={game.finished}
            aria-label="Type here"
          />
          <button className={styles.resetBtn} onClick={handleReset}>↺</button>
        </div>

        {/* Result overlay */}
        {game.result && (
          <ResultOverlay result={game.result} onReset={handleReset} />
        )}
      </div>

      {/* Bottom bar */}
      <div className={styles.bottomBar}>
        <div className={styles.hint}>
          <kbd>Tab</kbd> reset &nbsp;·&nbsp;
          <kbd>Space</kbd> next word &nbsp;·&nbsp;
          combo ×2 unlocks at streak 10
        </div>
        <div className={styles.sessionBests}>
          {sessionBests.length > 0 && (
            <>
              <span className={styles.sessionLabel}>session bests</span>
              {sessionBests.map((s, i) => (
                <span key={i} className={`${styles.bestEntry} ${i === 0 ? styles.bestTop : ''}`}>
                  {s.wpm}wpm · {s.acc ?? '—'}%
                </span>
              ))}
            </>
          )}
        </div>
      </div>

    </div>
  )
}
