const STATUS = {
  valid: 'Format valid',
  warning: 'Warning',
  unverified: 'Needs confirmation',
  invalid: 'Invalid',
}

const TYPES = { Company: 'Company', LLP: 'Limited Liability Partnership', Unknown: 'Not identified' }

function getDetails({ type, value, details, status }) {
  if (type === 'LLP') {
    if (status === 'invalid') return []
    return [
      ['Listing status', 'Not applicable to LLPs'],
      ['State', 'Not encoded in LLPIN'],
      ['Year of incorporation', 'Not encoded in LLPIN'],
      ['Company type', 'Not applicable (LLP)'],
    ]
  }

  // Nothing could be read, for example when the length is wrong
  if (Object.keys(details).length === 0) return []

  const unknownState = status !== 'invalid' && !details.state
  return [
    ['Listing status', details.listing],
    ['State', unknownState ? `Unverified code ${value.slice(6, 8)}` : details.state],
    ['Year of incorporation', details.year],
    ['Company type', details.companyType],
    ['Industry code', details.industryCode],
    ['Registration number', details.registrationNumber],
  ]
}

function Messages({ kind, title, items }) {
  if (items.length === 0) return null
  return (
    <div className={`messages ${kind}`}>
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export default function ResultCard({ result, number, onFix }) {
  const rows = getDetails(result)

  return (
    <li className={`card ${result.status}`}>
      <div className="card-head">
        <div>
          <p className="identifier">{result.value}</p>
          <p className="meta">
            #{number} · {TYPES[result.type]}
          </p>
        </div>
        <span className={`badge ${result.status}`}>{STATUS[result.status]}</span>
      </div>

      <Messages kind="invalid" title="Errors" items={result.errors} />
      <Messages kind="unverified" title="Needs confirmation" items={result.unverified} />
      <Messages kind="warning" title="Warnings" items={result.warnings} />

      {result.suggestion && (
        <button type="button" className="fix" onClick={() => onFix(result)}>
          Use suggested fix: <code>{result.suggestion}</code>
        </button>
      )}

      {rows.length > 0 && (
        <>
          {result.status === 'invalid' && <p className="meta">Readable parts of this invalid number:</p>}
          <dl className="details">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </li>
  )
}