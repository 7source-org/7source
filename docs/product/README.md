# The site

The institutional site of 7Source (`7source.org`). 7Source is a **Supporting ministry** of the Seventh-day Adventist Church:
members who create free tools for the church to serve and share the gospel. The site exists to earn the trust of people who
do not know 7Source yet. Terms are in [`GLOSSARY.md`](../../GLOSSARY.md). The [changelog](../../CHANGELOG.md) lists what
each version includes.

## Pages

| Page      | Its job                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------- |
| Home      | Say who 7Source is and what it makes: Advenia, ready to use, and PuzzleShaper, in development     |
| About     | Answer people who want to check who 7Source is, how it relates to the church, and how to reach it |
| Privacy   | Say what the site receives and let the visitor turn measurement off                               |
| Not found | Lead back to the home page and the tools                                                          |

"Tools" in the menu leads to Advenia on the home page (`#advenia`) and "Contact" to the end of About (`#contact`). Both
anchors are the same in the three languages.

## What the site says, and what it does not

- The church's official emblem is never used, and nothing suggests an official link to its administration.
- 7Source does not receive tithe or pledges. Only the footer says so.
- Nothing mentions funding, pay, jobs or spare time, and 7Source does not ask for help.
- People and schedules in the Advenia example are fictional, and the page says so. So is the church of the PuzzleShaper
  magazine, drawn for the site and not made by PuzzleShaper. Its puzzles are in `src/components/magazine/puzzles.ts`.
- PuzzleShaper is always shown as in development, with no link, date or waiting list.
- The name is always written **7Source**; the brand has no slogan.
- The date on Privacy, in `SiteFacts` of each `messages/*.json`, is the day the current text was published.

## Visual identity

The 7Source design system, maintained apart from this repository, is the source of truth for logo, colors, typography,
tokens and voice.

- Its sample copy and data are placeholders, never facts about 7Source.
- Voice: clear and close; in Portuguese, 7Source speaks as "nós" and the reader is "você"; short titles in sentence case.
  English and Spanish keep the same tone.
- `src/app/theme.css` holds its tokens, followed by the tones of the pixel drawings (`--px1` to `--px16`) and the surfaces
  the site adds. A section that stays navy in both themes uses the class `on-deep`, which also lightens links, focus and
  drawings.
- The motif is a seed of pixels that becomes a tree, from "The seed is the word of God" (Luke 8:11).
- Logos and icons come from the brand kit's files. Never type "7Source" in a font in place of the logo.
