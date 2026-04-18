import { useState, useEffect, useRef, useCallback } from 'react'
import { getWords, getBankForMode } from '../game/WordGenerator'
import { getMultiplier, calcWPM, calcAccuracy, calcWordScore } from '../game/ScoreSystem'

const WORD_COUNT_INITIAL = 80
const WORD_COUNT_APPEND  = 40
const MODE_TIME = { timed: 60, words: null, zen: null }

export function useGameEngine(mode) {
  // word state
  const [words,    setWords]    = useState([])
  const [charState, setCharState] = useState([]) // array of 'pending'|'correct'|'incorrect'|'active'
  const [caretIdx, setCaretIdx] = useState(0)

  // game state
  const [started,  setStarted]  = useState(false)
  const [finished, setFinished] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)

  // stats
  const [wpm,      setWpm]      = useState(0)
  const [accuracy, setAccuracy] = useState(null)
  const [score,    setScore]    = useState(0)
  const [combo,    setCombo]    = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [multiplier, setMultiplier] = useState(1)

  // input
  const [inputVal, setInputVal] = useState('')
  const [inputError, setInputError] = useState(false)

  // result
  const [result, setResult] = useState(null)

  // internals (refs to avoid stale closures in timer)
  const wordIdxRef    = useRef(0)
  const correctRef    = useRef(0)
  const incorrectRef  = useRef(0)
  const scoreRef      = useRef(0)
  const comboRef      = useRef(0)
  const bestStreakRef  = useRef(0)
  const startTimeRef  = useRef(null)
  const timerRef      = useRef(null)
  const finishedRef   = useRef(false)
  const wordsRef      = useRef([])

  // ── build flat char array from words ──────────────────────────────────────
  const buildCharState = useCallback((ws) => {
    // flat: each entry { wordIdx, charIdx, char, isSpace }
    const flat = []
    ws.forEach((w, wi) => {
      for (let ci = 0; ci < w.length; ci++) {
        flat.push({ wordIdx: wi, charIdx: ci, char: w[ci], state: 'pending', isSpace: false })
      }
      flat.push({ wordIdx: wi, charIdx: -1, char: ' ', state: 'pending', isSpace: true })
    })
    return flat
  }, [])

  // ── init ──────────────────────────────────────────────────────────────────
  const init = useCallback(() => {
    clearInterval(timerRef.current)
    const bank = getBankForMode(mode)
    const ws = getWords(WORD_COUNT_INITIAL, bank)
    wordsRef.current = ws
    wordIdxRef.current   = 0
    correctRef.current   = 0
    incorrectRef.current = 0
    scoreRef.current     = 0
    comboRef.current     = 0
    bestStreakRef.current = 0
    startTimeRef.current = null
    finishedRef.current  = false

    const flat = buildCharState(ws)
    if (flat.length > 0) flat[0].state = 'active'

    setWords(ws)
    setCharState(flat)
    setCaretIdx(0)
    setStarted(false)
    setFinished(false)
    setTimeLeft(60)
    setWpm(0)
    setAccuracy(null)
    setScore(0)
    setCombo(0)
    setBestStreak(0)
    setMultiplier(1)
    setInputVal('')
    setInputError(false)
    setResult(null)
  }, [mode, buildCharState])

  useEffect(() => { init() }, [init])

  // ── timer ─────────────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    if (mode !== 'timed') return
    startTimeRef.current = Date.now()
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        const next = t - 1
        if (next <= 0) {
          clearInterval(timerRef.current)
          endGame()
          return 0
        }
        // live WPM update
        const elapsed = (Date.now() - startTimeRef.current) / 1000
        setWpm(calcWPM(correctRef.current, elapsed))
        const total = correctRef.current + incorrectRef.current
        setAccuracy(calcAccuracy(correctRef.current, total))
        return next
      })
    }, 1000)
  }, [mode])

  // ── end game ──────────────────────────────────────────────────────────────
  const endGame = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    clearInterval(timerRef.current)
    const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 1
    const finalWpm = calcWPM(correctRef.current, elapsed)
    const total    = correctRef.current + incorrectRef.current
    const finalAcc = calcAccuracy(correctRef.current, total)
    setFinished(true)
    setResult({
      wpm:    finalWpm,
      acc:    finalAcc,
      score:  scoreRef.current,
      streak: bestStreakRef.current,
      chars:  total,
      mode,
    })
  }, [mode])

  // ── word submission ───────────────────────────────────────────────────────
  const submitWord = useCallback((typedWord) => {
    const wi   = wordIdxRef.current
    const word = wordsRef.current[wi]
    if (!word) return

    setCharState(prev => {
      const next = [...prev]
      // finalize chars for this word
      let allCorrect = true
      for (let ci = 0; ci < word.length; ci++) {
        const idx = next.findIndex(c => c.wordIdx === wi && c.charIdx === ci)
        if (idx < 0) continue
        const isOk = typedWord[ci] === word[ci]
        next[idx] = { ...next[idx], state: isOk ? 'correct' : 'incorrect' }
        if (!isOk) allCorrect = false
      }

      // count chars
      for (let ci = 0; ci < word.length; ci++) {
        if (ci < typedWord.length) {
          if (typedWord[ci] === word[ci]) correctRef.current++
          else incorrectRef.current++
        } else {
          incorrectRef.current++ // missed chars
        }
      }

      // combo / score
      const newCombo = allCorrect ? comboRef.current + 1 : 0
      comboRef.current = newCombo
      if (newCombo > bestStreakRef.current) bestStreakRef.current = newCombo
      const mult = getMultiplier(newCombo)
      scoreRef.current += calcWordScore(word.length, mult)

      setCombo(newCombo)
      setBestStreak(bestStreakRef.current)
      setMultiplier(mult)
      setScore(scoreRef.current)

      // advance word
      wordIdxRef.current = wi + 1
      const nextWi = wi + 1

      // mark next word's first char as active
      const nextFirstIdx = next.findIndex(c => c.wordIdx === nextWi && c.charIdx === 0)
      if (nextFirstIdx >= 0) {
        next[nextFirstIdx] = { ...next[nextFirstIdx], state: 'active' }
        setCaretIdx(nextFirstIdx)
      }

      // append more words if running low
      if (nextWi >= wordsRef.current.length - 15) {
        const bank    = getBankForMode(mode)
        const more    = getWords(WORD_COUNT_APPEND, bank)
        wordsRef.current = [...wordsRef.current, ...more]
        setWords(w => [...w, ...more])
        // append to flat
        more.forEach((mw, mi) => {
          const mwi = (wordsRef.current.length - more.length) + mi
          for (let ci = 0; ci < mw.length; ci++) {
            next.push({ wordIdx: mwi, charIdx: ci, char: mw[ci], state: 'pending', isSpace: false })
          }
          next.push({ wordIdx: mwi, charIdx: -1, char: ' ', state: 'pending', isSpace: true })
        })
      }

      return next
    })

    // words mode: end at 50
    if (mode === 'words' && wordIdxRef.current >= 50) {
      setTimeout(endGame, 100)
    }

    // live stats for zen/words
    if (mode !== 'timed' && startTimeRef.current) {
      const elapsed = (Date.now() - startTimeRef.current) / 1000
      setWpm(calcWPM(correctRef.current, elapsed))
      const total = correctRef.current + incorrectRef.current
      setAccuracy(calcAccuracy(correctRef.current, total))
    }
  }, [mode, endGame])

  // ── update live char state while typing ───────────────────────────────────
  const updateLiveChars = useCallback((typedWord) => {
    const wi   = wordIdxRef.current
    const word = wordsRef.current[wi]
    if (!word) return

    setCharState(prev => {
      const next = [...prev]
      for (let ci = 0; ci < word.length; ci++) {
        const idx = next.findIndex(c => c.wordIdx === wi && c.charIdx === ci)
        if (idx < 0) continue
        if (ci < typedWord.length) {
          next[idx] = { ...next[idx], state: typedWord[ci] === word[ci] ? 'correct' : 'incorrect' }
        } else if (ci === typedWord.length) {
          next[idx] = { ...next[idx], state: 'active' }
          setCaretIdx(idx)
        } else {
          next[idx] = { ...next[idx], state: 'pending' }
        }
      }
      // caret after last char if input >= word length
      if (typedWord.length >= word.length) {
        const spaceIdx = next.findIndex(c => c.wordIdx === wi && c.isSpace)
        if (spaceIdx >= 0) setCaretIdx(spaceIdx)
      }
      // caret at start if empty
      if (typedWord.length === 0) {
        const firstIdx = next.findIndex(c => c.wordIdx === wi && c.charIdx === 0)
        if (firstIdx >= 0) setCaretIdx(firstIdx)
      }
      return next
    })

    const word_ = wordsRef.current[wi] || ''
    const hasError = typedWord.split('').some((ch, i) => ch !== word_[i])
    setInputError(hasError && typedWord.length > 0)
  }, [])

  // ── handle input change ───────────────────────────────────────────────────
  const handleInput = useCallback((val) => {
    if (finishedRef.current) return

    // start on first char
    if (!started && val.length > 0) {
      setStarted(true)
      startTimeRef.current = Date.now()
      startTimer()
    }

    const lastChar = val[val.length - 1]
    if (lastChar === ' ') {
      const typed = val.trim()
      submitWord(typed)
      setInputVal('')
      setInputError(false)
      return
    }

    setInputVal(val)
    updateLiveChars(val)
  }, [started, startTimer, submitWord, updateLiveChars])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab' || e.key === 'Escape') {
      e.preventDefault()
      init()
    }
  }, [init])

  return {
    // display
    words, charState, caretIdx,
    // game status
    started, finished, timeLeft, result,
    // stats
    wpm, accuracy, score, combo, bestStreak, multiplier,
    // input
    inputVal, inputError, handleInput, handleKeyDown,
    // actions
    reset: init,
    mode,
  }
}
