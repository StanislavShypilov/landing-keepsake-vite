# Keepsake — лендінг креативної студії (lab-09)

Лендінг студії дизайну Keepsake, перенесений із «чистих» HTML/CSS (lab-07) на сучасну збірку: **Vite + Pug + SCSS + PostCSS**, з оптимізованими зображеннями (AVIF/WebP/JPEG), лінтерами та автоматичним деплоєм на GitHub Pages.

**Демо:** <https://stanislavshypilov.github.io/landing-keepsake-vite/>
**Репозиторій:** <https://github.com/StanislavShypilov/landing-keepsake-vite>

## Вимоги до середовища

- Node.js 20 або новіший (розробка велась на Node.js v26.13.1)
- npm (постачається разом із Node.js)
- Git

## Швидкий старт

```bash
git clone https://github.com/StanislavShypilov/landing-keepsake-vite.git
cd landing-keepsake-vite
npm install
npm run dev
```

Dev-сервер відкривається за адресою `http://localhost:5173/landing-keepsake-vite/`
(шлях `/landing-keepsake-vite/` зумовлений налаштуванням `base` у `vite.config.js`).

## Команди

| Команда           | Що робить                                                                      |
| ----------------- | ------------------------------------------------------------------------------ |
| `npm install`     | Встановлює залежності й підключає git-хуки (husky) через скрипт `prepare`      |
| `npm run dev`     | Запускає dev-сервер Vite з гарячим оновленням                                  |
| `npm run build`   | Збирає продакшн-версію в `dist/` (HTML із Pug, CSS із SCSS, мініфікація)       |
| `npm run preview` | Піднімає локальний сервер для перегляду зібраного `dist/`                      |
| `npm run format`  | Форматує весь проєкт Prettier-ом                                               |
| `npm run lint`    | Перевіряє SCSS Stylelint-ом і формат Prettier-ом (`--check`), нічого не змінює |
| `npm run images`  | Генерує AVIF/WebP/JPEG у двох ширинах із вихідників `src/assets/images-src/`   |

## Структура проєкту

```text
landing-keepsake-vite/
├── .github/workflows/deploy.yml   # збірка й публікація на GitHub Pages
├── .husky/pre-commit              # запускає lint-staged перед кожним комітом
├── scripts/
│   └── images.js                  # sharp: SVG/PNG/JPG -> AVIF + WebP + JPEG (2 ширини)
├── src/
│   ├── assets/
│   │   ├── images-src/            # вихідні зображення (SVG)
│   │   └── images/                # згенеровані AVIF/WebP/JPEG (комітяться)
│   ├── components/
│   │   ├── header.pug
│   │   ├── footer.pug
│   │   └── sections/              # hero, works, cta, services, stats, clients, journal
│   ├── data/                      # дані сторінки: nav, works, services, journal, footer
│   ├── includes/                  # фрагменти <head>: meta.pug, fonts.pug
│   ├── layouts/
│   │   └── main.pug               # базовий макет із блоками
│   ├── mixins/                    # btn, icon, picture, work-card, post-card, section-title
│   ├── pages/
│   │   └── index.pug              # сторінка: extends макета + підключення секцій
│   └── styles/
│       ├── utils/                 # токени, breakpoints, функції, міксини
│       ├── base/                  # reset, :root (custom properties), типографіка
│       ├── layout/                # container, section, site-header, footer
│       ├── components/            # по одному файлу на БЕМ-блок
│       └── main.scss              # єдина точка входу
├── .browserslistrc                # цільові браузери
├── .prettierrc / .prettierignore
├── .stylelintrc.json
├── postcss.config.js
├── vite.config.js
└── package.json
```

## Архітектура

### Pug

