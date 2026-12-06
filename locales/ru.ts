/**
 * Русский словарь.
 *
 * Ключи плоские и с точками (`nav.rules`), а не вложенный объект: так `keyof` даёт
 * готовый союз литералов, `t('nav.rules')` проверяется компилятором, а `en.ts`
 * обязан покрыть все ключи (`Record<MessageKey, string>`).
 *
 * Имена персонажей и оружия сюда не входят — они берутся из данных.
 * Кириллическая плюрализация — `utils/plural.ts` (шаг 4).
 */
export const ru = {
  'nav.home': 'Главная',
  'nav.label': 'Основная навигация',
  'nav.rules': 'Правила',
  'nav.calc': 'Калькулятор',
  'nav.menu': 'Меню',
  'nav.openMenu': 'Открыть меню',

  'skip.toContent': 'К содержимому',

  'header.tagline': 'Калькулятор отрядов',

  'home.badge': 'Инструмент сообщества',
  'home.title': 'LES — калькулятор для подсчёта стоимости отряда по новой системе',
  'home.videoLabel': 'Miron MinMax',
  'home.videoTitle': 'Видео Miron MinMax о системе LES',
  'home.videoPlay': 'Смотреть видео',
  'home.videoFallback': 'Открыть на YouTube',
  'home.ctaRules': 'Правила',
  'home.ctaCalc': 'Считать',
  'home.formula': 'где L — легендарки и 5★ оружие, E — эпики и 4★ оружие.',

  'seo.ogAlt': 'LES: L + E = S — калькулятор отрядов',

  'theme.system': 'Системная тема',
  'theme.light': 'Светлая тема',
  'theme.dark': 'Тёмная тема',
  'theme.switch': 'Переключить тему',

  'lang.ru': 'Русский',
  'lang.en': 'English',
  'lang.switch': 'Переключить на English',

  'common.close': 'Закрыть',
  'common.cancel': 'Отмена',
  'common.newTab': 'Открывается в новой вкладке',
  'common.toHome': 'На главную',
  'common.toCalc': 'В калькулятор',
  'common.notFound.title': 'Страница не найдена',
  'common.notFound.text': 'Такой страницы нет или она переехала.',
  'common.error.title': 'Что-то сломалось',
  'common.error.text': 'Обновите страницу или вернитесь на главную.',
  'common.stub': 'Раздел в разработке — содержимое появится позже.',

  'footer.about': 'О проекте',
  'footer.links': 'Ссылки',
  'footer.telegram': 'Zadudoder',
  'footer.video': 'Ссылка на видео Miron MinMax',
  'footer.repo': 'Репозиторий проекта',
  'footer.disclaimer':
    'LES — неофициальный фанатский проект, созданный сообществом. Сайт не связан с HoYoverse (Cognosphere Pte. Ltd.) и не одобрен ею. Все права на персонажей, оружие, иконки и игровые термины принадлежат HoYoverse.',

  'rarity.label': 'Редкость: {n}',

  'page.home.title': 'LES — калькулятор стоимости отрядов Genshin Impact',
  'page.home.lead':
    'Считает стоимость отряда Genshin Impact по системе LES: L — легендарки, E — эпики, плюс условия «Учесть». Без регистрации и без сбора данных.',
  'page.rules.title': 'Правила системы LES',
  'page.rules.lead':
    'Как считается LES: L и E, таблица начислений, примеры, селектор, код отряда и приватность.',

  'rules.video': 'Видео с системой',

  // --- Калькулятор: каталог, слоты, условия (шаг 5) ---
  'calc.dataWarning':
    'Счётчики данных не совпадают с version.json: персонажей {characters}, оружия {weapons}. Пересоберите данные командой pnpm data:build.',

  // Код отряда: поле, импорт, ошибки (шаг 7, §3.6.2, таблица §6.4).
  'calc.code.placeholder': 'Вставить код',
  'calc.code.import': 'Вставить код',
  'calc.code.paste': 'Вставить из буфера обмена',
  'calc.code.clear': 'Очистить код',
  'calc.code.success': 'Отряд добавлен',
  'calc.code.invalid': 'Код повреждён или несовместим',
  'calc.code.readFailed': 'Не удалось прочитать буфер обмена — вставьте код вручную',
  'calc.code.copyFailedTitle': 'Не удалось скопировать код',
  'calc.code.copyFailedText':
    'Браузер не дал доступ к буферу обмена. Выделите код ниже и скопируйте вручную: Ctrl+C или ⌘+C.',
  'calc.code.fallbackLabel': 'Код отряда',
  'calc.code.selectAll': 'Выделить всё',
  'calc.code.error.empty': 'Вставьте код',
  'calc.code.error.tooLong': 'Код слишком длинный',
  'calc.code.error.alphabet': 'Код содержит недопустимые символы',
  'calc.code.error.damaged': 'Код повреждён',
  'calc.code.error.version': 'Код из более новой версии',
  'calc.code.error.unknownCharacter': 'Неизвестный персонаж',
  'calc.code.error.unknownWeapon': 'Неизвестное оружие',
  'calc.code.error.weaponWithoutCharacter': 'Оружие выбрано без персонажа',
  'calc.code.error.weaponMismatch': 'Оружие не подходит персонажу',
  'calc.code.error.duplicateCharacter': 'В отряде не может быть двух одинаковых персонажей',
  'calc.code.error.duplicateGroup': 'В отряде не может быть двух Путешественников или двух Манекенов',
  'calc.code.error.tooManyAdjustments': 'Слишком много условий',

  'catalog.panel': 'Фильтры',
  'catalog.search': 'Поиск…',
  'catalog.empty': 'Ничего не найдено',
  'catalog.character': 'Персонаж',
  'catalog.weapon': 'Оружие',
  'catalog.already': 'Уже в отряде',
  'catalog.showFilters': 'Развернуть каталог',
  'catalog.hideFilters': 'Свернуть каталог',
  'catalog.mode': 'Режим каталога',
  'catalog.release': 'Дата выхода',
  'catalog.dateSortNewest': 'Дата выхода: сначала новые',
  'catalog.dateSortOldest': 'Дата выхода: сначала старые',
  'catalog.dateSortSwitch': 'Переключить порядок дат',
  'catalog.rarity': 'Редкость',
  'catalog.rarityToggle': 'Редкость {n}',
  'catalog.element': 'Элемент',
  'catalog.allElements': 'Все элементы',
  'catalog.clearSearch': 'Очистить поиск',
  'catalog.found': 'Найдено: {n}',
  'catalog.emptyHint': 'Сбросьте фильтры — под них не подходит ни одна карточка.',
  'catalog.resetFilters': 'Сбросить фильтры',
  'catalog.weaponHint': 'Сначала выберите персонажа.',
  'catalog.chooseSlot': 'Сначала выберите слот в отряде.',
  'catalog.target': 'Выбираете: ',
  'catalog.noTarget': 'Слот не выбран — нажмите на поле в отряде.',
  'catalog.toSquad': 'К отряду',
  // Липкая кнопка в панели каталога на мобилке (шаг 8, §3.7).
  'catalog.done': 'Готово',

  'slot.slotN': 'Слот {n}',
  'slot.character': 'Имя персонажа',
  'slot.weapon': 'Имя оружия',
  'slot.level': 'Уровень',
  'slot.constellation': 'Созвездие',
  'slot.refinement': 'Пробуждение',
  'slot.choosing': 'Выбираете',
  'slot.chooseCharacter': 'Выбрать персонажа',
  'slot.chooseWeapon': 'Выбрать оружие',
  'slot.chooseCharacterNamed': 'Выбрать персонажа: {name}',
  'slot.chooseWeaponNamed': 'Выбрать оружие: {name}',
  'slot.clearCharacter': 'Очистить персонажа',
  'slot.clearWeapon': 'Очистить оружие',
  'slot.characterRemoved': 'Персонаж убран: {name}',
  'slot.weaponRemoved': 'Оружие убрано: {name}',
  'slot.weaponReset': 'Оружие убрано — не подходит по типу персонажа: {name}',

  'squad.addTeam': 'Добавить отряд',
  'squad.add': 'Отряды',
  'squad.limit': 'Достигнут лимит 10 отрядов',
  'squad.title': 'Отряд №{n}',
  'squad.conditions': 'Учесть',
  'squad.emptyTitle': 'Отрядов пока нет',
  'squad.emptyText': 'Добавьте отряд, чтобы начать считать.',
  'squad.conditionsShort': 'условия',
  'squad.rawTotal': 'Сырой итог: {value}',
  'squad.exceeds': 'Условия превышают стоимость на {value}',

  // Действия с отрядом и подтверждения (шаг 6, §3.6.9).
  'squad.duplicate': 'Дублировать отряд №{n}',
  'squad.clear': 'Очистить отряд №{n}',
  'squad.delete': 'Удалить отряд №{n}',
  'squad.confirm.duplicateTitle': 'Дублировать отряд №{n}?',
  'squad.confirm.duplicateText': 'Будет создан отряд с теми же персонажами, оружием и условиями.',
  'squad.confirm.duplicate': 'Дублировать',
  'squad.confirm.clearTitle': 'Очистить отряд №{n}?',
  'squad.confirm.clearText': 'Все слоты и условия будут сброшены.',
  'squad.confirm.clear': 'Очистить',
  'squad.confirm.deleteTitle': 'Удалить отряд №{n}?',
  'squad.confirm.deleteText': 'Это действие нельзя отменить.',
  'squad.confirm.delete': 'Удалить',

  // Код отряда в карточке (шаг 7, §3.6.8).
  'squad.copy': 'Скопировать код',
  'squad.copy.success': 'Код отряда №{n} скопирован',

  // localStorage (шаг 6, §3.6.10 и §7.8).
  'storage.unavailable': 'Не удалось сохранить. Калькулятор продолжит работать, но данные не сохранятся.',
  'storage.brokenBackup': 'Сохранённые отряды повреждены — их копия сохранена отдельно. Начали с пустого отряда.',
  'storage.broken': 'Сохранённые отряды повреждены, восстановить их не удалось. Начали с пустого отряда.',

  'conditions.add': 'Добавить условие',
  'conditions.reason': 'Причина',
  'conditions.hint': 'Для селектора: −1 для ивентовой 5★, −0,5 для стандартной 5★, −0,25 для 4★',
  'conditions.value': 'Значение',
  'conditions.remove': 'Удалить условие',
  'conditions.limit': 'Максимум 10 условий',
  'conditions.reasonPlaceholder': 'С6 Чунь Юнь не влияет',
  'conditions.increase': 'Увеличить на 0,25',
  'conditions.decrease': 'Уменьшить на 0,25',
  'conditions.counter': '{n} из 32',

  'element.pyro': 'Пиро',
  'element.hydro': 'Гидро',
  'element.anemo': 'Анемо',
  'element.electro': 'Электро',
  'element.dendro': 'Дендро',
  'element.cryo': 'Крио',
  'element.geo': 'Гео',

  'weaponType.sword': 'Одноручный меч',
  'weaponType.claymore': 'Двуручный меч',
  'weaponType.polearm': 'Древковое',
  'weaponType.bow': 'Лук',
  'weaponType.catalyst': 'Катализатор',

  'common.undo': 'Отменить',
  'common.reset': 'Сбросить',

  'page.calc.title': 'Калькулятор отрядов LES',
  'page.calc.lead':
    'Соберите отряд из четырёх персонажей и оружия, добавьте условия «Учесть» и получите LES.',
} as const

/** Все допустимые ключи словаря: 'nav.rules' | 'theme.dark' | … */
export type MessageKey = keyof typeof ru

/** Значения для подстановки в `{n}`-плейсхолдеры строки. */
export type TranslationParams = Record<string, string | number>
