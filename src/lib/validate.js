import { STATE_CODES, STATE_HINTS, NEW_ROC_CODES, COMPANY_TYPES } from './codes.js'

// Upper-case only a-z. toUpperCase() would also turn some look-alike
// characters into normal letters and let a wrong input pass.
function clean(raw) {
  return raw
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // invisible characters from copy-paste
    .trim()
    .replace(/[a-z]/g, (letter) => letter.toUpperCase())
}

function finish(result) {
  let status = 'valid'
  if (result.errors.length) status = 'invalid'
  else if (result.unverified.length) status = 'unverified'
  else if (result.warnings.length) status = 'warning'
  return { ...result, status }
}

const letterOHint = (part) =>
  part.includes('O') ? ' Check for the letter O typed instead of zero.' : ''

function checkCin(value, result, currentYear) {
  result.type = 'Company'

  if (/[\s\-–—./]/.test(value)) {
    result.errors.push('A CIN has no spaces, hyphens, dots or slashes.')
    const stripped = value.replace(/[\s\-–—./]/g, '')
    if (stripped.length === 21) result.suggestion = stripped
    return
  }
  if (value.length !== 21) {
    result.errors.push(`A CIN has 21 characters, but this has ${value.length}.`)
    return
  }

  const listing = value.slice(0, 1)
  const industry = value.slice(1, 6)
  const state = value.slice(6, 8)
  const year = value.slice(8, 12)
  const companyType = value.slice(12, 15)
  const serial = value.slice(15)
  const details = result.details

  if (listing === 'L') details.listing = 'Listed'
  else if (listing === 'U') details.listing = 'Unlisted'
  else result.errors.push(`Position 1 must be L or U, not "${listing}".`)

  if (/^\d{5}$/.test(industry)) details.industryCode = industry
  else result.errors.push(`Positions 2-6 (industry code) must be 5 digits, not "${industry}".${letterOHint(industry)}`)

  if (!/^[A-Z]{2}$/.test(state)) {
    result.errors.push(`Positions 7-8 (state code) must be 2 letters, not "${state}".`)
  } else if (STATE_CODES[state]) {
    details.state = STATE_CODES[state]
  } else {
    const hint = STATE_HINTS[state] ? ` Did you mean ${STATE_HINTS[state]}?` : ''
    result.unverified.push(`State/RoC code "${state}" is not in our list. Please confirm it with MCA.${hint}`)
  }

  if (!/^\d{4}$/.test(year)) {
    result.errors.push(`Positions 9-12 (year) must be 4 digits, not "${year}".${letterOHint(year)}`)
  } else if (Number(year) > currentYear) {
    result.errors.push(`Year of incorporation ${year} is in the future.`)
  } else if (Number(year) < 1850) {
    result.errors.push(`Year of incorporation ${year} is earlier than 1850.`)
  } else {
    details.year = year
  }

  if (COMPANY_TYPES[companyType]) details.companyType = COMPANY_TYPES[companyType]
  else result.errors.push(`Positions 13-15: "${companyType}" is not a recognised company type.`)

  if (!/^\d{6}$/.test(serial)) {
    result.errors.push(`Positions 16-21 (registration number) must be 6 digits, not "${serial}".${letterOHint(serial)}`)
  } else {
    details.registrationNumber = serial
    if (serial === '000000') result.warnings.push('Registration number is all zeros.')
  }

  if (listing === 'L' && ['PTC', 'OPC'].includes(companyType)) {
    result.warnings.push(`Marked as listed, but ${companyType} companies are not usually listed.`)
  }
  if (companyType === 'OPC' && details.year && Number(year) < 2014) {
    result.warnings.push('One Person Companies were introduced in 2014, but the year is earlier.')
  }
  if (NEW_ROC_CODES.includes(state) && details.year && Number(year) < 2026) {
    result.warnings.push(`RoC code ${state} started in 2026, but the year is earlier.`)
  }
  if (state === 'WR') {
    result.warnings.push('Code WR has only weak supporting evidence. Please confirm it with MCA.')
  }
}

function checkLlpin(value, result) {
  result.type = 'LLP'

  if (/^[A-Z]{3}-\d{4}$/.test(value)) {
    result.details.registrationNumber = value
    if (value.endsWith('0000')) result.warnings.push('Number part is all zeros.')
    return
  }

  const compact = value.replace(/[\s\-–—]/g, '')
  if (/^[A-Z]{3}\d{4}$/.test(compact)) {
    result.errors.push('An LLPIN is 3 letters, one normal hyphen, then 4 digits, with no spaces.')
    result.suggestion = `${compact.slice(0, 3)}-${compact.slice(3)}`
  } else {
    result.errors.push(`Not a valid LLPIN. Expected 3 letters, a hyphen and 4 digits, like AAB-1234.${letterOHint(value.slice(3))}`)
  }
}

export function validateIdentifier(raw, currentYear = new Date().getFullYear()) {
  const value = clean(raw)
  const result = {
    input: raw,
    value,
    type: 'Unknown',
    errors: [],
    warnings: [],
    unverified: [],
    details: {},
    suggestion: null,
  }
  const extraCharacters = /[,;:"'|\t]/
  const startsLikeCin = /^[LU]\d/.test(value)

  if (!value) {
    result.errors.push('Nothing to check.')
  } else if (extraCharacters.test(value)) {
    result.errors.push('Extra punctuation or text found. Enter only one CIN or LLPIN per line, without commas, quotes or labels.')
    const trimmed = value.replace(/^["']+|[,;"']+$/g, '')
    if (!extraCharacters.test(trimmed) && validateIdentifier(trimmed, currentYear).status !== 'invalid') {
      result.suggestion = trimmed
    }
  } else if (/^F\d{5}$/.test(value)) {
    result.errors.push('This looks like a foreign company registration number (FCRN), not a CIN or LLPIN.')
  } else if (value.length <= 10 && !startsLikeCin) {
    checkLlpin(value, result)
  } else {
    checkCin(value, result, currentYear)
  }

  return finish(result)
}

export function validateList(text, currentYear) {
  return text
    .split(/\r?\n/)
    .filter((line) => clean(line) !== '')
    .map((line) => validateIdentifier(line, currentYear))
}