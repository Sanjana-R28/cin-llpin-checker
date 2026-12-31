import { useMemo, useRef, useState } from 'react'
import ResultCard from './components/ResultCard.jsx'
import { validateList } from './lib/validate.js'

const EXAMPLES = [
  'L17110MH1973PLC019786',
  'AAB-1234',
  'U72200CG2020PTC123456',
  'L72200KA2020PTC123456',
  'AAB1234',
  'L17110MH2090PLC019786',
].join('\n')

const FILTERS = [
  ['all', 'All'],
  ['valid', 'Format valid'],
  ['warning', 'Warnings'],
  ['unverified', 'Needs confirmation'],
  ['invalid', 'Errors'],
]

export default function App() {
  const [text, setText] = useState('')
  const [checkedText, setCheckedText] = useState('')
  const [filter, setFilter] = useState('all')
  const resultsRef = useRef(null)

  const results = useMemo(() => validateList(checkedText), [checkedText])
  const lineCount = text.split('\n').filter((line) => line.trim()).length
  const visible = results
    .map((result, index) => ({ result, number: index + 1 }))
    .filter(({ result }) => filter === 'all' || result.status === filter)

  function check(value) {
    setCheckedText(value)
    setFilter('all')
    // wait for the results to appear, then scroll to them
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth' }), 50)
  }

  function loadExamples() {
    setText(EXAMPLES)
    check(EXAMPLES)
  }

  function clearAll() {
    setText('')
    setCheckedText('')
  }

  function applyFix(result) {
    const fixed = text
      .split('\n')
      .map((line) => (line === result.input ? result.suggestion : line))
      .join('\n')
    setText(fixed)
    setCheckedText(fixed)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) check(text)
  }

  return (
    <>
      <header className="hero">
        <div className="container">
          <p className="brand">CIN &amp; LLPIN Checker</p>
          <h1>Check company and LLP numbers in bulk</h1>
          <p className="lead">
            Find format errors and decode each number. Everything runs in your browser, so your list is
            never uploaded.
          </p>
        </div>
      </header>

      <main className="container">
        <section className="panel">
          <label htmlFor="numbers">Paste CINs or LLPINs, one per line</label>
          <textarea
            id="numbers"
            rows="8"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={'L17110MH1973PLC019786\nAAB-1234'}
            spellCheck="false"
            autoCapitalize="characters"
          />
          <div className="actions">
            <button type="button" className="primary" onClick={() => check(text)} disabled={lineCount === 0}>
              Check numbers
            </button>
            <button type="button" onClick={loadExamples}>Try examples</button>
            <button type="button" onClick={clearAll} disabled={!text}>Clear</button>
            <span className="count">
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
          </div>
        </section>

        {results.length > 0 && (
          <section className="results" ref={resultsRef} aria-live="polite">
            <h2>Results</h2>
            {text !== checkedText && (
              <p className="stale">The list has changed. Press “Check numbers” to update the results.</p>
            )}
            <div className="filters">
              {FILTERS.map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  className={`chip ${key}`}
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                >
                  {label} <strong>{key === 'all' ? results.length : results.filter((r) => r.status === key).length}</strong>
                </button>
              ))}
            </div>
            {visible.length === 0 ? (
              <p className="empty">No numbers in this group.</p>
            ) : (
              <ul className="cards">
                {visible.map(({ result, number }) => (
                  <ResultCard key={number} result={result} number={number} onFix={applyFix} />
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="guide">
          <h2>How to read the numbers</h2>
          <div className="columns">
            <article>
              <h3>CIN (21 characters)</h3>
              <p className="sample">L · 17110 · MH · 1973 · PLC · 019786</p>
              <p>Listing status, industry code, state or RoC code, year, company type and registration number.</p>
            </article>
            <article>
              <h3>LLPIN</h3>
              <p className="sample">AAB - 1234</p>
              <p>Three letters, a hyphen and four digits. It does not show the state or year.</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="container">
        <p>
          <strong>Important:</strong> “Format valid” does not mean the company or LLP exists or is active.
          Confirm on the{' '}
          <a href="https://www.mca.gov.in" target="_blank" rel="noreferrer">MCA portal</a>. Code lists are
          compiled from government and secondary sources. This is not an official MCA service.
        </p>
      </footer>
    </>
  )
}