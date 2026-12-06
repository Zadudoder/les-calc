import type { MessageKey } from './ru'

/**
 * Английский словарь.
 *
 * Тип `Record<MessageKey, string>` — это проверка полноты: если в `ru.ts` появится
 * новый ключ, `pnpm typecheck` упадёт, пока он не переведён здесь.
 * EN пишется вручную, не машинным переводом; термины LES / L / E не переводим.
 */
export const en: Record<MessageKey, string> = {
  'nav.home': 'Home',
  'nav.label': 'Main navigation',
  'nav.rules': 'Rules',
  'nav.calc': 'Calculator',
  'nav.menu': 'Menu',
  'nav.openMenu': 'Open menu',

  'skip.toContent': 'Skip to content',

  'header.tagline': 'Team calculator',

  'home.badge': 'Community tool',
  'home.title': 'LES — a calculator for the cost of a team in the new system',
  'home.videoLabel': 'Miron MinMax',
  'home.videoTitle': 'Video by Miron MinMax about the LES system',
  'home.videoPlay': 'Play video',
  'home.videoFallback': 'Open on YouTube',
  'home.ctaRules': 'Rules',
  'home.ctaCalc': 'Calculate',
  'home.formula': 'where L covers legendaries and 5★ weapons, E covers epics and 4★ weapons.',

  'seo.ogAlt': 'LES: L + E = S — team calculator',

  'theme.system': 'System theme',
  'theme.light': 'Light theme',
  'theme.dark': 'Dark theme',
  'theme.switch': 'Switch theme',

  'lang.ru': 'Русский',
  'lang.en': 'English',
  'lang.switch': 'Switch to Russian',

  'common.close': 'Close',
  'common.cancel': 'Cancel',
  'common.newTab': 'Opens in a new tab',
  'common.toHome': 'Go to home',
  'common.toCalc': 'Go to calculator',
  'common.notFound.title': 'Page not found',
  'common.notFound.text': 'This page does not exist or has moved.',
  'common.error.title': 'Something went wrong',
  'common.error.text': 'Reload the page or go back to the home page.',
  'common.stub': 'This section is under construction — content will appear later.',

  'footer.about': 'About',
  'footer.links': 'Links',
  'footer.telegram': 'Zadudoder',
  'footer.video': 'Video by Miron MinMax',
  'footer.repo': 'Project repository',
  'footer.disclaimer':
    'LES is an unofficial fan project made by the community. This site is not affiliated with HoYoverse (Cognosphere Pte. Ltd.) and is not endorsed by it. All rights to characters, weapons, icons and game terms belong to HoYoverse.',

  'rarity.label': 'Rarity: {n}',

  'page.home.title': 'LES — Genshin Impact team cost calculator',
  'page.home.lead':
    'Calculates the cost of a Genshin Impact team with the LES system: L for legendaries, E for epics, plus manual adjustments. No sign-up, no data collection.',
  'page.rules.title': 'LES system rules',
  'page.rules.lead':
    'How LES is calculated: L and E, the cost table, examples, the selector, team codes and privacy.',

  'rules.video': 'Video with the system',

  // --- Calculator: catalog, slots, adjustments (step 5) ---
  'calc.dataWarning':
    'Data counters do not match version.json: {characters} characters, {weapons} weapons. Rebuild the data with pnpm data:build.',

  // Team code: field, import, errors (step 7, §3.6.2, table §6.4).
  'calc.code.placeholder': 'Paste code',
  'calc.code.import': 'Paste code',
  'calc.code.paste': 'Paste from clipboard',
  'calc.code.clear': 'Clear code',
  'calc.code.success': 'Team added',
  'calc.code.invalid': 'The code is invalid or incompatible',
  'calc.code.readFailed': 'Could not read the clipboard — paste the code manually',
  'calc.code.copyFailedTitle': 'Could not copy the code',
  'calc.code.copyFailedText':
    'The browser did not allow clipboard access. Select the code below and copy it manually: Ctrl+C or ⌘+C.',
  'calc.code.fallbackLabel': 'Team code',
  'calc.code.selectAll': 'Select all',
  'calc.code.error.empty': 'Paste a code',
  'calc.code.error.tooLong': 'The code is too long',
  'calc.code.error.alphabet': 'The code contains invalid characters',
  'calc.code.error.damaged': 'The code is damaged',
  'calc.code.error.version': 'Code from a newer version',
  'calc.code.error.unknownCharacter': 'Unknown character',
  'calc.code.error.unknownWeapon': 'Unknown weapon',
  'calc.code.error.weaponWithoutCharacter': 'Weapon selected without a character',
  'calc.code.error.weaponMismatch': 'Weapon type mismatch',
  'calc.code.error.duplicateCharacter': 'Duplicate character in the team',
  'calc.code.error.duplicateGroup': 'Only one Traveler or one Mannequin per team',
  'calc.code.error.tooManyAdjustments': 'Too many adjustments',

  'catalog.panel': 'Filters',
  'catalog.search': 'Search…',
  'catalog.empty': 'Nothing found',
  'catalog.character': 'Character',
  'catalog.weapon': 'Weapon',
  'catalog.already': 'Already in the team',
  'catalog.showFilters': 'Expand catalog',
  'catalog.hideFilters': 'Collapse catalog',
  'catalog.mode': 'Catalog mode',
  'catalog.release': 'Release date',
  'catalog.dateSortNewest': 'Release date: newest first',
  'catalog.dateSortOldest': 'Release date: oldest first',
  'catalog.dateSortSwitch': 'Switch date order',
  'catalog.rarity': 'Rarity',
  'catalog.rarityToggle': 'Rarity {n}',
  'catalog.element': 'Element',
  'catalog.allElements': 'All elements',
  'catalog.clearSearch': 'Clear search',
  'catalog.found': 'Found: {n}',
  'catalog.emptyHint': 'Reset the filters — no card matches them.',
  'catalog.resetFilters': 'Reset filters',
  'catalog.weaponHint': 'Choose a character first.',
  'catalog.chooseSlot': 'Choose a slot in a team first.',
  'catalog.target': 'Choosing:',
  'catalog.noTarget': 'No slot selected — tap a field in a team.',
  'catalog.toSquad': 'Back to team',
  'catalog.done': 'Done',

  'slot.slotN': 'Slot {n}',
  'slot.character': 'Character',
  'slot.weapon': 'Weapon',
  'slot.level': 'Level',
  'slot.constellation': 'Constellation',
  'slot.refinement': 'Refinement',
  'slot.choosing': 'Choosing',
  'slot.chooseCharacter': 'Choose character',
  'slot.chooseWeapon': 'Choose weapon',
  'slot.chooseCharacterNamed': 'Choose character: {name}',
  'slot.chooseWeaponNamed': 'Choose weapon: {name}',
  'slot.clearCharacter': 'Remove character',
  'slot.clearWeapon': 'Remove weapon',
  'slot.characterRemoved': 'Character removed: {name}',
  'slot.weaponRemoved': 'Weapon removed: {name}',
  'slot.weaponReset': 'Weapon removed — it does not fit the character type: {name}',

  'squad.addTeam': 'Add team',
  'squad.add': 'Teams',
  'squad.limit': 'The limit of 10 teams is reached',
  'squad.title': 'Team #{n}',
  'squad.conditions': 'Adjustments',
  'squad.emptyTitle': 'No teams yet',
  'squad.emptyText': 'Add a team to start calculating.',
  'squad.conditionsShort': 'adjustments',
  'squad.rawTotal': 'Raw total: {value}',
  'squad.exceeds': 'Adjustments exceed the cost by {value}',

  // Team actions and confirmations (step 6, §3.6.9).
  'squad.duplicate': 'Duplicate team #{n}',
  'squad.clear': 'Clear team #{n}',
  'squad.delete': 'Delete team #{n}',
  'squad.confirm.duplicateTitle': 'Duplicate team #{n}?',
  'squad.confirm.duplicateText': 'A copy with the same characters, weapons and adjustments will be created.',
  'squad.confirm.duplicate': 'Duplicate',
  'squad.confirm.clearTitle': 'Clear team #{n}?',
  'squad.confirm.clearText': 'All slots and adjustments will be reset.',
  'squad.confirm.clear': 'Clear',
  'squad.confirm.deleteTitle': 'Delete team #{n}?',
  'squad.confirm.deleteText': 'This action cannot be undone.',
  'squad.confirm.delete': 'Delete',

  // Team code in the card (step 7, §3.6.8).
  'squad.copy': 'Copy code',
  'squad.copy.success': 'Team #{n} code copied',

  // localStorage (step 6, §3.6.10 and §7.8).
  'storage.unavailable': 'Could not save. The calculator keeps working, but your data will not be saved.',
  'storage.brokenBackup': 'Saved teams are corrupted; a copy was kept separately. Started with one empty team.',
  'storage.broken': 'Saved teams are corrupted and could not be restored. Started with one empty team.',

  'conditions.add': 'Add adjustment',
  'conditions.reason': 'Reason',
  'conditions.hint': 'Selector: −1 for event 5★, −0.5 for standard 5★, −0.25 for 4★',
  'conditions.value': 'Value',
  'conditions.remove': 'Remove adjustment',
  'conditions.limit': 'At most 10 adjustments',
  'conditions.reasonPlaceholder': "C6 Chongyun doesn't matter",
  'conditions.increase': 'Increase by 0.25',
  'conditions.decrease': 'Decrease by 0.25',
  'conditions.counter': '{n} of 32',

  'element.pyro': 'Pyro',
  'element.hydro': 'Hydro',
  'element.anemo': 'Anemo',
  'element.electro': 'Electro',
  'element.dendro': 'Dendro',
  'element.cryo': 'Cryo',
  'element.geo': 'Geo',

  'weaponType.sword': 'Sword',
  'weaponType.claymore': 'Claymore',
  'weaponType.polearm': 'Polearm',
  'weaponType.bow': 'Bow',
  'weaponType.catalyst': 'Catalyst',

  'common.undo': 'Undo',
  'common.reset': 'Reset',

  'page.calc.title': 'LES team calculator',
  'page.calc.lead':
    'Build a team of four characters and weapons, add adjustments and get the LES.',
}
