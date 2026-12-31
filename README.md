# CIN & LLPIN Checker

Check and decode many Indian company (CIN) and LLP (LLPIN) numbers at once. Built for CAs, lawyers and business owners as a take-home assignment for FileSure.

**Live site:** https://cin-llpin-checker-app.vercel.app/

> "Format valid" does **not** mean the company or LLP exists or is active. Confirm on the [MCA portal](https://www.mca.gov.in). This is not an official MCA service.

## Features

- Paste CINs and LLPINs, one per line, in any mix
- Shows company or LLP, listing status, state, year of incorporation and company type
- Explains which part of an invalid number is wrong
- Suggests fixes for some mistakes, such as a missing LLPIN hyphen
- Filters results by status
- Works on laptop and mobile
- Runs entirely in the browser: no backend or database, and pasted numbers are not uploaded

## Result statuses

| Status | Meaning |
|---|---|
| Format valid | All checks pass |
| Warning | Format passes, but the combination is unusual |
| Needs confirmation | The state/RoC code is not in our list |
| Invalid | One or more errors |

## Validation rules

### CIN (21 characters), for example `L17110MH1973PLC019786`

| Position | Field | Rule |
|---|---|---|
| 1 | Listing status | `L` (listed) or `U` (unlisted) |
| 2-6 | Industry code | 5 digits |
| 7-8 | State or RoC code | 2 letters; unknown codes need confirmation |
| 9-12 | Year of incorporation | 1850 to the current year |
| 13-15 | Company type | PLC, PTC, OPC, GOI, SGC, NPL, FLC, FTC, GAP, GAT, ULL or ULT |
| 16-21 | Registration number | 6 digits |

Warnings are shown for: a listed `PTC` or `OPC`, an `OPC` dated before 2014, a 2026 RoC code with an earlier year, the code `WR` (weak evidence), and an all-zero number.

### LLPIN, for example `AAB-1234`

Three letters, a hyphen and four digits. An LLPIN does not encode state, year or listing status, so these are not guessed.

Lowercase letters and spaces around a number are accepted.

## Sources

No official MCA specification for either format was found, and no official list of state codes.

- [MoSPI ASI instructions](https://www.mospi.gov.in/sites/default/files/publication_reports/instruction_for_filling_part-I-II_ASI_Schd16-17.pdf) (government): CIN structure and most company types. `OPC` comes from secondary sources.
- [PIB press release](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2210213) (government): new RoC offices from 16 February 2026. It does not list their CIN codes.
- [LLP Rules 2009](https://ibclaw.in/llp-rules-2009/) (copy): LLPINs are issued in one series. The rules give no character pattern.
- State/RoC codes and the `AAA-0000` LLPIN pattern come from secondary sources.

## Limitations

- A made-up number in the correct format will pass. There is no lookup against MCA records.
- The state/RoC code list may be incomplete or contain errors.
- The industry code is only checked for 5 digits, not against the NIC list.
- Foreign LLP numbers (FLLPIN) are not supported.
- Numbered lists and labels such as `CIN:` are not removed automatically.
- Duplicate lines are not flagged.

## Technologies

React, Vite, JavaScript, plain CSS, Vitest, Oxlint. Hosted on Vercel.

## Run locally

Requires Node.js 22.12 or higher. After cloning the repository, run these in the project folder:

```bash
npm install
npm run dev
```

| Command | Purpose |
|---|---|
| `npm test` | Run the tests |
| `npm run build` | Create the production build in `dist/` |
| `npm run lint` | Check the code for likely mistakes |

## Project structure

```
src/
  lib/
    codes.js           State and company type lists
    validate.js        Validation rules
    validate.test.js   Tests
  components/
    ResultCard.jsx     One result
  App.jsx              Main page
  index.css            Styling
ai-chats/              AI conversations used to build this project
```

## Use of AI

This project was built with help from Claude (Anthropic): research, code, tests and documentation. The conversation is in [`ai-chats/`](ai-chats/).
