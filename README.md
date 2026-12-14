# AutoVerkoop

Used cars, car parts, tyres and a workshop in one web shop, made for the Dutch market. NL and EN, prices in euros.

**Stack:** React 19 + Vite 8, Supabase (database, login, photo storage), hosting on Cloudflare Pages.
Until you add Supabase keys, the site runs in **demo mode**: everything works and is saved in the visitor's own browser.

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

Подробная пошаговая инструкция — в документе «AutoVerkoop — как запустить сайт (инструкция для новичка)». Здесь — короткая шпаргалка.

1. **GitHub.** Создайте пустой репозиторий → «uploading an existing file» → перетащите **всё содержимое** папки `autoverkoop` (не саму папку). `package.json` должен оказаться в корне репозитория → **Commit changes**.
2. **Cloudflare Pages.** Workers & Pages → Create → вкладка Pages → Connect to Git → выберите репозиторий → Framework preset **React (Vite)** (Build command `npm run build`, Build output directory `dist`) → Save and Deploy. Через 1–2 минуты сайт откроется по ссылке `…pages.dev` в демо-режиме.
3. **Supabase.** Создайте бесплатный проект (регион в Европе) → SQL Editor → вставьте весь файл `supabase/schema.sql` → Run.
4. **Почта (обязательно).** Authentication → Sign In / Providers → Email → выключите **Confirm email** → Save. Встроенная почта Supabase пишет только участникам вашей команды и не больше 2 писем в час, поэтому с включённым подтверждением покупатели не смогут зарегистрироваться.
5. **Ключи.** Кнопка **Connect** (или Project Settings → API Keys) → скопируйте **Project URL** и **Publishable key** (`sb_publishable_…`).
6. **Вставьте ключи** в файл `public/config.js` прямо на GitHub (значок карандаша → Commit changes). Cloudflare сам пересоберёт сайт за 1–2 минуты. В подвале сайта вместо «Demo-modus» появится зелёное «Live».
7. **Станьте админом.** На сайте: Account → Registreren (своя почта и пароль). В Supabase → SQL Editor: откройте `supabase/make-admin.sql`, замените `jouw@email.nl` на свою почту → Run. На сайте выйдите и войдите снова — появится «Beheer» (админка).
8. **Наполните базу.** Beheer → Dashboard → **Startinhoud importeren**: появятся 4 отдела и 21 товар с фото. Всё можно править и удалять.
9. **Контакты** (телефон, WhatsApp, почта, адрес, часы работы) меняются в `public/config.js`.

### Если что-то не так

| Что видно | Что сделать |
|---|---|
| В подвале оранжевая строка «Supabase is niet verbonden» | Проверьте URL и ключ в `public/config.js` (без пробелов, в кавычках) и что `schema.sql` выполнен без ошибок |
| «Er staat een geheime sleutel…» | Вы вставили секретный ключ. Замените на **Publishable key** |
| «…geen beheerder» в админке | Выполните `make-admin.sql` с той же почтой, с которой регистрировались, потом выйдите и войдите снова |
| «Registreren lukt nu niet…» или просьба подтвердить почту | Выключите Confirm email (шаг 4); неподтверждённого пользователя удалите в Authentication → Users |
| Не загружаются фото в админке | Ещё раз выполните `schema.sql` целиком (он безопасно повторяется) |
| Сборка на Cloudflare упала | `package.json` должен лежать в корне репозитория, preset — React (Vite), output — `dist` |
| Сайт перестал видеть базу после недели без посетителей | Бесплатный проект Supabase «уснул»: Dashboard → проект → **Resume project** |

### Безопасность

- В `public/config.js` вставляется **только** publishable-ключ (`sb_publishable_…`) или старый `anon`. Он виден всем посетителям, и это нормально: данные защищены правилами доступа (RLS) из `schema.sql`.
- Секретный ключ (`sb_secret_…` / `service_role`) **никогда** не вставляйте на сайт и не загружайте на GitHub.
- Пароль базы данных из Supabase сайту не нужен.

## Files

```
index.html             page shell
public/config.js       Supabase keys + company contacts (edit this)
supabase/schema.sql    tables, access rules, photo storage (run once in Supabase)
supabase/make-admin.sql
src/
  data/api/            demo backend (browser storage) and Supabase backend
  data/seed.js         starter content: 4 departments, 21 items
  lib/i18n.jsx         all NL/EN texts
  pages/               storefront pages + admin/
  components/          header, cards, gallery, calculator, forms…
  styles/              CSS (no framework)
```

## Credits

- Demo photos: [Unsplash](https://unsplash.com), free to use under the Unsplash License. Replace them with your own photos for a real shop.
- Fonts: DM Sans and Montserrat, SIL Open Font License 1.1 (license texts in `src/assets/fonts`).
