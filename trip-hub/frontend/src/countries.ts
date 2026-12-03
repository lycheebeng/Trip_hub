// ISO 3166-1 alpha-2 codes; English names come from the browser, so no country-list dependency.
const CODES = `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ
BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE
EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR
HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS
LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL
NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI
SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY
UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW`.split(/\s+/)

// Only currencies in backend/app/data/fx_rates.json; adding others needs rates first (spec 1a).
const CURRENCY_CODES: Record<string, string[]> = {
  EUR: `AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK AD MC SM VA ME
        AX GF GP MQ YT RE PM BL MF TF`.split(/\s+/),
  USD: 'US EC SV PR GU VI AS MP TL FM MH PW TC VG BQ UM IO'.split(' '),
  AUD: 'AU KI NR TV CX CC NF HM'.split(' '),
  GBP: ['GB'],
  JPY: ['JP'],
  SGD: ['SG'],
  MYR: ['MY'],
  THB: ['TH'],
}

const names = new Intl.DisplayNames(['en'], { type: 'region' })
const nameOf = (code: string) => names.of(code) ?? code

export const COUNTRY_NAMES = CODES.map(nameOf).sort((a, b) => a.localeCompare(b))

const CURRENCY_BY_NAME = new Map(
  Object.entries(CURRENCY_CODES).flatMap(([currency, codes]) =>
    codes.map((code) => [nameOf(code).toLowerCase(), currency] as const),
  ),
)

export const currencyForCountry = (text: string) => CURRENCY_BY_NAME.get(text.trim().toLowerCase())
