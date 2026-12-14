// Starter content (Dutch + Ukrainian; English kept for reference). In demo mode it fills the browser database;
// in cloud mode the admin can import it into Supabase with one click.
// Photos: Unsplash (free to use under the Unsplash License).
const U = (id) => `https://images.unsplash.com/photo-${id}`

export const HERO_IMAGE = U('1655284345297-32ac916ce235')

export const SEED_CATEGORIES = [
  { key: 'cars', slug: 'autos', name: { nl: 'Auto’s', en: 'Cars', uk: 'Авто' }, kind: 'car', icon: 'car', sort: 1 },
  { key: 'parts', slug: 'onderdelen', name: { nl: 'Onderdelen', en: 'Parts', uk: 'Запчастини' }, kind: 'part', icon: 'gear', sort: 2 },
  { key: 'tyres', slug: 'banden-velgen', name: { nl: 'Banden & velgen', en: 'Tyres & wheels', uk: 'Шини та диски' }, kind: 'part', icon: 'wheel', sort: 3 },
  { key: 'service', slug: 'autoservice', name: { nl: 'Autoservice', en: 'Car service', uk: 'Автосервіс' }, kind: 'service', icon: 'wrench', sort: 4 },
]

export const SEED_PRODUCTS = [
  // ── Cars ──────────────────────────────────────────────────────────────
  {
    cat: 'cars', featured: true, price: 33950, oldPrice: 35450,
    title: { nl: 'Volkswagen Golf 8 GTI 2.0 TSI DSG', en: 'Volkswagen Golf 8 GTI 2.0 TSI DSG', uk: 'Volkswagen Golf 8 GTI 2.0 TSI DSG' },
    images: [U('1655286684114-48fec0444451'), U('1655286692463-ab43ef87988f')],
    specs: { make: 'Volkswagen', model: 'Golf GTI', year: 2021, mileage: 58400, fuel: 'petrol', transmission: 'automatic', power: 245, body: 'hatchback', color: 'Reflex Silver', doors: 5, apk: '2027-09', nap: true },
    description: {
      nl: 'Sportieve hot hatch met 245 pk en de snelle 7-traps DSG. Deze GTI komt uit eerste eigendom, is volledig dealeronderhouden en heeft een NAP-logische kilometerstand.\n\nUitgerust met IQ.LIGHT LED-matrixkoplampen, digitale cockpit, adaptieve cruise control, stoelverwarming en 18 inch lichtmetaal. Rijklaar geleverd met nieuwe APK.',
      en: 'A sporty hot hatch with 245 hp and the quick 7-speed DSG. This GTI comes from its first owner, has a full dealer service history and NAP-verified mileage.\n\nEquipped with IQ.LIGHT LED matrix headlights, digital cockpit, adaptive cruise control, heated seats and 18-inch alloys. Delivered road-ready with a fresh MOT.',
      uk: 'Спортивний хот-хетч потужністю 245 к.с. зі швидкою 7-ступінчастою DSG. Цей GTI від першого власника, з повною сервісною історією в дилера та підтвердженим пробігом NAP.\n\nОснащення: LED-матричні фари IQ.LIGHT, цифрова панель приладів, адаптивний круїз-контроль, підігрів сидінь і 18-дюймові легкосплавні диски. Передаємо готовим до дороги зі свіжим техоглядом APK.',
    },
  },
  {
    cat: 'cars', featured: true, price: 31950,
    title: { nl: 'Audi A4 Avant 35 TFSI S line', en: 'Audi A4 Avant 35 TFSI S line', uk: 'Audi A4 Avant 35 TFSI S line' },
    images: [U('1654854388191-dab7faa1e09b')],
    specs: { make: 'Audi', model: 'A4 Avant', year: 2022, mileage: 64900, fuel: 'petrol', transmission: 'automatic', power: 150, body: 'estate', color: 'Navarra Blue', doors: 5, apk: '2027-04', nap: true },
    description: {
      nl: 'Ruime en zuinige stationwagen in het gewilde Navarrablauw. S line exterieur en sportstoelen, virtual cockpit, MMI navigatie plus, elektrische achterklep en parkeersensoren voor en achter.\n\nIdeaal als gezins- of zakelijke auto, met 495 liter bagageruimte.',
      en: 'A spacious and efficient estate in sought-after Navarra Blue. S line exterior and sport seats, virtual cockpit, MMI navigation plus, power tailgate and front and rear parking sensors.\n\nIdeal as a family or company car, with 495 litres of boot space.',
      uk: 'Просторий та економний універсал у популярному кольорі Navarra Blue. Екстер’єр і спортивні сидіння S line, віртуальна панель приладів, навігація MMI plus, електропривод кришки багажника та паркувальні датчики спереду й ззаду.\n\nІдеальний сімейний або службовий автомобіль із багажником на 495 літрів.',
    },
  },
  {
    cat: 'cars', featured: true, price: 124900, oldPrice: 129900,
    title: { nl: 'Audi RS6 Avant 4.0 TFSI quattro', en: 'Audi RS6 Avant 4.0 TFSI quattro', uk: 'Audi RS6 Avant 4.0 TFSI quattro' },
    images: [U('1655195575718-208ec9e135a1')],
    specs: { make: 'Audi', model: 'RS6 Avant', year: 2022, mileage: 41200, fuel: 'petrol', transmission: 'automatic', power: 600, body: 'estate', color: 'Tango Red', doors: 5, apk: '2027-06', nap: true },
    description: {
      nl: '600 pk, 800 Nm en ruimte voor het hele gezin: de RS6 Avant is de ultieme snelle stationwagen.\n\nDeze uitvoering in Tango-rood heeft het Dynamic-pakket plus, keramische remmen, RS-sportuitlaat, Bang & Olufsen audio en 22 inch velgen. Volledige onderhoudshistorie aanwezig.',
      en: '600 hp, 800 Nm and room for the whole family: the RS6 Avant is the ultimate fast estate.\n\nThis Tango Red example has the Dynamic package plus, ceramic brakes, RS sports exhaust, Bang & Olufsen audio and 22-inch wheels. Full service history available.',
      uk: '600 к.с., 800 Нм і місце для всієї родини: RS6 Avant — найшвидший універсал без компромісів.\n\nЦей екземпляр у кольорі Tango Red має пакет Dynamic plus, керамічні гальма, спортивний вихлоп RS, аудіосистему Bang & Olufsen і 22-дюймові диски. Повна сервісна історія.',
    },
  },
  {
    cat: 'cars', featured: true, price: 44750,
    title: { nl: 'Volkswagen Tiguan R 2.0 TSI 4MOTION', en: 'Volkswagen Tiguan R 2.0 TSI 4MOTION', uk: 'Volkswagen Tiguan R 2.0 TSI 4MOTION' },
    images: [U('1655286517582-08a1483aa0fd')],
    specs: { make: 'Volkswagen', model: 'Tiguan R', year: 2021, mileage: 72300, fuel: 'petrol', transmission: 'automatic', power: 320, body: 'suv', color: 'Pure White', doors: 5, apk: '2027-02', nap: true },
    description: {
      nl: 'De snelste Tiguan ooit: 320 pk en vierwielaandrijving met R-Performance Torque Vectoring, in een praktische SUV-indeling.\n\nMet Akrapovič-uitlaat, panoramadak, Harman Kardon audio, trekhaak en Discover Pro navigatie.',
      en: 'The fastest Tiguan ever: 320 hp and all-wheel drive with R-Performance Torque Vectoring, in a practical SUV layout.\n\nWith Akrapovič exhaust, panoramic roof, Harman Kardon audio, tow bar and Discover Pro navigation.',
      uk: 'Найшвидший Tiguan в історії: 320 к.с. і повний привід із R-Performance Torque Vectoring у практичному кузові SUV.\n\nВихлоп Akrapovič, панорамний дах, аудіосистема Harman Kardon, фаркоп і навігація Discover Pro.',
    },
  },
  {
    cat: 'cars', price: 39950,
    title: { nl: 'BMW 420i Coupé M Sport', en: 'BMW 420i Coupé M Sport', uk: 'BMW 420i Coupé M Sport' },
    images: [U('1655287040521-155d6af75210')],
    specs: { make: 'BMW', model: '420i Coupé', year: 2022, mileage: 49800, fuel: 'petrol', transmission: 'automatic', power: 184, body: 'coupe', color: 'Black Sapphire', doors: 2, apk: '2027-05', nap: true },
    description: {
      nl: 'Elegante coupé met M Sportpakket, Live Cockpit Professional en sportstoelen in Vernasca-leder. De 2.0 viercilinder is soepel en zuinig, gekoppeld aan de 8-traps Steptronic.\n\nInclusief adaptieve LED-koplampen, parkeerassistent en draadloos Apple CarPlay.',
      en: 'An elegant coupé with M Sport package, Live Cockpit Professional and Vernasca leather sport seats. The 2.0 four-cylinder is smooth and efficient, paired with the 8-speed Steptronic.\n\nIncludes adaptive LED headlights, parking assistant and wireless Apple CarPlay.',
      uk: 'Елегантне купе з пакетом M Sport, Live Cockpit Professional і спортивними сидіннями зі шкіри Vernasca. 2,0-літровий чотирициліндровий мотор плавний та економний, у парі з 8-ступінчастим Steptronic.\n\nАдаптивні LED-фари, асистент паркування та бездротовий Apple CarPlay.',
    },
  },
  {
    cat: 'cars', price: 27450, oldPrice: 28950,
    title: { nl: 'Tesla Model 3 Performance AWD', en: 'Tesla Model 3 Performance AWD', uk: 'Tesla Model 3 Performance AWD' },
    images: [U('1610470832703-95d40c3fad55')],
    specs: { make: 'Tesla', model: 'Model 3 Performance', year: 2021, mileage: 86500, fuel: 'electric', transmission: 'automatic', power: 513, body: 'sedan', color: 'Pearl White', doors: 4, apk: '2027-01', nap: true },
    description: {
      nl: 'Elektrisch rijplezier met 0–100 km/u in 3,3 seconden. Dual-motor vierwielaandrijving, 20 inch velgen, Autopilot, warmtepomp en een WLTP-bereik van 567 km.\n\nBatterijgezondheid gecontroleerd: 91%. Inclusief Type 2-laadkabel.',
      en: 'Electric thrills with 0–100 km/h in 3.3 seconds. Dual-motor all-wheel drive, 20-inch wheels, Autopilot, heat pump and a WLTP range of 567 km.\n\nBattery health checked: 91%. Includes a Type 2 charging cable.',
      uk: 'Електричний драйв: 0–100 км/год за 3,3 секунди. Два електромотори й повний привід, 20-дюймові диски, Autopilot, тепловий насос і запас ходу 567 км за WLTP.\n\nСтан батареї перевірено: 91%. У комплекті зарядний кабель Type 2.',
    },
  },

  // ── Parts ─────────────────────────────────────────────────────────────
  {
    cat: 'parts', price: 189, oldPrice: 229,
    title: { nl: 'Remschijven + remblokken vooras (set)', en: 'Front brake discs + pads (set)', uk: 'Передні гальмівні диски + колодки (комплект)' },
    images: [U('1760317890314-e964ffd7e6a6'), U('1761040100230-8c8e6fc64638')],
    specs: { sku: 'AV-RS-31411', condition: 'new', brand: 'Brembo', compatibility: ['Volkswagen', 'Audi', 'Seat', 'Skoda'], warranty: 24, stock: 12 },
    description: {
      nl: 'Complete set geventileerde remschijven (312 mm) met bijpassende remblokken voor de vooras. OE-kwaliteit, geleverd met slijtagesensor en montagemateriaal.\n\nGeschikt voor modellen op het MQB-platform, zoals Golf 7/8, Audi A3, Leon en Octavia. Ook te laten monteren in onze werkplaats.',
      en: 'Complete set of ventilated brake discs (312 mm) with matching front pads. OE quality, supplied with wear sensor and fitting kit.\n\nSuits MQB-platform models such as Golf 7/8, Audi A3, Leon and Octavia. Can also be fitted in our workshop.',
      uk: 'Повний комплект вентильованих гальмівних дисків (312 мм) із відповідними передніми колодками. Якість OE, у комплекті датчик зносу та монтажний набір.\n\nПідходить для моделей на платформі MQB: Golf 7/8, Audi A3, Leon і Octavia. Можемо встановити в нашій майстерні.',
    },
  },
  {
    cat: 'parts', price: 649,
    title: { nl: 'LED-koplamp met dagrijverlichting', en: 'LED headlight with daytime running light', uk: 'Світлодіодна фара з денними ходовими вогнями' },
    images: [U('1556448851-9359658faa54')],
    specs: { sku: 'AV-KL-55870', condition: 'new', brand: 'Hella', compatibility: ['BMW', 'MINI'], warranty: 24, stock: 3 },
    description: {
      nl: 'Complete LED-koplampunit met geïntegreerde dagrijverlichting en dynamische knipperlichten. Plug-and-play: geleverd met stekker en stelmotor, E-gekeurd en APK-proof.\n\nPrijs per stuk; links en rechts leverbaar.',
      en: 'Complete LED headlight unit with integrated daytime running light and dynamic indicators. Plug-and-play: supplied with connector and levelling motor, E-marked and road legal.\n\nPrice per unit; left and right available.',
      uk: 'Повний LED-блок фари з вбудованими денними ходовими вогнями та динамічними поворотниками. Plug-and-play: у комплекті роз’єм і коректор фар, маркування E, дозволено для доріг.\n\nЦіна за штуку; є ліва й права.',
    },
  },
  {
    cat: 'parts', price: 429,
    title: { nl: 'Katalysator Euro 6', en: 'Catalytic converter Euro 6', uk: 'Каталізатор Euro 6' },
    images: [U('1759419281419-b04552b2691a'), U('1759419282068-eb664e0f0a17')],
    specs: { sku: 'AV-KT-60321', condition: 'new', brand: 'Bosal', compatibility: ['Volkswagen', 'Audi', 'Seat', 'Skoda'], warranty: 24, stock: 6 },
    description: {
      nl: 'Nieuwe katalysator met Euro 6-typegoedkeuring, inclusief pakkingen en klemmen. Lost foutcode P0420 (katalysatorrendement te laag) op, zodat je weer door de uitstoottest van de APK komt.\n\nMontage in onze werkplaats mogelijk.',
      en: 'New catalytic converter with Euro 6 type approval, including gaskets and clamps. Fixes fault code P0420 (catalyst efficiency below threshold), so your car passes the MOT emissions test again.\n\nFitting available in our workshop.',
      uk: 'Новий каталізатор із сертифікатом Euro 6, разом із прокладками й хомутами. Усуває код помилки P0420 (ефективність каталізатора нижче норми), щоб авто знову пройшло тест викидів на техогляді APK.\n\nМожливий монтаж у нашій майстерні.',
    },
  },
  {
    cat: 'parts', price: 2950,
    title: { nl: 'Gereviseerde motor 2.0 TDI (CR)', en: 'Remanufactured 2.0 TDI engine (CR)', uk: 'Відновлений двигун 2.0 TDI (CR)' },
    images: [U('1486262715619-67b85e0b08d3'), U('1779263569890-ce0389630b10')],
    specs: { sku: 'AV-MT-20TDI', condition: 'refurbished', brand: 'Volkswagen Group', compatibility: ['Volkswagen', 'Audi', 'Seat', 'Skoda'], warranty: 12, stock: 2 },
    description: {
      nl: 'Volledig gereviseerd motorblok: nieuwe zuigerveren, lagers, distributieriem en waterpomp. Op de testbank gecontroleerd op compressie en oliedruk.\n\nInbouw inclusief uitlezen en inleren mogelijk; vraag naar de complete prijs.',
      en: 'Fully remanufactured engine: new piston rings, bearings, timing belt and water pump. Bench-tested for compression and oil pressure.\n\nInstallation including coding is available; ask for a complete quote.',
      uk: 'Повністю відновлений двигун: нові поршневі кільця, вкладиші, ремінь ГРМ і помпа. Перевірений на стенді за компресією та тиском оливи.\n\nМожливе встановлення з кодуванням; запитайте повну вартість.',
    },
  },
  {
    cat: 'parts', price: 145,
    title: { nl: 'Instrumentcluster / tellerunit (getest)', en: 'Instrument cluster (tested)', uk: 'Панель приладів (перевірена)' },
    images: [U('1498887960847-2a5e46312788'), U('1517026575980-3e1e2dedeab4')],
    specs: { sku: 'AV-IC-17702', condition: 'used', brand: 'VDO', compatibility: ['Volkswagen', 'Seat', 'Skoda'], warranty: 3, stock: 4 },
    description: {
      nl: 'Gebruikte tellerunit, volledig getest: verlichting, wijzers en display werken zonder afwijkingen.\n\nWordt geleverd met testrapport.',
      en: 'Used instrument cluster, fully tested: illumination, needles and display work without faults.\n\nSupplied with a test report.',
      uk: 'Вживана панель приладів, повністю перевірена: підсвічування, стрілки й дисплей працюють без збоїв.\n\nПостачається з протоколом перевірки.',
    },
  },

  // ── Tyres & wheels ────────────────────────────────────────────────────
  {
    cat: 'tyres', price: 599, oldPrice: 679,
    title: { nl: 'Michelin Pilot Sport 5 — 225/40 R18 (set van 4)', en: 'Michelin Pilot Sport 5 — 225/40 R18 (set of 4)', uk: 'Michelin Pilot Sport 5 — 225/40 R18 (комплект із 4)' },
    images: [U('1571335746824-742511d49bce')],
    specs: { sku: 'AV-BD-22540', condition: 'new', brand: 'Michelin', compatibility: ['225/40 R18', '92Y XL'], warranty: 24, stock: 8 },
    description: {
      nl: 'Sportieve zomerband met uitstekende grip op nat en droog wegdek en een lange levensduur. EU-label: rolweerstand C, natte grip A, geluid 71 dB.\n\nPrijs voor een set van vier. Montage en balanceren in onze werkplaats voor € 60 extra.',
      en: 'A sporty summer tyre with excellent wet and dry grip and long tread life. EU label: rolling resistance C, wet grip A, noise 71 dB.\n\nPrice for a set of four. Fitting and balancing in our workshop for an extra €60.',
      uk: 'Спортивна літня шина з чудовим зчепленням на мокрій і сухій дорозі та довгим ресурсом. Маркування ЄС: опір коченню C, зчеплення на мокрому A, шум 71 дБ.\n\nЦіна за комплект із чотирьох. Монтаж і балансування в нашій майстерні — додатково 60 €.',
    },
  },
  {
    cat: 'tyres', price: 749,
    title: { nl: '18 inch lichtmetalen velgen 5×112 (set)', en: '18-inch alloy wheels 5×112 (set)', uk: 'Легкосплавні диски R18 5×112 (комплект)' },
    images: [U('1601411101851-ea0e07766235'), U('1760836395760-9831facb4754')],
    specs: { sku: 'AV-VL-18112', condition: 'used', brand: 'OZ Racing', compatibility: ['Volkswagen', 'Audi', 'Seat', 'Skoda', 'Mercedes-Benz'], warranty: 3, stock: 1 },
    description: {
      nl: 'Set van vier velgen 8J×18 ET45, steekmaat 5×112, naafgat 57,1. Gecontroleerd op slag en scheuren en nieuw gepoedercoat.\n\nGeschikt voor TPMS-sensoren; banden optioneel mee te leveren.',
      en: 'Set of four 8J×18 ET45 wheels, 5×112 bolt pattern, 57.1 centre bore. Checked for run-out and cracks and freshly powder coated.\n\nTPMS-sensor compatible; tyres optionally available.',
      uk: 'Комплект із чотирьох дисків 8J×18 ET45, PCD 5×112, центральний отвір 57,1. Перевірені на биття й тріщини, свіже порошкове фарбування.\n\nСумісні з датчиками TPMS; шини — за бажанням.',
    },
  },
  {
    cat: 'tyres', price: 489,
    title: { nl: 'Continental WinterContact TS 870 — 205/55 R16 (set van 4)', en: 'Continental WinterContact TS 870 — 205/55 R16 (set of 4)', uk: 'Continental WinterContact TS 870 — 205/55 R16 (комплект із 4)' },
    images: [U('1527266258038-6ae3e089a609')],
    specs: { sku: 'AV-BD-20555W', condition: 'new', brand: 'Continental', compatibility: ['205/55 R16', '91H'], warranty: 24, stock: 10 },
    description: {
      nl: 'Veilige winterband met 3PMSF-symbool en korte remwegen op sneeuw en nat wegdek. Ideaal voor compacte middenklassers zoals Golf, Focus en Astra.\n\nVraag naar onze opslagservice voor je zomerbanden.',
      en: 'A safe winter tyre with the 3PMSF symbol and short braking distances on snow and wet roads. Ideal for compact family cars such as Golf, Focus and Astra.\n\nAsk about our storage service for your summer tyres.',
      uk: 'Надійна зимова шина із символом 3PMSF і коротким гальмівним шляхом на снігу та мокрій дорозі. Ідеальна для компактних авто на кшталт Golf, Focus та Astra.\n\nЗапитайте про зберігання ваших літніх шин.',
    },
  },
  {
    cat: 'tyres', price: 1190,
    title: { nl: '19 inch sportvelgen zwart/rood 5×120 (set)', en: '19-inch sport wheels black/red 5×120 (set)', uk: 'Спортивні диски R19 чорні з червоним 5×120 (комплект)' },
    images: [U('1616788902258-138db56fe7e5')],
    specs: { sku: 'AV-VL-19120', condition: 'new', brand: 'Ronal', compatibility: ['BMW', 'MINI'], warranty: 24, stock: 2 },
    description: {
      nl: 'Lichtgewicht flowforming-velgen 8,5J×19 in mat zwart met rode lip. Steekmaat 5×120, inclusief naafcentreerringen en wielbouten.\n\nTÜV-goedgekeurd voor de BMW 3- en 4-serie.',
      en: 'Lightweight flow-formed 8.5J×19 wheels in matte black with a red lip. 5×120 bolt pattern, hub rings and wheel bolts included.\n\nTÜV-approved for the BMW 3 and 4 Series.',
      uk: 'Легкі диски flow-forming 8,5J×19 у матовому чорному кольорі з червоним бортиком. PCD 5×120, центрувальні кільця та болти в комплекті.\n\nСхвалені TÜV для BMW 3 і 4 серії.',
    },
  },

  // ── Services ──────────────────────────────────────────────────────────
  {
    cat: 'service', featured: true, price: 289,
    title: { nl: 'Grote onderhoudsbeurt', en: 'Full service', uk: 'Повне технічне обслуговування' },
    images: [U('1625047509248-ec889cbff17f'), U('1615906655593-ad0386982a0f')],
    specs: {
      duration: 180, priceFrom: true,
      includes: {
        nl: ['Motorolie en oliefilter', 'Lucht- en interieurfilter', 'Bougies of brandstoffilter', 'Remmen en banden controleren', 'Onderhoudsboekje bijwerken'],
        en: ['Engine oil and oil filter', 'Air and cabin filter', 'Spark plugs or fuel filter', 'Brake and tyre inspection', 'Service book stamped'],
        uk: ['Моторна олива та оливний фільтр', 'Повітряний і салонний фільтри', 'Свічки запалювання або паливний фільтр', 'Перевірка гальм і шин', 'Відмітка в сервісній книжці'],
      },
    },
    description: {
      nl: 'Onderhoud volgens fabrieksvoorschrift, zodat je fabrieksgarantie behouden blijft. We gebruiken onderdelen van OE-kwaliteit en de juiste olie voor de specificatie van jouw auto.\n\nJe krijgt vooraf een vaste prijs en na afloop een digitaal rapport met foto’s.',
      en: 'Servicing to manufacturer specification, so your factory warranty stays intact. We use OE-quality parts and the correct oil for your car’s specification.\n\nYou get a fixed price in advance and a digital report with photos afterwards.',
      uk: 'Обслуговування за регламентом виробника — заводська гарантія зберігається. Використовуємо запчастини якості OE та оливу, що відповідає специфікації вашого авто.\n\nФіксована ціна заздалегідь і цифровий звіт із фото після робіт.',
    },
  },
  {
    cat: 'service', price: 99,
    title: { nl: 'Olie verversen + oliefilter', en: 'Oil and filter change', uk: 'Заміна оливи та оливного фільтра' },
    images: [U('1487754180451-c456f719a1fc'), U('1771340742493-52fbd5476ccb')],
    specs: {
      duration: 45, priceFrom: true,
      includes: {
        nl: ['Tot 5 liter motorolie', 'Nieuw oliefilter', 'Vloeistoffen bijvullen', 'Service-interval resetten'],
        en: ['Up to 5 litres of engine oil', 'New oil filter', 'Fluids topped up', 'Service interval reset'],
        uk: ['До 5 літрів моторної оливи', 'Новий оливний фільтр', 'Доливання рідин', 'Скидання сервісного інтервалу'],
      },
    },
    description: {
      nl: 'Snel en vakkundig olie verversen terwijl je wacht in onze lounge. We controleren meteen de vloeistofniveaus, ruitenwissers en verlichting.',
      en: 'A quick, professional oil change while you wait in our lounge. We also check fluid levels, wipers and lights.',
      uk: 'Швидка професійна заміна оливи, поки ви чекаєте в нашому лаунжі. Заодно перевіримо рівні рідин, двірники та світло.',
    },
  },
  {
    cat: 'service', price: 45,
    title: { nl: 'APK-keuring', en: 'MOT inspection (APK)', uk: 'Техогляд APK' },
    images: [U('1727893119356-1702fe921cf9'), U('1767681092416-bccf9410bda4')],
    specs: {
      duration: 45,
      includes: {
        nl: ['Officiële RDW-keuring', 'Uitstoottest', 'Herkeuring binnen 2 maanden'],
        en: ['Official RDW inspection', 'Emissions test', 'Re-test within 2 months'],
        uk: ['Офіційний техогляд RDW', 'Тест викидів', 'Повторна перевірка протягом 2 місяців'],
      },
    },
    description: {
      nl: 'Je APK bij een door de RDW erkend keuringsstation. Vinden we gebreken, dan krijg je eerst een prijsopgave en beslis jij of we ze direct verhelpen.',
      en: 'Your MOT at an RDW-approved test centre. If we find defects, you get a quote first and decide whether we fix them straight away.',
      uk: 'Техогляд APK на станції, визнаній RDW. Якщо знайдемо дефекти, спершу надамо кошторис — і ви вирішите, чи усувати їх одразу.',
    },
  },
  {
    cat: 'service', price: 69,
    title: { nl: 'Diagnose & storingsonderzoek', en: 'Diagnostics & fault finding', uk: 'Діагностика та пошук несправностей' },
    images: [U('1771340012378-3c86cb649193'), U('1619642751034-765dfdf7c58e')],
    specs: {
      duration: 60,
      includes: {
        nl: ['Foutcodes uitlezen in alle systemen', 'Analyse van live-data', 'Proefrit met technicus', 'Schriftelijk advies'],
        en: ['Fault codes read from all systems', 'Live data analysis', 'Test drive with a technician', 'Written advice'],
        uk: ['Зчитування кодів помилок усіх систем', 'Аналіз даних у реальному часі', 'Тест-драйв із техніком', 'Письмова рекомендація'],
      },
    },
    description: {
      nl: 'Brandt er een storingslampje of rijdt je auto anders dan normaal? Met diagnoseapparatuur op dealerniveau vinden we snel de oorzaak.\n\nHet diagnosebedrag wordt verrekend als je de reparatie bij ons laat uitvoeren.',
      en: 'Warning light on, or does your car feel different? With dealer-level diagnostic equipment we quickly find the cause.\n\nThe diagnostic fee is deducted if you have the repair done with us.',
      uk: 'Горить контрольна лампа або авто поводиться незвично? Діагностичне обладнання дилерського рівня швидко знайде причину.\n\nВартість діагностики зараховуємо, якщо ремонт виконуємо ми.',
    },
  },
  {
    cat: 'service', price: 59,
    title: { nl: 'Bandenwissel + seizoensopslag', en: 'Tyre change + seasonal storage', uk: 'Шиномонтаж + сезонне зберігання' },
    images: [U('1645445522156-9ac06bc7a767')],
    specs: {
      duration: 30,
      includes: {
        nl: ['Wielen wisselen en balanceren', 'Bandenspanning en TPMS controleren', 'Opslag tot het volgende seizoen'],
        en: ['Wheel swap and balancing', 'Tyre pressure and TPMS check', 'Storage until next season'],
        uk: ['Заміна та балансування коліс', 'Перевірка тиску й датчиків TPMS', 'Зберігання до наступного сезону'],
      },
    },
    description: {
      nl: 'Wissel van zomer- naar winterbanden (of andersom) zonder gesleep: wij slaan je wielen schoon en droog op. Inclusief profielmeting en advies.',
      en: 'Swap between summer and winter tyres without the hassle: we store your wheels clean and dry. Includes a tread depth check and advice.',
      uk: 'Перехід з літніх шин на зимові (чи навпаки) без клопоту: ми зберігаємо ваші колеса чистими й сухими. Разом із виміром протектора та порадою.',
    },
  },
  {
    cat: 'service', price: 249,
    title: { nl: 'Remmen vervangen (vooras)', en: 'Brake replacement (front axle)', uk: 'Заміна гальм (передня вісь)' },
    images: [U('1747330038945-fb39f6e4b73c')],
    specs: {
      duration: 120, priceFrom: true,
      includes: {
        nl: ['Remschijven en -blokken', 'Remvloeistof controleren', 'Proefrit en remtest'],
        en: ['Brake discs and pads', 'Brake fluid check', 'Test drive and brake test'],
        uk: ['Гальмівні диски та колодки', 'Перевірка гальмівної рідини', 'Тест-драйв і перевірка гальм'],
      },
    },
    description: {
      nl: 'Piepende remmen of trillingen bij het remmen? We vervangen remschijven en -blokken met onderdelen van OE-kwaliteit, inclusief arbeid.\n\nDe exacte prijs hangt af van je model; vraag vrijblijvend een offerte aan.',
      en: 'Squeaking brakes or vibration when braking? We replace discs and pads with OE-quality parts, labour included.\n\nThe exact price depends on your model; request a free quote.',
      uk: 'Скриплять гальма чи відчуваєте вібрацію під час гальмування? Замінимо диски й колодки на запчастини якості OE, робота включена.\n\nТочна ціна залежить від моделі; запитайте безкоштовний кошторис.',
    },
  },
]

// Seed records with stable creation dates (newest first) so sorting looks natural.
export function buildSeed(makeId) {
  const now = Date.now()
  const catIds = {}
  const categories = SEED_CATEGORIES.map((c) => {
    const id = makeId()
    catIds[c.key] = id
    return { id, slug: c.slug, name: c.name, kind: c.kind, icon: c.icon, sort: c.sort }
  })
  const products = SEED_PRODUCTS.map((p, i) => ({
    id: makeId(),
    categoryId: catIds[p.cat],
    title: p.title,
    description: p.description,
    price: p.price,
    oldPrice: p.oldPrice ?? null,
    images: p.images,
    specs: p.specs,
    featured: !!p.featured,
    published: true,
    createdAt: new Date(now - i * 36e5 * 7).toISOString(),
  }))
  return { categories, products }
}
