/*
  AutoVerkoop — настройки сайта / site settings
  ------------------------------------------------------------------
  1) Supabase. Пока поля пустые, сайт работает в ДЕМО-режиме:
     регистрация, лайки, админка и фото сохраняются только в браузере.
     Вставьте Project URL и Publishable key из Supabase
     (Project Settings → API Keys, или кнопка Connect) — и всё начнёт
     храниться в облаке.
     While these fields are empty the site runs in DEMO mode.

     ВАЖНО: сюда вставляется только publishable-ключ (sb_publishable_…)
     или старый anon-ключ. Никогда не вставляйте secret / service_role!

  2) Контакты компании — показываются в подвале и в кнопках связи.
*/
window.AUTOVERKOOP_CONFIG = {
  supabaseUrl: 'https://toyabridtjhyjvsqadrc.supabase.co', // например / e.g. 'https://abcdefghijkl.supabase.co'
  supabaseKey: 'sb_publishable_FOPENjiDRQd53itV3zd8hA_Zf8AZRtT', // 'sb_publishable_...'

  company: {
    name: 'AutoVerkoop',
    phone: '+31 70 000 00 00',  // пример / sample
    whatsapp: '',               // например '31612345678' (только цифры, с кодом страны)
    email: 'info@autoverkoop.demo',
    address: 'Voorbeeldstraat 1, 2511 AA Den Haag',
    hours: 'ma–vr 08:30–18:00 · za 09:00–16:00',
  },
}
