import { describe, it, expect } from 'vitest'
import { validateIdentifier, validateList } from './validate.js'

const check = (input) => validateIdentifier(input, 2026)

describe('format valid', () => {
  it.each([
    'L17110MH1973PLC019786',
    'L74899DL1974GOI007417',
    'L17110MH1892PLC000089',
    'L27203OR1981GOI000920',
    'U52100UT2025PTC019140',
    'U62099DC2026PTC470893',
    '  l17110mh1973plc019786  ',
    '\u200BL17110MH1973PLC019786',
    'AAB-1234',
    'aab-1234',
  ])('%j', (input) => {
    expect(check(input).status).toBe('valid')
  })
})

describe('invalid', () => {
  it.each([
    ['L17110MH1973PLC01978', '21 characters'],
    ['L17110MH1973PLC0197866', '21 characters'],
    ['X17110MH1973PLC019786', 'L or U'],
    ['L1711OMH1973PLC019786', 'letter O'],
    ['L17110M11973PLC019786', '2 letters'],
    ['L17110MH2027PLC019786', 'future'],
    ['L17110MH1849PLC019786', 'earlier than 1850'],
    ['L17110MH1973ABC019786', 'company type'],
    ['L17110MH1973PLC01978A', '6 digits'],
    ['L17110 MH1973PLC019786', 'no spaces'],
    ['L17110MH1973PLC0１9786', '6 digits'],
    ['AAB1234', 'hyphen'],
    ['AAB–1234', 'hyphen'],
    ['AA-1234', 'LLPIN'],
    ['AA1-1234', 'LLPIN'],
    ['AAB-12345', 'LLPIN'],
    ['AAB-12O4', 'letter O'],
    ['ſſſ-1234', 'LLPIN'],
    ['F01234', 'foreign company'],
  ])('%j', (input, message) => {
    const result = check(input)
    expect(result.status).toBe('invalid')
    expect(result.errors.join(' ')).toContain(message)
  })
})

describe('unverified state codes', () => {
  it.each(['XX', 'CG', 'UK'])('%s is unverified, not invalid or valid', (code) => {
    const result = check(`U72200${code}2020PTC123456`)
    expect(result.status).toBe('unverified')
    expect(result.errors).toEqual([])
    expect(result.details.state).toBeUndefined()
  })

  it('an error outranks an unknown code', () => {
    expect(check('U72200XX2020ABC123456').status).toBe('invalid')
  })
})

describe('warnings', () => {
  it.each([
    'L72200KA2020PTC123456',
    'U72200KA2010OPC123456',
    'U72200DC2015PTC123456',
    'U72200WR2026PTC123456',
    'U72200KA2020PTC000000',
    'AAB-0000',
  ])('%s', (input) => {
    const result = check(input)
    expect(result.status).toBe('warning')
    expect(result.errors).toEqual([])
  })
})

describe('details and lists', () => {
  it('decodes a company', () => {
    expect(check('L17110MH1973PLC019786').details).toEqual({
      listing: 'Listed',
      industryCode: '17110',
      state: 'Maharashtra',
      year: '1973',
      companyType: 'Public Limited Company',
      registrationNumber: '019786',
    })
  })

  it('suggests a fix for a missing hyphen', () => {
    expect(check('aab1234').suggestion).toBe('AAB-1234')
  })

  it('skips blank lines and handles Windows line breaks', () => {
    expect(validateList('AAB-1234\r\n\r\n  \r\nAAC-0001\r\n', 2026)).toHaveLength(2)
  })
})
describe('messy pasted input', () => {
  it.each([
    ['L17110MH1973PLC019786,', 'L17110MH1973PLC019786'],
    ['"AAB-1234"', 'AAB-1234'],
  ])('%j is invalid but offers a fix', (input, fix) => {
    const result = check(input)
    expect(result.status).toBe('invalid')
    expect(result.suggestion).toBe(fix)
  })

  it.each(['AAB-1234, AAC-5678', 'CIN: L17110MH1973PLC019786'])('%j is rejected', (input) => {
    const result = check(input)
    expect(result.status).toBe('invalid')
    expect(result.errors[0]).toContain('one CIN or LLPIN per line')
  })

  it('treats a cut-off CIN as a CIN', () => {
    expect(check('L17110MH').errors[0]).toContain('21 characters')
  })
})