- **Макет** `layouts/main.pug` задає каркас сторінки та блоки: `meta`, `title`, `styles`, `data`, `header`, `content`, `footer`, `scripts`.
- **Сторінка** `pages/index.pug` робить `extends` макета; `append meta` додає description та Open Graph, `prepend styles` підключає шрифти.
- **Дані** лежать окремо в `src/data/*.pug` як масиви об'єктів (навігація, категорії фільтра, роботи, послуги, статистика, журнал, колонки футера, соцмережі). Розмітка не містить жодного повторюваного тексту: її генерують цикли `each`.
- **Міксини** (`src/mixins/`): `+btn` (`case`, `&attributes`, вкладений `block`), `+icon` (інлайн-SVG, `case` за назвою), `+picture` (адаптивне зображення), `+work-card`, `+post-card`, `+section-title` (текст через `block`).
- **Умови:** `if`/`else` (пункт навігації з іконкою), `unless` (мобільне меню), `case/when` (варіанти кнопки та іконки).

### SCSS

- **Підключення:** `@use` та `@forward` (без `@import`); кожна папка має `_index.scss`, а `main.scss` підключає `utils` -> `base` -> `layout` -> `components`.
- **Токени:** кольори, шрифти й перелік фільтрів — у map-ах (`utils/_tokens.scss`); у `base/_root.scss` цикл `@each` перетворює їх на CSS custom properties (`--color-*`, `--font-*`).
- **Адаптивність:** підхід mobile first; міксин `mq($name)` на `min-width` та map `$breakpoints` (`md: 768px`, `lg: 1280px`); значення, що змінюються за ширини, винесені в custom properties.
- **Функція** `rem($px)` перераховує піксельні значення в `rem`.
- **БЕМ** через `&__element` та `&--modifier`, вкладеність не більша за 3; кожен блок — окремий файл у `components/`.
- **Без JavaScript:** фільтр портфоліо працює на `input[type=radio]:checked` (цикл `@each` по `$filters`), мобільне меню — на `<details>`, повідомлення про успіх форми — на `:target` та `:has()`.
- **Доступність руху:** міксин `transition()` сам вимикає переходи для `prefers-reduced-motion: reduce`, без `!important`.

### Зображення

