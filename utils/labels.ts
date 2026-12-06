/**
 * utils/labels.ts — связь доменных значений с ключами словаря.
 *
 * Доменные перечисления (`ElementType`, `WeaponType`) не должны встречаться
 * в разметке строкой `t('element.' + element)`: компилятор тогда не проверит ключ.
 * Таблица `Record<ElementType, MessageKey>` проверяет полноту на этапе типов.
 */

import type { MessageKey } from '~/locales/ru'
import type { ElementType, WeaponType } from '~/types/les'
import type { ShareCodeErrorCode } from './shareCode'

/** «Пиро», «Гидро», … */
export const ELEMENT_KEYS: Record<ElementType, MessageKey> = {
  pyro: 'element.pyro',
  hydro: 'element.hydro',
  anemo: 'element.anemo',
  electro: 'element.electro',
  dendro: 'element.dendro',
  cryo: 'element.cryo',
  geo: 'element.geo'
}

/** «Одноручный меч», «Двуручный меч», … */
export const WEAPON_TYPE_KEYS: Record<WeaponType, MessageKey> = {
  sword: 'weaponType.sword',
  claymore: 'weaponType.claymore',
  polearm: 'weaponType.polearm',
  bow: 'weaponType.bow',
  catalyst: 'weaponType.catalyst'
}

/**
 * Машинный код ошибки кодека → ключ словаря (шаг 7, таблица §6.4).
 *
 * `Record<ShareCodeErrorCode, MessageKey>` проверяет полноту на этапе типов: новый
 * код ошибки в `shareCode.ts` не соберётся, пока для него нет текста, а текст
 * с неправильным ключом не пройдёт проверку `MessageKey`. Формулировки в `locales/*`
 * совпадают с таблицей канона дословно.
 */
export const CODE_ERROR_KEYS: Record<ShareCodeErrorCode, MessageKey> = {
  empty: 'calc.code.error.empty',
  too_long: 'calc.code.error.tooLong',
  invalid_alphabet: 'calc.code.error.alphabet',
  decode_failed: 'calc.code.error.damaged',
  version: 'calc.code.error.version',
  unknown_character: 'calc.code.error.unknownCharacter',
  unknown_weapon: 'calc.code.error.unknownWeapon',
  weapon_without_character: 'calc.code.error.weaponWithoutCharacter',
  weapon_mismatch: 'calc.code.error.weaponMismatch',
  duplicate_character: 'calc.code.error.duplicateCharacter',
  duplicate_group: 'calc.code.error.duplicateGroup',
  too_many_adjustments: 'calc.code.error.tooManyAdjustments'
}
