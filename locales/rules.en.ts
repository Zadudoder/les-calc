import type { RulesContent } from './rules.ru'

/**
 * Содержимое страницы правил — английская версия.
 *
 * Написано вручную, не машинным переводом. Термины LES / L / E не переводим,
 * названия персонажей — официальные английские. Десятичный разделитель — точка
 * (в русской версии запятая), поэтому числа в таблицах отличаются.
 *
 * Тип `RulesContent` гарантирует: если в русской версии появится новая секция
 * или новый вид блока, английская не соберётся, пока её не дополнят.
 */
export const rulesEn: RulesContent = {
  h1: 'LES rules*',
  footnote:
    '*LES is an unofficial name for this system, invented by its creator. It stands for Legendary Epic Sum.',
  sections: [
    {
      id: 'creator',
      title: 'Rules from the creator',
      blocks: [
        {
          kind: 'formula',
          text: 'L + E = S',
          note: 'In Russian the same formula is written «Л + Э = Сумма»: legends plus epics.',
        },
        {
          kind: 'paragraph',
          text: 'L is the legendary part: event 5★ characters, standard 5★ characters, 5★ weapons and level bonuses for 5★. E is the epic part: 4★ characters, 4★ weapons and level bonuses for 4★.',
        },
        {
          kind: 'paragraph',
          text: 'A point is one copy: 1 for a copy of an event 5★ or an event 5★ weapon. Fractions are counted in quarters: 0.25, 0.5, 0.75. Inside a slot we show LES = L + E without adjustments; adjustments are shared by the whole team.',
        },
        {
          kind: 'table',
          caption: 'Cost table: what each category is worth',
          head: ['Category', 'Cost', 'Examples'],
          rows: [
            ['Event 5★ character', '1 per copy', 'C0 = 1, C1 = 2, …, C6 = 7'],
            ['Standard 5★ character', 'fixed ranges', 'C0–C1 = 0, C2–C3 = 0.5, C4–C5 = 1, C6 = 2'],
            ['Event 5★ weapon', '1 per copy', 'R1 = 1, …, R5 = 5'],
            ['Standard 5★ weapon', '0.5 per copy', 'R1 = 0.5, …, R5 = 2.5'],
            ['Regular 4★ character', '+0.25 from C3', 'C0–C2 = 0, C3 = 0.25, C4 = 0.5, C5 = 0.75, C6 = 1'],
            ['Paid 4★ weapon (weapon banner, Battle Pass)', 'R1 = 0, then +0.25', 'R1 = 0, R2 = 0.25, …, R5 = 1'],
            ['Free 4★ and 3★ weapon (crafted, event, quest, standard)', '0', 'any'],
            ['Traveler', '0', 'copies 0, no constellations'],
            ['Aloy and Mannequins', '0', 'copies 0, level 95/100 goes to L'],
            ['10 free 4★ characters', '0', 'list below'],
            ['Level 95 / 100', '+0.5 / +1', 'into L for 5★, into E for 4★'],
            ['Selector', 'manually, with an adjustment', '−1 / −0.5 / −0.25'],
          ],
        },
        {
          kind: 'paragraph',
          text: 'Standard 5★ characters (8): Diluc, Jean, Qiqi, Mona, Keqing, Tighnari, Dehya, Mizuki.',
        },
        {
          kind: 'paragraph',
          text: '10 free 4★ characters: Fischl, Xiangling, Beidou, Noelle, Ningguang, Xingqiu, Razor, Bennett, Barbara, Sucrose. Their copies and constellations cost 0.',
        },
        {
          kind: 'paragraph',
          text: 'Always 0: the Traveler, Aloy and Mannequins (for copies), free 4★ characters, and crafted, event, quest and standard 4★ and 3★ weapons.',
        },
        {
          kind: 'paragraph',
          text: 'Level 95 adds +0.5, level 100 adds +1. The bonus goes into L for 5★ and into E for 4★, and it applies to everyone, including the Traveler, Aloy and Mannequins. Weapons have no level: only refinement counts.',
        },
        {
          kind: 'paragraph',
          text: 'A selector is a free character or constellation. It is free in LES, so the calculator subtracts it manually with an adjustment: −1 for an event 5★, −0.5 for a standard 5★, −0.25 for a 4★. If the copy already costs 0, there is nothing to subtract and you add no adjustment.',
        },
        {
          kind: 'example',
          title: 'Mavuika example',
          formula: '2 + 3 = 5',
          note: 'Mavuika C0 with her R1 signature weapon, C6 Chevreuse, C6 Iansan, C6 Ororon, all with available weapons. L = 2, E = 3, 5 in total.',
        },
        {
          kind: 'example',
          title: 'Level bonus inside L',
          formula: 'L = 2 + 1 = 3',
          note: 'Mavuika C1 at level 100: 1 for C0, 1 more for C1 and +1 for level 100.',
        },
        {
          kind: 'example',
          title: 'Standard 5★ with a level',
          formula: 'L = 0.5 + 0.5 = 1',
          note: 'Standard 5★ at C2 and level 95: the C2–C3 range gives 0.5, level 95 adds another 0.5.',
        },
        {
          kind: 'example',
          title: 'C6 Chongyun with an adjustment',
          formula: 'E = 1 − 1 = 0',
          note: 'C6 Chongyun is a regular 4★, so her constellations are worth E = 1. If they do not affect the team, add a −1 adjustment with the reason “does not affect the team”: the total becomes 0 while E stays the same — adjustments are never redistributed between L and E.',
        },
      ],
    },
    {
      id: 'implementation',
      title: 'Additions and how the site implements them',
      blocks: [
        {
          kind: 'paragraph',
          text: 'Privacy: the site collects no personal data, requires no sign-up and stores no user information on the server. Teams, theme and other settings stay in your browser’s localStorage. No cookies are used: the language is part of the address (/en). Technical server logs (IP, time, request) may be kept so the site works and stays secure; they are not used for analytics or advertising.',
        },
        { kind: 'disclaimer' },
        {
          kind: 'paragraph',
          text: 'Character and weapon data and icons come from a snapshot of patch 7.2 by Yatta (Project Amber). The site is non-commercial; the archive and API links are below.',
        },
        {
          kind: 'links',
          items: [
            { key: 'yattaCharacters', label: 'Yatta: characters' },
            { key: 'yattaWeapons', label: 'Yatta: weapons' },
            { key: 'ambr', label: 'Project Amber' },
            { key: 'enka', label: 'GitHub: API docs' },
          ],
        },
      ],
    },
    {
      id: 'howto',
      title: 'How to use the calculator',
      blocks: [
        {
          kind: 'list',
          ordered: true,
          items: [
            'Build a team: click an empty slot, pick a character in the catalogue, then pick a weapon for that slot.',
            'Set the constellation, the level (90, 95 or 100) and the weapon refinement (R1–R5).',
            'Add adjustments if some constellations or refinements do not affect the team or came from a selector.',
            'Copy the team code with the button under the adjustments and send it to a friend; the friend pastes it into the field at the top.',
            'Add several teams (up to 10) and compare their LES.',
          ],
        },
      ],
    },
    {
      id: 'selector',
      title: 'How selectors are counted now',
      blocks: [
        {
          kind: 'paragraph',
          text: 'The first version has no separate “from a selector” control: you add an adjustment yourself with the right minus and a reason. Here is what to subtract:',
        },
        {
          kind: 'table',
          caption: 'Selector hints',
          head: ['What came from a selector', 'How much to subtract'],
          rows: [
            ['Event 5★ character (C0)', '−1'],
            ['Standard 5★ character', '−0.5'],
            ['4★ character', '−0.25'],
          ],
        },
        {
          kind: 'paragraph',
          text: 'If the copy already costs 0 — a standard 5★ at C0–C1, a 4★ at C0–C2, a free 4★, Aloy, the Mannequins, the Traveler — there is nothing to subtract, so add no adjustment. A separate control may appear later, but the rule will stay the same.',
        },
      ],
    },
    {
      id: 'code',
      title: 'Team code',
      blocks: [
        {
          kind: 'paragraph',
          text: 'A code is a short string that holds one team: characters, constellations, levels, weapons, refinements and adjustments.',
        },
        {
          kind: 'list',
          items: [
            'Copy: the “Copy code” button under the team’s adjustments.',
            'Paste: the “Paste code” field at the top of the page — the team is added to the end of the list.',
            'The code contains no personal data, only catalogue numbers and the reasons you typed for adjustments.',
            'Site updates never break old codes: any of them can still be read.',
          ],
        },
      ],
    },
    {
      id: 'links',
      title: 'Links',
      blocks: [
        {
          kind: 'links',
          items: [
            { key: 'telegram', label: 'Zadudoder' },
            { key: 'video', label: 'Miron MinMax video' },
            { key: 'repo', label: 'Project repository' },
          ],
        },
      ],
    },
  ],
}
