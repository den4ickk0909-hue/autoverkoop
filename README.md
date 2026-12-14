# AutoVerkoop

Used cars, car parts, tyres and a workshop in one web shop for the Dutch market, in Dutch and Ukrainian (NL / UA). Prices in euros.

**Live:** https://den4ickk0909-hue.github.io/autoverkoop/

**Stack:** React 19 + Vite 8, Supabase (database, login, photo storage), GitHub Pages (built by GitHub Actions on every change).
Without Supabase keys the site runs in **demo mode**: everything works and is saved in the visitor's own browser.

## What's inside

- Catalogue with departments from the admin, live search, filters (price, year, mileage, fuel, gearbox, condition, fits on), sorting
- Car pages: gallery with zoom, specs, loan and lease calculator, compare 2–3 cars, viewing / test-drive request
- Parts: part number, new/used, which car makes it fits. Services: duration, "from" price, what's included
- Accounts (email + password) and favourites saved to the profile
- Protected admin: departments (add, rename, sort, delete), products (add, edit, copy, hide, delete), price + old price for discounts, unlimited photos with a main photo, requests from customers
- Mobile layout with a bottom tab bar, photos you can swipe, filters in a bottom sheet

**Demo admin (demo mode only):** `admin@autoverkoop.demo` / `demo1234`

## Run on your own computer (optional)

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
```

---

## Инструкция на русском (коротко)

Сайт уже опубликован на GitHub Pages и подключён к Supabase. Как всё устроено и что менять:

- **Код** лежит в этом репозитории. Любое изменение файлов в `src/`, `public/`, `index.html`, `package.json` или `vite.config.js` автоматически пересобирает сайт (вкладка **Actions**, 1–2 минуты).
- **Ключи Supabase и контакты** (телефон, WhatsApp, почта, адрес, часы) — в `public/config.js`. Откройте файл на GitHub → значок карандаша → измените → **Commit changes**.
- **Админка:** адрес сайта + `#/admin` или кнопка «Beheer / Адмінка» в шапке после входа. Новые отделы, товары, фото, цены и скидки добавляются там, без кода.
- **Новый администратор:** человек регистрируется на сайте, затем в Supabase → SQL Editor выполните `supabase/make-admin.sql` с его почтой.
- **Языки:** нидерландский и украинский. Тексты интерфейса — `src/lib/i18n.jsx`, тексты товаров — в админке (поля NL и UA).

### Если что-то не так

| Что видно | Что сделать |
|---|---|
| В подвале оранжевая строка «Supabase is niet verbonden» | Проверьте URL и ключ в `public/config.js` и что `schema.sql` выполнен без ошибок |
| «Er staat een geheime sleutel…» | Вставлен секретный ключ. Замените на **Publishable key** |
| «…geen beheerder» в админке | Выполните `make-admin.sql` с той же почтой, с которой регистрировались, потом выйдите и войдите снова |
| «Registreren lukt nu niet…» или просьба подтвердить почту | В Supabase: Authentication → Sign In / Providers → Email → выключите Confirm email |
| Изменения не видны на сайте | Подождите 1–2 минуты (вкладка Actions), обновите страницу (Ctrl+F5) |
| Сайт перестал видеть базу после недели без посетителей | Бесплатный проект Supabase «уснул»: Dashboard → проект → **Resume project** |

### Безопасность

- В `public/config.js` вставляется **только** publishable-ключ (`sb_publishable_…`). Он виден всем посетителям, и это нормально: данные защищены правилами доступа (RLS) из `schema.sql`.
- Секретный ключ (`sb_secret_…` / `service_role`) **никогда** не вставляйте на сайт и не загружайте на GitHub.

## Files

```
index.html             page shell
.github/workflows/     builds the site and publishes it on GitHub Pages
public/config.js       Supabase keys + company contacts (edit this)
supabase/schema.sql    tables, access rules, photo storage (run once in Supabase)
supabase/make-admin.sql
src/
  data/api/            demo backend (browser storage) and Supabase backend
  data/seed.js         starter content: 4 departments, 21 items
  lib/i18n.jsx         all NL/UA interface texts
  pages/               storefront pages + admin/
  components/          header, cards, gallery, calculator, forms…
  styles/              CSS (no framework)
```

## Credits

- Demo photos: [Unsplash](https://unsplash.com), free to use under the Unsplash License. Replace them with your own photos for a real shop.
- Fonts: DM Sans, Montserrat and Inter (Cyrillic letters), SIL Open Font License 1.1 (license texts in `src/assets/fonts`).
