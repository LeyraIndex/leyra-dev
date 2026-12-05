// Public calendar hints only. Browser timezone/language do not identify
// the account's actual Genshin server; a manual choice always wins.
const northAndSouthAmerica = new Set('AG AI AR AW BB BL BO BQ BR BS BZ CA CL CO CR CU CW DM DO EC FK GD GF GL GP GT GY HN HT JM KN KY LC MF MQ MS MX NI PA PE PM PR PY SR SV SX TC TT US UY VC VE VG VI'.split(' '));
const asiaPacific = new Set('AF AS AU BD BN BT CN FJ FM GU ID IN JP KH KI KP KR LA LK MH MM MN MP MV MY NC NF NP NR NU NZ PF PG PH PK PN PW SB SG TH TL TO TV VN VU WF WS'.split(' '));
const regional = new Set(['TW','HK','MO']);
const westernAsia = /^(?:Aden|Amman|Baghdad|Bahrain|Beirut|Damascus|Dubai|Famagusta|Gaza|Hebron|Istanbul|Jerusalem|Kuwait|Muscat|Nicosia|Qatar|Riyadh|Tehran|Tel_Aviv|Israel)(?:$|\/)/i;
const utcAliases = /^(?:UTC|GMT|UT|UCT|Zulu|Universal|GMT[+-]?0|Greenwich)$/i;

export function detectCalendarServer({ timeZone = '', languages = [] } = {}) {
  const zone = typeof timeZone === 'string' ? timeZone.trim() : '';
  const [area, city] = zone.split('/');
  if ((area === 'Asia' && /^(?:Taipei|Hong_Kong|Macau|Macao)$/.test(city)) || ['ROC','Hongkong'].includes(zone)) return 'tw';
  if (/^(?:America|US|Canada|Brazil|Chile|Mexico)$/.test(area) ||
    /^(?:Atlantic\/(?:Bermuda|Stanley)|Pacific\/(?:Honolulu|Johnston|Easter|Galapagos|Samoa)|HST|Cuba|Jamaica|Navajo|EST5EDT|CST6CDT|MST7MDT|PST8PDT)$/.test(zone)) return 'america';
  if (area === 'Asia') return westernAsia.test(city ?? '') ? 'europe' : 'asia';
  if (/^(?:Australia|Pacific|Indian)$/.test(area) || ['Japan','Singapore','NZ','ROK','PRC'].includes(zone)) return 'asia';
  if (/^(?:Europe|Africa|Atlantic)$/.test(area) || westernAsia.test(zone) ||
    (zone && !zone.includes('/') && !utcAliases.test(zone) && /^(?:CET|EET|WET|MET|GB|Portugal|Poland|Turkey|Egypt|Libya|Iceland|Eire)$/.test(zone))) return 'europe';

  for (const language of Array.isArray(languages) ? languages : []) {
    let code;
    try { code = new Intl.Locale(language).region; } catch { continue; }
    if (!code) continue;
    if (regional.has(code)) return 'tw';
    if (northAndSouthAmerica.has(code)) return 'america';
    if (asiaPacific.has(code)) return 'asia';
    // Europe is also the safe default for unrecognized country hints.
    return 'europe';
  }
  return 'europe';
}

export function browserCalendarServer() {
  let timeZone;
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  const navigator = globalThis.navigator;
  return detectCalendarServer({
    timeZone,
    languages: navigator?.languages?.length ? Array.from(navigator.languages) :
      navigator?.language ? [navigator.language] : [],
  });
}