- Вихідники лежать у `src/assets/images-src/`, а `npm run images` (`scripts/images.js`, бібліотека `sharp`) генерує для кожного AVIF, WebP та JPEG у двох ширинах (роботи портфоліо — 400 і 800 px, прев'ю журналу — 150 і 300 px).
- Міксин `+picture` виводить `<picture>` з `<source type="image/avif">` та `<source type="image/webp">` (`srcset` + `sizes`) і `<img>` із JPEG, `alt`, `width`, `height`, `decoding="async"`, `loading="lazy"`.
- У `vite.config.js` задано `build.assetsInlineLimit: 0`, щоб Vite не вбудовував малі зображення в HTML як base64.

## Інструменти

| Інструмент                                         | Для чого використано                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| **Vite**                                           | Dev-сервер і продакшн-збірка, хешування файлів, мініфікація CSS           |
| **vituum** + **@vituum/vite-plugin-pug**           | Компіляція Pug-сторінок у HTML усередині Vite                             |
| **Pug**                                            | Шаблони: макет, компоненти, дані, міксини                                 |
| **Sass (SCSS)**                                    | Змінні, map-и, міксини, функції, модулі `@use`/`@forward`, вкладеність    |
| **PostCSS** + **Autoprefixer**                     | Додає вендорні префікси відповідно до `.browserslistrc`                   |
| **Browserslist**                                   | Єдине джерело правди про цільові браузери                                 |
| **sharp**                                          | Конвертація та зміна розміру зображень (AVIF/WebP/JPEG)                   |
| **Prettier** + **@prettier/plugin-pug**            | Єдиний стиль коду в Pug, SCSS, JS, JSON, MD                               |
| **Stylelint** + **stylelint-config-standard-scss** | Перевірка SCSS: БЕМ-імена класів, вкладеність ≤ 3, без `!important` та id |
| **husky** + **lint-staged**                        | Pre-commit хук: перевіряє й форматує лише файли, що потрапили в коміт     |
| **GitHub Actions** + **GitHub Pages**              | Автоматична збірка та публікація сайту після `push` у `main`              |

`sass`, `@vituum/vite-plugin-pug`, `sharp`, лінтери й форматувальник винесені в `devDependencies`: вони потрібні лише на етапі збірки й розробки, а готовий сайт — статичні файли без Node.js.

## Цільові браузери (Browserslist)

Файл `.browserslistrc`:

```text
last 2 Chrome versions
last 2 Firefox versions
last 2 Edge versions
last 2 Safari versions
last 2 iOS versions
```

Результат команди `npx browserslist` на дату збірки (26.11.2026):

```text
chrome 158
chrome 157
edge 157
edge 156
firefox 160
firefox 159
ios_saf 27.0
ios_saf 26.6
safari 27.2
safari 27.1
```

## Оптимізація: до і після

Значення отримані командами з розділу «Як зібрати цифри» нижче. Усі розміри в кілобайтах (KB, 1 KB = 1024 B).

### CSS

| Етап                                              | Розмір, KB | Gzip, KB |
| ------------------------------------------------- | ---------: | -------: |
| lab-07: `css/style.css` (до)                      |         16 |        3 |
| Скомпільований CSS у dev (без мініфікації)        |         25 |        4 |
| `dist/assets/*.css` після `npm run build` (після) |         14 |        3 |

Мініфікацію CSS у `npm run build` виконує сам **Vite**, окремий cssnano не потрібен.

### Зображення (сумарно для всіх 13 зображень)

| Формат                 | Файлів | Розмір 400w / 150w, KB | Розмір 800w / 300w, KB | Разом, KB | Економія відносно JPEG |
| ---------------------- | -----: | ---------------------: | ---------------------: | --------: | ---------------------: |
| Вихідні SVG            |     13 |                      — |                      — |     52.70 |                      — |
| JPEG (запасний формат) |     26 |                  51.76 |                 119.00 |    170.76 |                      — |
| WebP                   |     26 |                  26.98 |                  57.85 |     84.83 |                 50.3 % |
| AVIF                   |     26 |                  25.03 |                  44.93 |     69.95 |                 59.0 % |

### Приклад одного зображення (`work-01`)

| Файл               | Розмір, KB | Економія відносно JPEG тієї ж ширини |
| ------------------ | ---------: | -----------------------------------: |
| `work-01-400.jpg`  |       4.75 |                                    — |
| `work-01-400.webp` |       2.42 |                               49.0 % |
| `work-01-400.avif` |       2.61 |                               45.1 % |
| `work-01-800.jpg`  |      11.24 |                                    — |
| `work-01-800.webp` |       5.39 |                               52.0 % |
| `work-01-800.avif` |       4.66 |                               58.5 % |

### Скільки реально завантажує браузер (DevTools -> Network, перше відкриття сторінки)

| Сценарій                                             | Завантажено зображень | Обсяг зображень, KB |
| ---------------------------------------------------- | --------------------: | ------------------: |
| Мобільний екран 375 px, без прокручування            |                 13.47 |               12.67 |
| Мобільний екран 375 px, після прокручування до кінця |                 25.87 |               23.46 |
| Десктоп 1280 px, без прокручування                   |                 21.97 |               19.84 |

Зображення нижче першого екрана мають `loading="lazy"`, тому підвантажуються лише під час прокручування.

## Якість коду

- **Stylelint** перевіряє SCSS: БЕМ-імена класів, вкладеність не більша за 3, заборона `!important` та id-селекторів.
- **Prettier** форматує Pug, SCSS, JS, JSON та Markdown.
- **husky + lint-staged**: перед кожним комітом перевіряються й форматуються лише змінені файли; коміт із помилкою Stylelint блокується.
