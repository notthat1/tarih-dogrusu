// =========================================================================
// TARİHİ FİGÜRLER — YAŞAM ÇİZGİLERİ, ESERLER, EYLEMLER & HARİTA ROTALARI (TR/EN/RU)
// =========================================================================
window.FIGURE_GROUPS = [
  { id: "devrimci_teorisyen", icon: "🚩", color: "#dc2626", tr: "Devrimci Teorisyenler", en: "Revolutionary Theorists", ru: "Революционные теоретики" },
  { id: "devrimci_onder",     icon: "✊", color: "#c026d3", tr: "Devrimci & Halk Önderleri", en: "Revolutionary & People's Leaders", ru: "Революционные и народные вожди" },
  { id: "edebiyat_sanat",     icon: "✍", color: "#2563eb", tr: "Edebiyat & Düşünce", en: "Literature & Thought", ru: "Литература и мысль" },
  { id: "devlet_kurucu",      icon: "🏛", color: "#0284c7", tr: "Kurucu & Devlet Önderleri", en: "Founders & Statespeople", ru: "Государственные деятели" },
  { id: "peygamber_inanc",    icon: "🕊", color: "#0d9488", tr: "Peygamberler & İnanç Önderleri", en: "Prophets & Religious Figures", ru: "Пророки и духовные лидеры" }
];

window.HISTORICAL_FIGURES = [
  // 1. PYOTR KROPOTKİN
  {
    id: "fig-kropotkin",
    figureGroup: "devrimci_teorisyen",
    year: 1842, month: 12, day: 9,
    endYear: 1921, endMonth: 2, endDay: 8,
    wiki: "https://en.wikipedia.org/wiki/Peter_Kropotkin",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9A%D1%80%D0%BE%D0%BF%D0%BE%D1%82%D0%BA%D0%B8%D0%BD,_%D0%9F%D1%91%D1%82%D1%80_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B5%D0%B5%D0%B2%D0%B8%D1%87",
    title: { tr: "Pyotr Kropotkin", en: "Peter Kropotkin", ru: "Пётр Кропоткин" },
    summary: {
      tr: "Rus coğrafyacı, doğa bilimci ve anarko-komünizmin baş teorisyeni. Sibirya keşiflerindeki ekolojik gözlemlerini 'Karşılıklı Yardımlaşma' ve 'Ekmeğin Fethi' eserlerinde birleştirerek devletsiz, dayanışmacı toplum kuramını geliştirdi.",
      en: "Russian geographer, naturalist, and leading theorist of anarcho-communism. Synthesized Siberian field observations into 'Mutual Aid' and 'The Conquest of Bread', advancing a stateless cooperative vision of society.",
      ru: "Русский географ, естествоиспытатель и главный теоретик анархо-коммунизма. Обобщил сибирские наблюдения в трудах «Взаимная помощь» и «Хлеб и воля», разработав теорию безгосударственного общества взаимопомощи."
    },
    periods: [
      { id: "krop-p1", startYear: 1842, endYear: 1872, color: "#0284c7", title: { tr: "Gençlik & Sibirya Coğrafya Keşifleri", en: "Youth & Siberian Geographical Expeditions", ru: "Юность и сибирские экспедиции" } },
      { id: "krop-p2", startYear: 1872, endYear: 1886, color: "#dc2626", title: { tr: "Anarşist Örgütlenme, Hapishane & Firar", en: "Anarchist Organizing, Imprisonment & Escape", ru: "Анархистская борьба, тюрьма и побег" } },
      { id: "krop-p3", startYear: 1886, endYear: 1917, color: "#7c3aed", title: { tr: "İngiltere Sürgünü & Büyük Eserler", en: "British Exile & Major Theoretical Works", ru: "Эмиграция в Англии и главные труды" } },
      { id: "krop-p4", startYear: 1917, endYear: 1921, color: "#059669", title: { tr: "Rusya'ya Dönüş & Dmitrov Yılları", en: "Return to Russia & Dmitrov Years", ru: "Возвращение в Россию и Дмитров" } }
    ],
    milestones: [
      { year: 1842, month: 12, day: 9, kind: "birth", lat: 55.7558, lng: 37.6173, place: { tr: "Moskova, Rusya", en: "Moscow, Russia", ru: "Москва, Россия" }, title: { tr: "Doğum (Moskova)", en: "Birth (Moscow)", ru: "Рождение (Москва)" }, note: { tr: "Rurik soyundan gelen soylu bir ailede doğdu; erken yaşta serflik karşıtı duyarlılık geliştirdi.", en: "Born into a noble family; developed early opposition to serfdom.", ru: "Родился в княжеской семье; с юности выступал против крепостного права." } },
      { year: 1862, kind: "action", lat: 52.0336, lng: 113.5010, place: { tr: "Çita & Amur, Doğu Sibirya", en: "Chita & Amur, Eastern Siberia", ru: "Чита и Амур, Восточная Сибирь" }, title: { tr: "Sibirya Keşifleri & Karşılıklı Yardımlaşma Gözlemleri", en: "Siberian Expeditions & Mutual Aid Observations", ru: "Сибирские экспедиции и наблюдения взаимопомощи" }, note: { tr: "50.000 mil kat ederek Asya'nın dağ haritasını yeniledi; doğada tür içi dayanışmayı gözlemledi.", en: "Traveled 50,000 miles revising Asian geography and observing animal and communal cooperation.", ru: "Прошёл 50 000 миль, пересмотрел орографию Азии и наблюдал взаимопомощь в природе." } },
      { year: 1872, kind: "action", lat: 47.1410, lng: 7.0020, place: { tr: "Jura / Cenevre, İsviçre", en: "Jura / Geneva, Switzerland", ru: "Юра / Женева, Швейцария" }, title: { tr: "Jura Federasyonu ile Tanışma & Anarşizmi Benimseme", en: "Meets Jura Federation & Embraces Anarchism", ru: "Встреча с Юрской федерацией и переход к анархизму" }, note: { tr: "İsviçreli saat işçilerinin eşitlikçi özyönetiminden etkilenerek anarşizmi benimsedi.", en: "Inspired by egalitarian Swiss watchmakers' federations, embraced anarchism.", ru: "Вдохновившись самоуправлением швейцарских часовщиков, стал анархистом." } },
      { year: 1876, month: 6, day: 30, kind: "exile", lat: 59.9500, lng: 30.3167, place: { tr: "St. Petersburg, Rusya", en: "St. Petersburg, Russia", ru: "Санкт-Петербург, Россия" }, title: { tr: "Petropavlovsk Kalesi'nden Tarihi Firar", en: "Daring Escape from Peter & Paul Fortress", ru: "Дерзкий побег из Петропавловской крепости" }, note: { tr: "Çaykovski Çevresi davasıyla hapsedildiği kaleden yoldaşlarının keman işaretiyle kaçıp İngiltere'ye ulaştı.", en: "Escaped military hospital custody on a violin signal from comrades and fled to Britain.", ru: "Бежал из Николаевского госпиталя по сигналу скрипки товарищей и уехал в Англию." } },
      { year: 1883, kind: "exile", lat: 45.7640, lng: 4.8357, place: { tr: "Lyon & Clairvaux, Fransa", en: "Lyon & Clairvaux, France", ru: "Лион и Клерво, Франция" }, title: { tr: "Lyon Davası & Fransa'da Hapis", en: "Lyon Trial & Imprisonment in France", ru: "Лионский процесс и тюрьма во Франции" }, note: { tr: "Uluslararası protesto kampanyasıyla (Victor Hugo, Spencer vb.) 1886'da serbest bırakıldı.", en: "Imprisoned after Lyon Trial; freed in 1886 after international campaign.", ru: "Осуждён на Лионском процессе; освобождён в 1886 г. после международной кампании." } },
      { year: 1892, kind: "work", lat: 51.5074, lng: -0.1278, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "Ekmeğin Fethi (La Conquête du Pain)", en: "The Conquest of Bread", ru: "«Хлеб и воля»" }, note: { tr: "Anarko-komünizmin temel manifestosu: herkesin temel geçim ve barınma hakkının ortak üretimi.", en: "Foundational manifesto of anarcho-communism detailing cooperative production for all.", ru: "Основополагающий труд анархо-коммунизма о свободном кооперативном производстве." } },
      { year: 1902, kind: "work", lat: 50.8225, lng: -0.1372, place: { tr: "Londra / Brighton, Birleşik Krallık", en: "London / Brighton, UK", ru: "Лондон / Брайтон, Великобритания" }, title: { tr: "Karşılıklı Yardımlaşma (Mutual Aid)", en: "Mutual Aid: A Factor of Evolution", ru: "«Взаимная помощь как фактор эволюции»" }, note: { tr: "Sosyal Darwinizme karşı evrimde ve insanlık tarihinde işbirliğinin belirleyici rolünü kanıtlayan başyapıt.", en: "Landmark critique of Social Darwinism demonstrating cooperation across nature and history.", ru: "Классический труд против социал-дарвинизма о роли кооперации в эволюции и истории." } },
      { year: 1917, month: 6, kind: "action", lat: 59.9343, lng: 30.3351, place: { tr: "Petrograd, Rusya", en: "Petrograd, Russia", ru: "Петроград, Россия" }, title: { tr: "41 Yıllık Sürgünden Rusya'ya Dönüş", en: "Return to Russia After 41 Years in Exile", ru: "Возвращение в Россию после 41 года эмиграции" }, note: { tr: "Şubat Devrimi sonrası 60.000 kişiyle karşılandı; Bolşevik merkeziyetçiliğini ve Kızıl Terör'ü eleştirdi.", en: "Welcomed by 60,000 in Petrograd; criticized Bolshevik centralization and Red Terror.", ru: "Встречен 60 тысячами человек; критиковал большевистскую централизацию и террор." } },
      { year: 1921, month: 2, day: 8, kind: "death", lat: 56.3439, lng: 37.5203, place: { tr: "Dmitrov / Moskova, Rusya", en: "Dmitrov / Moscow, Russia", ru: "Дмитров / Москва, Россия" }, title: { tr: "Ölüm (Dmitrov) & Moskova'da Kitlesel Cenaze", en: "Death (Dmitrov) & Mass Funeral in Moscow", ru: "Смерть (Дмитров) и массовые похороны в Москве" }, note: { tr: "Etik eserini tamamlarken yaşamını yitirdi; Moskova'daki cenazesi SSCB'deki son büyük anarşist gösteri oldu.", en: "Died while writing 'Ethics'; his Moscow funeral was the last mass anarchist demonstration in Soviet Russia.", ru: "Умер за работой над «Этикой»; его похороны стали последней массовой акцией анархистов в СССР." } }
    ]
  },

  // 2. KARL MARX
  {
    id: "fig-marx",
    figureGroup: "devrimci_teorisyen",
    year: 1818, month: 5, day: 5,
    endYear: 1883, endMonth: 3, endDay: 14,
    wiki: "https://en.wikipedia.org/wiki/Karl_Marx",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D1%80%D0%BA%D1%81,_%D0%9A%D0%B0%D1%80%D0%BB",
    title: { tr: "Karl Marx", en: "Karl Marx", ru: "Карл Маркс" },
    summary: {
      tr: "Alman filozof, ekonomi politik eleştirmeni ve tarihsel materyalizmin kurucusu. 'Komünist Manifesto' ve 'Das Kapital' ile kapitalist üretim tarzının, artı-değerin ve sınıf mücadelesinin sistematik çözümlemesini yaptı.",
      en: "German philosopher, critic of political economy, and founder of historical materialism. Analyzed capitalism, surplus value, and class struggle in 'The Communist Manifesto' and 'Das Kapital'.",
      ru: "Немецкий философ, критик политэкономии и создатель исторического материализма. В «Манифесте» и «Капитале» раскрыл законы капитализма, прибавочной стоимости и классовой борьбы."
    },
    periods: [
      { id: "marx-p1", startYear: 1818, endYear: 1843, color: "#0284c7", title: { tr: "Trier, Berlin & Genç Hegelciler", en: "Trier, Berlin & Young Hegelians", ru: "Трир, Берлин и младогегельянцы" } },
      { id: "marx-p2", startYear: 1843, endYear: 1849, color: "#dc2626", title: { tr: "Paris, Brüksel & 1848 Devrimleri", en: "Paris, Brussels & 1848 Revolutions", ru: "Париж, Брюссель и революции 1848 г." } },
      { id: "marx-p3", startYear: 1849, endYear: 1883, color: "#7c3aed", title: { tr: "Londra Sürgünü, I. Enternasyonal & Kapital", en: "London Exile, First International & Capital", ru: "Лондон, I Интернационал и «Капитал»" } }
    ],
    milestones: [
      { year: 1818, month: 5, day: 5, kind: "birth", lat: 49.7596, lng: 6.6441, place: { tr: "Trier, Prusya (Almanya)", en: "Trier, Prussia (Germany)", ru: "Трир, Пруссия (Германия)" }, title: { tr: "Doğum (Trier)", en: "Birth (Trier)", ru: "Рождение (Трир)" }, note: { tr: "Renanya'nın Trier kentinde doğdu.", en: "Born in Trier in the Prussian Rhineland.", ru: "Родился в Трире в Рейнской провинции." } },
      { year: 1841, kind: "work", lat: 52.5200, lng: 13.4050, place: { tr: "Berlin & Jena, Almanya", en: "Berlin & Jena, Germany", ru: "Берлин и Йена, Германия" }, title: { tr: "Demokritos ve Epikuros Doktora Tezi", en: "Doctoral Thesis on Democritus & Epicurus", ru: "Докторская диссертация о Демокрите и Эпикуре" }, note: { tr: "Genç Hegelciler çevresinde felsefe doktorasını tamamladı.", en: "Completed doctorate in philosophy among the Young Hegelians.", ru: "Защитил докторскую диссертацию в кругу младогегельянцев." } },
      { year: 1844, kind: "work", lat: 48.8566, lng: 2.3522, place: { tr: "Paris, Fransa", en: "Paris, France", ru: "Париж, Франция" }, title: { tr: "1844 El Yazmaları & Engels ile Tanışma", en: "1844 Manuscripts & Partnership with Engels", ru: "«Рукописи 1844 года» и союз с Энгельсом" }, note: { tr: "Yabancılaşma kuramını geliştirdi ve Friedrich Engels ile ömür boyu sürecek dostluğu başlattı.", en: "Developed the theory of alienation and began his lifelong collaboration with Engels.", ru: "Разработал теорию отчуждения и начал пожизненное сотрудничество с Энгельсом." } },
      { year: 1848, month: 2, day: 21, kind: "work", lat: 50.8503, lng: 4.3517, place: { tr: "Brüksel, Belçika", en: "Brussels, Belgium", ru: "Брюссель, Бельгия" }, title: { tr: "Komünist Manifesto (Engels ile)", en: "The Communist Manifesto (with Engels)", ru: "«Манифест Коммунистической партии»" }, note: { tr: "1848 Avrupa devrimlerinin eşiğinde sınıf mücadelesi tarihini özetleyen manifesto yayımlandı.", en: "Published on the eve of the 1848 revolutions across Europe.", ru: "Опубликован накануне европейских революций 1848 года." } },
      { year: 1848, month: 6, kind: "action", lat: 50.9375, lng: 6.9603, place: { tr: "Köln, Almanya", en: "Cologne, Germany", ru: "Кёльн, Германия" }, title: { tr: "Neue Rheinische Zeitung & 1848 Devrimi", en: "Neue Rheinische Zeitung & 1848 Revolution", ru: "«Новая Рейнская газета» и революция 1848 г." }, note: { tr: "Devrimci gazetenin başyazarlığını yaptı; 1849'da Prusya'dan sürgün edildi.", en: "Edited the revolutionary daily before expulsion from Prussia in 1849.", ru: "Возглавлял революционную газету; в 1849 г. выслан из Пруссии." } },
      { year: 1864, month: 9, day: 28, kind: "action", lat: 51.5115, lng: -0.1230, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "I. Enternasyonal'in Kuruluşu", en: "Founding of the First International (IWA)", ru: "Основание Первого Интернационала" }, note: { tr: "Uluslararası Emekçiler Birliği'nin açılış konuşmasını ve tüzüğünü kaleme aldı.", en: "Authored the Inaugural Address and Rules of the International Workingmen's Association.", ru: "Написал Учредительный манифест и Устав Международного товарищества рабочих." } },
      { year: 1867, month: 9, day: 14, kind: "work", lat: 51.5194, lng: -0.1270, place: { tr: "Londra (British Museum), Birleşik Krallık", en: "London (British Museum), UK", ru: "Лондон (Британский музей), Великобритания" }, title: { tr: "Das Kapital — Cilt I", en: "Das Kapital — Volume I", ru: "«Капитал» — Том I" }, note: { tr: "Meta fetişizmi, emek-değer ve artı-değer sömürüsünü çözümleyen başyapıtı yayımlandı.", en: "Published his magnum opus analyzing commodities, labor-value, and surplus value.", ru: "Вышел первый том главного труда о законах капиталистического накопления." } },
      { year: 1871, kind: "work", lat: 51.5350, lng: -0.1450, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "Fransa'da İç Savaş (Paris Komünü Savunusu)", en: "The Civil War in France (Paris Commune)", ru: "«Гражданская война во Франции»" }, note: { tr: "Paris Komünü'nün doğrudan demokrasi deneyimini çözümleyen tarihî bildiri.", en: "Celebrated and analyzed the direct-democratic experiment of the Paris Commune.", ru: "Анализ опыта прямой демократии Парижской коммуны." } },
      { year: 1883, month: 3, day: 14, kind: "death", lat: 51.5670, lng: -0.1466, place: { tr: "Londra (Highgate), Birleşik Krallık", en: "London (Highgate), UK", ru: "Лондон (Хайгейт), Великобритания" }, title: { tr: "Ölüm (Londra)", en: "Death (London)", ru: "Смерть (Лондон)" }, note: { tr: "Londra'da yaşamını yitirdi; Highgate Mezarlığı'na defnedildi.", en: "Died in London and was buried at Highgate Cemetery.", ru: "Скончался в Лондоне, похоронен на Хайгейтском кладбище." } }
    ]
  },

  // 3. FRIEDRICH ENGELS
  {
    id: "fig-engels",
    figureGroup: "devrimci_teorisyen",
    year: 1820, month: 11, day: 28,
    endYear: 1895, endMonth: 8, endDay: 5,
    wiki: "https://en.wikipedia.org/wiki/Friedrich_Engels",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%AD%D0%BD%D0%B3%D0%B5%D0%BB%D1%8C%D1%81,_%D0%A4%D1%80%D0%B8%D0%B4%D1%80%D0%B8%D1%85",
    title: { tr: "Friedrich Engels", en: "Friedrich Engels", ru: "Фридрих Энгельс" },
    summary: {
      tr: "Alman filozof, sosyal bilimci ve Marksist kuramın Karl Marx ile ortak kurucusu. Manchester işçi sınıfı araştırması, 'Anti-Dühring' ve 'Ailenin, Özel Mülkiyetin ve Devletin Kökeni' ile tarih ve antropolojiye yön verdi.",
      en: "German philosopher, social scientist, and co-founder of Marxism with Karl Marx. Authored 'Condition of the Working Class in England', 'Anti-Dühring', and 'Origin of the Family, Private Property and the State'.",
      ru: "Немецкий философ, социолог и сооснователь марксизма. Автор трудов о положении рабочего класса в Англии, «Анти-Дюринга» и «Происхождения семьи, частной собственности и государства»."
    },
    periods: [
      { id: "eng-p1", startYear: 1820, endYear: 1848, color: "#0284c7", title: { tr: "Barmen, Manchester & Manifesto", en: "Barmen, Manchester & Manifesto", ru: "Бармен, Манчестер и Манифест" } },
      { id: "eng-p2", startYear: 1848, endYear: 1870, color: "#dc2626", title: { tr: "1849 Barikatları & Manchester Yılları", en: "1849 Barricades & Manchester Years", ru: "Баррикады 1849 г. и Манчестер" } },
      { id: "eng-p3", startYear: 1870, endYear: 1895, color: "#7c3aed", title: { tr: "Londra, Kuramsal Başyapıtlar & Kapital Cilt II–III", en: "London, Major Works & Capital Vols. II–III", ru: "Лондон, главные труды и тома II–III «Капитала»" } }
    ],
    milestones: [
      { year: 1820, month: 11, day: 28, kind: "birth", lat: 51.2700, lng: 7.2000, place: { tr: "Barmen (Wuppertal), Almanya", en: "Barmen (Wuppertal), Germany", ru: "Бармен (Вупперталь), Германия" }, title: { tr: "Doğum (Barmen)", en: "Birth (Barmen)", ru: "Рождение (Бармен)" }, note: { tr: "Tekstil sanayicisi bir ailenin çocuğu olarak Renanya'da doğdu.", en: "Born into a textile manufacturing family in the Rhineland.", ru: "Родился в семье текстильного фабриканта в Рейнской области." } },
      { year: 1845, kind: "work", lat: 53.4808, lng: -2.2426, place: { tr: "Manchester, Birleşik Krallık", en: "Manchester, UK", ru: "Манчестер, Великобритания" }, title: { tr: "İngiltere'de Emekçi Sınıfın Durumu", en: "The Condition of the Working Class in England", ru: "«Положение рабочего класса в Англии»" }, note: { tr: "Mary Burns'ün rehberliğinde Manchester işçi mahallelerini belgeleyen öncü kent sosyolojisi eseri.", en: "Pioneering urban ethnography of industrial Manchester guided by Irish worker Mary Burns.", ru: "Пионерское исследование условий жизни рабочих Манчестера при помощи Мэри Бёрнс." } },
      { year: 1848, month: 2, kind: "work", lat: 50.8503, lng: 4.3517, place: { tr: "Brüksel, Belçika", en: "Brussels, Belgium", ru: "Брюссель, Бельгия" }, title: { tr: "Komünist Manifesto (Marx ile)", en: "The Communist Manifesto (with Marx)", ru: "«Манифест Коммунистической партии»" }, note: { tr: "İlk taslağı olan 'Komünizmin İlkeleri'nin ardından Marx ile manifestoyu yazdı.", en: "Co-authored the Manifesto building on his earlier 'Principles of Communism'.", ru: "Написал Манифест вместе с Марксом на основе своих «Принципов коммунизма»." } },
      { year: 1849, month: 5, kind: "action", lat: 49.0069, lng: 8.4037, place: { tr: "Elberfeld & Baden, Almanya", en: "Elberfeld & Baden, Germany", ru: "Эльберфельд и Баден, Германия" }, title: { tr: "1849 Baden-Palatina Silahlı Ayaklanması", en: "1849 Baden-Palatinate Armed Uprising", ru: "Баденско-Пфальцское восстание 1849 г." }, note: { tr: "Willich gönüllü birliğinde emir subayı olarak dört muharebede savaştı; yenilgi sonrası İsviçre'ye çekildi.", en: "Fought in four battles as aide-de-camp in Willich's corps before retreating to Switzerland.", ru: "Участвовал в четырёх боях в отряде Виллиха, затем отступил в Швейцарию." } },
      { year: 1878, kind: "work", lat: 51.5390, lng: -0.1550, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "Anti-Dühring & Ütopik Sosyalizmden Bilimsel Sosyalizme", en: "Anti-Dühring & Socialism: Utopian and Scientific", ru: "«Анти-Дюринг» и «Развитие социализма»" }, note: { tr: "Marksist felsefe ve doğa bilimleri yaklaşımını geniş kitlelere tanıttı.", en: "Popularized Marxist philosophy and political economy across Europe.", ru: "Систематизировал марксистскую философию и политэкономию." } },
      { year: 1884, kind: "work", lat: 51.5390, lng: -0.1550, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "Ailenin, Özel Mülkiyetin ve Devletin Kökeni", en: "The Origin of the Family, Private Property and the State", ru: "«Происхождение семьи, частной собственности и государства»" }, note: { tr: "Ataerki, özel mülkiyet ve devletin tarihsel doğuşunu antropolojik verilerle irdeleyen klasik eser.", en: "Classic materialist analysis of patriarchy, private property, and state formation.", ru: "Классический труд о генезисе патриархата, частной собственности и государства." } },
      { year: 1894, kind: "work", lat: 51.5390, lng: -0.1550, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "Kapital Cilt II (1885) & Cilt III'ün Yayımlanması", en: "Edits & Publishes Capital Vols. II (1885) & III (1894)", ru: "Издание II (1885) и III (1894) томов «Капитала»" }, note: { tr: "Marx'ın ölümünden sonra dağınık el yazmalarını 11 yıl çalışarak yayıma hazırladı.", en: "Spent 11 years assembling and editing Marx's posthumous manuscripts.", ru: "11 лет готовил к печати рукописи II и III томов «Капитала» после смерти Маркса." } },
      { year: 1895, month: 8, day: 5, kind: "death", lat: 50.7370, lng: 0.2470, place: { tr: "Londra / Eastbourne, Birleşik Krallık", en: "London / Eastbourne, UK", ru: "Лондон / Истборн, Великобритания" }, title: { tr: "Ölüm (Londra; külleri Beachy Head'e serpildi)", en: "Death (London; ashes scattered off Beachy Head)", ru: "Смерть (Лондон; прах развеян у Бичи-Хед)" }, note: { tr: "Vasiyeti üzerine külleri Manş Denizi kıyılarına serpildi.", en: "As requested, his ashes were scattered into the sea off Beachy Head.", ru: "По завещанию прах развеян над морем у мыса Бичи-Хед." } }
    ]
  },

  // 4. MİHAİL BAKUNİN
  {
    id: "fig-bakunin",
    figureGroup: "devrimci_teorisyen",
    year: 1814, month: 5, day: 30,
    endYear: 1876, endMonth: 7, endDay: 1,
    wiki: "https://en.wikipedia.org/wiki/Mikhail_Bakunin",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%91%D0%B0%D0%BA%D1%83%D0%BD%D0%B8%D0%BD,_%D0%9C%D0%B8%D1%85%D0%B0%D0%B8%D0%BB_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80%D0%BE%D0%B2%D0%B8%D1%87",
    title: { tr: "Mihail Bakunin", en: "Mikhail Bakunin", ru: "Михаил Бакунин" },
    summary: {
      tr: "Rus devrimci ve kolektivist anarşizmin kurucusu. 1848–1849 Avrupa barikatlarından Sibirya firarına, I. Enternasyonal'de Marx'la yürüttüğü devlet eleştirisi tartışmalarına dek modern anarşizmin öncü figürü.",
      en: "Russian revolutionary and founder of collectivist anarchism. From the 1848–1849 barricades and Siberian escape to his First International debates with Marx, he shaped modern anti-authoritarian socialism.",
      ru: "Русский революционер и основатель коллективистского анархизма. Участник баррикад 1848–1849 гг., беглец из Сибири, главный оппонент Маркса в I Интернационале."
    },
    periods: [
      { id: "bak-p1", startYear: 1814, endYear: 1849, color: "#0284c7", title: { tr: "Rusya, Berlin & 1848–49 Barikatları", en: "Russia, Berlin & 1848–49 Barricades", ru: "Россия, Берлин и баррикады 1848–49 гг." } },
      { id: "bak-p2", startYear: 1849, endYear: 1861, color: "#dc2626", title: { tr: "Kaleler, Sibirya Sürgünü & Dünya Çapında Firar", en: "Fortresses, Siberian Exile & Global Escape", ru: "Крепости, сибирская ссылка и кругосветный побег" } },
      { id: "bak-p3", startYear: 1861, endYear: 1876, color: "#7c3aed", title: { tr: "İtalya, İsviçre & I. Enternasyonal", en: "Italy, Switzerland & First International", ru: "Италия, Швейцария и I Интернационал" } }
    ],
    milestones: [
      { year: 1814, month: 5, day: 30, kind: "birth", lat: 57.0320, lng: 34.4810, place: { tr: "Pryamuhino, Tver, Rusya", en: "Pryamukhino, Tver, Russia", ru: "Прямухино, Тверская губ., Россия" }, title: { tr: "Doğum (Pryamuhino)", en: "Birth (Pryamukhino)", ru: "Рождение (Прямухино)" }, note: { tr: "Tver yakınlarında doğdu; gençliğinde topçu subaylığından ayrılıp felsefeye yöneldi.", en: "Born near Tver; resigned his artillery commission to study philosophy.", ru: "Родился близ Твери; оставил военную службу ради философии." } },
      { year: 1842, kind: "work", lat: 52.5200, lng: 13.4050, place: { tr: "Berlin & Dresden, Almanya", en: "Berlin & Dresden, Germany", ru: "Берлин и Дрезден, Германия" }, title: { tr: "Almanya'da Gericilik: 'Yıkma Tutkusu Yaratıcı Bir Tutkudur'", en: "'The Reaction in Germany' Essay", ru: "Статья «Реакция в Германии»" }, note: { tr: "Ünlü 'yıkma tutkusu aynı zamanda yaratıcı bir tutkudur' cümlesiyle Sol Hegelcilikte çığır açtı.", en: "Penned his famous dictum 'the passion for destruction is a creative passion, too'.", ru: "Сформулировал знаменитый афоризм «страсть к разрушению есть вместе с тем и творческая страсть»." } },
      { year: 1849, month: 5, kind: "action", lat: 51.0504, lng: 13.7373, place: { tr: "Prag & Dresden, Almanya", en: "Prague & Dresden, Germany", ru: "Прага и Дрезден, Германия" }, title: { tr: "Dresden Ayaklanması & İdam Cezası", en: "Dresden Uprising & Death Sentence", ru: "Дрезденское восстание и смертный приговор" }, note: { tr: "Richard Wagner ile Dresden barikatlarını yönetti; yakalanıp Rusya'ya iade edildi.", en: "Led the Dresden barricades alongside Richard Wagner; captured and extradited to Russia.", ru: "Руководил дрезденскими баррикадами вместе с Р. Вагнером; выдан России." } },
      { year: 1861, kind: "exile", lat: 52.2869, lng: 104.3050, place: { tr: "İrkutsk / Amur → Japonya → Londra", en: "Irkutsk / Amur → Japan → London", ru: "Иркутск / Амур → Япония → Лондон" }, title: { tr: "Sibirya'dan Japonya ve ABD Üzerinden Tarihi Kaçış", en: "Epic Escape from Siberia via Japan & USA", ru: "Побег из Сибири через Японию и США" }, note: { tr: "Amur Nehri'nden gemiyle Japonya'ya, oradan San Francisco ve New York üzerinden Londra'ya kaçtı.", en: "Escaped down the Amur River to Japan, sailing via San Francisco and New York to London.", ru: "Бежал по Амуру в Японию, а оттуда через США добрался до Лондона." } },
      { year: 1868, kind: "action", lat: 46.2044, lng: 6.1432, place: { tr: "Cenevre, İsviçre", en: "Geneva, Switzerland", ru: "Женева, Швейцария" }, title: { tr: "I. Enternasyonal'e Katılım & Lahey Bölünmesi (1872)", en: "Joins First International & Hague Split (1872)", ru: "I Интернационал и Гаагский раскол (1872)" }, note: { tr: "İşçi devletinin yeni bir bürokratik sınıf yaratacağını savunarak anti-otoriter St. Imier Enternasyonali'ni kurdu.", en: "Warned that a 'workers' state' would create a new ruling bureaucracy; founded St. Imier International.", ru: "Предупреждал о диктатуре новой бюрократии; основал Сент-Имьенский Интернационал." } },
      { year: 1873, kind: "work", lat: 46.1709, lng: 8.7995, place: { tr: "Locarno / Zürih, İsviçre", en: "Locarno / Zurich, Switzerland", ru: "Локарно / Цюрих, Швейцария" }, title: { tr: "Devletçilik ve Anarşi & Tanrı ve Devlet", en: "Statism and Anarchy & God and the State", ru: "«Государственность и анархия» и «Бог и государство»" }, note: { tr: "Otoriter sosyalizm ve devlet mekanizmasının en kapsamlı anarşist eleştirilerini yazdı.", en: "Wrote his classic critiques of state socialism and religious/political authority.", ru: "Главные труды с критикой этатизма и авторитарного социализма." } },
      { year: 1876, month: 7, day: 1, kind: "death", lat: 46.9480, lng: 7.4474, place: { tr: "Bern, İsviçre", en: "Bern, Switzerland", ru: "Берн, Швейцария" }, title: { tr: "Ölüm (Bern)", en: "Death (Bern)", ru: "Смерть (Берн)" }, note: { tr: "İsviçre'nin Bern kentinde yaşamını yitirdi.", en: "Died in Bern, Switzerland.", ru: "Скончался в Берне, Швейцария." } }
    ]
  },

  // 5. VLADİMİR LENİN
  {
    id: "fig-lenin",
    figureGroup: "devrimci_teorisyen",
    year: 1870, month: 4, day: 22,
    endYear: 1924, endMonth: 1, endDay: 21,
    wiki: "https://en.wikipedia.org/wiki/Vladimir_Lenin",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9B%D0%B5%D0%BD%D0%B8%D0%BD,_%D0%92%D0%BB%D0%B0%D0%B4%D0%B8%D0%BC%D0%B8%D1%80_%D0%98%D0%BB%D1%8C%D0%B8%D1%87",
    title: { tr: "Vladimir Lenin", en: "Vladimir Lenin", ru: "Владимир Ленин" },
    summary: {
      tr: "Rus devrimci, Bolşevik Partisi'nin kurucusu, 1917 Ekim Devrimi'nin önderi ve Sovyetler Birliği'nin ilk devlet başkanı. 'Ne Yapmalı?', 'Emperyalizm' ve 'Devlet ve Devrim' ile 20. yüzyıl siyasetini derinden etkiledi.",
      en: "Russian revolutionary, founder of the Bolshevik Party, leader of the 1917 October Revolution, and first head of the Soviet state. Authored 'What Is to Be Done?', 'Imperialism', and 'The State and Revolution'.",
      ru: "Русский революционер, создатель партии большевиков, вождь Октябрьской революции 1917 г. и основатель Советского государства. Автор работ «Что делать?», «Империализм» и «Государство и революция»."
    },
    periods: [
      { id: "len-p1", startYear: 1870, endYear: 1900, color: "#0284c7", title: { tr: "Simbirsk, Kazan & Sibirya Sürgünü", en: "Simbirsk, Kazan & Siberian Exile", ru: "Симбирск, Казань и сибирская ссылка" } },
      { id: "len-p2", startYear: 1900, endYear: 1917, color: "#7c3aed", title: { tr: "Avrupa Sürgünü, Bolşevizm & Kuram", en: "European Exile, Bolshevism & Theory", ru: "Эмиграция, большевизм и теория" } },
      { id: "len-p3", startYear: 1917, endYear: 1924, color: "#dc2626", title: { tr: "1917 Devrimi, İç Savaş & SSCB", en: "1917 Revolution, Civil War & USSR", ru: "Революция 1917 г., Гражданская война и СССР" } }
    ],
    milestones: [
      { year: 1870, month: 4, day: 22, kind: "birth", lat: 54.3142, lng: 48.4031, place: { tr: "Simbirsk (Ulyanovsk), Rusya", en: "Simbirsk (Ulyanovsk), Russia", ru: "Симбирск (Ульяновск), Россия" }, title: { tr: "Doğum (Simbirsk)", en: "Birth (Simbirsk)", ru: "Рождение (Симбирск)" }, note: { tr: "Volga kıyısındaki Simbirsk'te doğdu; ağabeyi Aleksandr'ın 1887'de idamı yaşamını belirledi.", en: "Born on the Volga; his brother Alexander's 1887 execution deeply radicalized him.", ru: "Родился в Симбирске; казнь брата Александра в 1887 г. предопределила его путь." } },
      { year: 1897, kind: "exile", lat: 53.3269, lng: 91.9347, place: { tr: "Şuşenskoye, Sibirya, Rusya", en: "Shushenskoye, Siberia, Russia", ru: "Шушенское, Сибирь, Россия" }, title: { tr: "Sibirya Sürgünü & Rusya'da Kapitalizmin Gelişmesi", en: "Siberian Exile & 'Development of Capitalism in Russia'", ru: "Сибирская ссылка и «Развитие капитализма в России»" }, note: { tr: "Nadejda Krupskaya ile evlendi ve Rus ekonomisinin Marksist analizini tamamladı.", en: "Married Nadezhda Krupskaya and completed his economic study of Russia.", ru: "Женился на Н. Крупской и завершил исследование русской экономики." } },
      { year: 1902, kind: "work", lat: 48.1351, lng: 11.5820, place: { tr: "Münih & Londra", en: "Munich & London", ru: "Мюнхен и Лондон" }, title: { tr: "Ne Yapmalı? & Bolşevik-Menşevik Ayrımı (1903)", en: "'What Is to Be Done?' & Bolshevik Split (1903)", ru: "«Что делать?» и раскол РСДРП (1903)" }, note: { tr: "Profesyonel devrimcilerden oluşan öncü parti modelini savundu.", en: "Advocated a vanguard party of professional revolutionaries; split at the 1903 London Congress.", ru: "Выдвинул модель партии профессиональных революционеров." } },
      { year: 1916, kind: "work", lat: 47.3769, lng: 8.5417, place: { tr: "Zürih, İsviçre", en: "Zurich, Switzerland", ru: "Цюрих, Швейцария" }, title: { tr: "Emperyalizm: Kapitalizmin En Yüksek Aşaması", en: "Imperialism, the Highest Stage of Capitalism", ru: "«Империализм как высшая стадия капитализма»" }, note: { tr: "I. Dünya Savaşı'nı tekelci finans kapitalizminin küresel paylaşım savaşı olarak çözümledi.", en: "Analyzed WWI as an imperialist struggle driven by monopoly finance capital.", ru: "Объяснил Первую мировую войну борьбой монополистического финансового капитала." } },
      { year: 1917, month: 4, day: 16, kind: "action", lat: 59.9560, lng: 30.3560, place: { tr: "Petrograd (Finlandiya Garı), Rusya", en: "Petrograd (Finland Station), Russia", ru: "Петроград (Финляндский вокзал), Россия" }, title: { tr: "Nisan Tezleri, Devlet ve Devrim & Ekim Devrimi", en: "April Theses, 'State and Revolution' & October Revolution", ru: "Апрельские тезисы, «Государство и революция» и Октябрь" }, note: { tr: "Zürih'ten mühürlü trenle dönüp 'Bütün İktidar Sovyetlere' çağrısını yaptı; Ekim'de iktidarı aldı.", en: "Returned via sealed train, called for 'All Power to the Soviets', and led the October Revolution.", ru: "Вернулся в пломбированном вагоне, выдвинул лозунг «Вся власть Советам!» и возглавил Октябрьскую революцию." } },
      { year: 1921, kind: "action", lat: 55.7520, lng: 37.6175, place: { tr: "Moskova, SSCB", en: "Moscow, USSR", ru: "Москва, СССР" }, title: { tr: "NEP Reformu & SSCB'nin Kuruluşu (1922)", en: "NEP Policy & Founding of USSR (1922)", ru: "Переход к НЭПу и образование СССР (1922)" }, note: { tr: "İç Savaş ve Kronstadt sonrası Yeni Ekonomi Politikası'nı başlattı; son notlarında Stalin'in yetkilerini uyardı.", en: "Introduced the New Economic Policy; warned against Stalin's concentration of power in his Testament.", ru: "Ввёл НЭП; в «Письме к съезду» предупреждал о сосредоточении власти у Сталина." } },
      { year: 1924, month: 1, day: 21, kind: "death", lat: 55.5050, lng: 37.7680, place: { tr: "Gorki, Moskova yakını, SSCB", en: "Gorki, near Moscow, USSR", ru: "Горки, Подмосковье, СССР" }, title: { tr: "Ölüm (Gorki)", en: "Death (Gorki)", ru: "Смерть (Горки)" }, note: { tr: "Geçirdiği inmeler sonrası Gorki'de yaşamını yitirdi.", en: "Died in Gorki after a series of strokes.", ru: "Скончался в Горках после серии инсультов." } }
    ]
  },

  // 6. ROSA LUXEMBURG
  {
    id: "fig-luxemburg",
    figureGroup: "devrimci_teorisyen",
    year: 1871, month: 3, day: 5,
    endYear: 1919, endMonth: 1, endDay: 15,
    wiki: "https://en.wikipedia.org/wiki/Rosa_Luxemburg",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9B%D1%8E%D0%BA%D1%81%D0%B5%D0%BC%D0%B1%D1%83%D1%80%D0%B3,_%D0%A0%D0%BE%D0%B7%D0%B0",
    title: { tr: "Rosa Luxemburg", en: "Rosa Luxemburg", ru: "Роза Люксембург" },
    summary: {
      tr: "Polonyalı-Alman Marksist teorisyen, iktisatçı, savaş karşıtı devrimci ve Spartaküs Birliği kurucusu. Kitle grevi, sermaye birikimi ve özgürlükçü demokratik sosyalizm savunusuyla ('Özgürlük her zaman farklı düşünenin özgürlüğüdür') tanınır.",
      en: "Polish-German Marxist theorist, economist, anti-war revolutionary, and co-founder of the Spartacus League. Famed for her works on mass strikes, capital accumulation, and democratic freedom.",
      ru: "Польско-немецкий марксистский теоретик, экономист, антивоенная революционерка и соосновательница «Союза Спартака». Известна трудами о массовой стачке, накоплении капитала и демократической свободе."
    },
    periods: [
      { id: "lux-p1", startYear: 1871, endYear: 1898, color: "#0284c7", title: { tr: "Polonya Gençliği & Zürih Doktorası", en: "Polish Youth & Zurich Doctorate", ru: "Юность в Польше и докторантура в Цюрихе" } },
      { id: "lux-p2", startYear: 1898, endYear: 1914, color: "#7c3aed", title: { tr: "Berlin SPD, 1905 Devrimi & Sermaye Birikimi", en: "Berlin SPD, 1905 Revolution & Accumulation of Capital", ru: "Берлин, революция 1905 г. и «Накопление капитала»" } },
      { id: "lux-p3", startYear: 1914, endYear: 1919, color: "#dc2626", title: { tr: "Savaş Karşıtı Mücadele & Spartaküs", en: "Anti-War Resistance & Spartacus League", ru: "Антивоенная борьба и «Спартак»" } }
    ],
    milestones: [
      { year: 1871, month: 3, day: 5, kind: "birth", lat: 50.7231, lng: 23.2519, place: { tr: "Zamość, Polonya", en: "Zamość, Poland", ru: "Замосць, Польша" }, title: { tr: "Doğum (Zamość)", en: "Birth (Zamość)", ru: "Рождение (Замосць)" }, note: { tr: "Rus Polonyası'ndaki Zamość kentinde doğdu; lise yıllarında yeraltı işçi hareketine katıldı.", en: "Born in Russian Poland; joined underground socialist organizing in Warsaw.", ru: "Родилась в Замосци; в юности примкнула к подпольной партии «Пролетариат»." } },
      { year: 1897, kind: "work", lat: 47.3769, lng: 8.5417, place: { tr: "Zürih, İsviçre", en: "Zurich, Switzerland", ru: "Цюрих, Швейцария" }, title: { tr: "Zürih Üniversitesi İktisat Doktorası", en: "Doctorate in Political Economy (Zurich)", ru: "Докторская степень по политэкономии (Цюрих)" }, note: { tr: "Polonya'nın sınai gelişimi üzerine doktorasını tamamlayan ilk kadın iktisatçılardan oldu.", en: "One of the first women to earn a doctorate in economics in Europe.", ru: "Одна из первых женщин в Европе, получивших докторскую степень по экономике." } },
      { year: 1900, kind: "work", lat: 52.5200, lng: 13.4050, place: { tr: "Berlin, Almanya", en: "Berlin, Germany", ru: "Берлин, Германия" }, title: { tr: "Sosyal Reform mu Devrim mi?", en: "Reform or Revolution?", ru: "«Социальная реформа или революция?»" }, note: { tr: "Eduard Bernstein'ın evrimci revizyonizmine karşı devrimci dönüşümü savunan klasik polemik.", en: "Classic critique of Eduard Bernstein's evolutionary revisionism.", ru: "Классическая полемика против ревизионизма Эдуарда Бернштейна." } },
      { year: 1905, month: 12, kind: "action", lat: 52.2297, lng: 21.0122, place: { tr: "Varşova, Polonya", en: "Warsaw, Poland", ru: "Варшава, Польша" }, title: { tr: "1905 Devrimi'ne Katılım & Kitle Grevi (1906)", en: "Joins 1905 Revolution & 'The Mass Strike' (1906)", ru: "Участие в революции 1905 г. и «Массовая стачка»" }, note: { tr: "Sahte pasaportla Varşova'ya gidip devrime katıldı; tutuklandı, ardından 'Kitle Grevi'ni yazdı.", en: "Entered Warsaw incognito to join the revolution; imprisoned and authored 'The Mass Strike'.", ru: "Нелегально приехала в Варшаву, была арестована, затем написала «Массовую стачку»." } },
      { year: 1913, kind: "work", lat: 52.5200, lng: 13.4050, place: { tr: "Berlin, Almanya", en: "Berlin, Germany", ru: "Берлин, Германия" }, title: { tr: "Sermaye Birikimi (Die Akkumulation des Kapitals)", en: "The Accumulation of Capital", ru: "«Накопление капитала»" }, note: { tr: "Kapitalizmin sürekliliği için kapitalist olmayan pazarlara ve emperyalizme bağımlı olduğunu gösterdi.", en: "Demonstrated capitalism's structural dependence on imperialist expansion.", ru: "Показала зависимость капитализма от империалистической экспансии." } },
      { year: 1918, kind: "exile", lat: 51.1079, lng: 17.0385, place: { tr: "Breslau (Wrocław) Hapishanesi", en: "Breslau (Wrocław) Prison", ru: "Тюрьма в Бреслау (Вроцлав)" }, title: { tr: "Savaş Karşıtı Hapis & Rus Devrimi Eleştirisi", en: "Anti-War Imprisonment & 'The Russian Revolution'", ru: "Тюрьма за антивоенную позицию и «О русской революции»" }, note: { tr: "I. Dünya Savaşı'na karşı çıktığı için hapsedildi; hapiste demokrasi ve basın özgürlüğünü savundu.", en: "Imprisoned for opposing WWI; wrote her famous defense of democratic freedoms in prison.", ru: "В заключении за антивоенную агитацию написала защиту демократических свобод." } },
      { year: 1919, month: 1, day: 15, kind: "death", lat: 52.5075, lng: 13.3470, place: { tr: "Berlin (Landwehr Kanalı), Almanya", en: "Berlin (Landwehr Canal), Germany", ru: "Берлин (Ландвер-канал), Германия" }, title: { tr: "Spartaküs Ayaklanması & Katledilişi", en: "Spartacist Uprising & Assassination", ru: "Восстание спартакистов и убийство" }, note: { tr: "Alman Devrimi sırasında Karl Liebknecht ile birlikte Freikorps milislerince katledildi.", en: "Assassinated alongside Karl Liebknecht by right-wing Freikorps paramilitaries.", ru: "Убита боевиками фрайкора вместе с Карлом Либкнехтом." } }
    ]
  },

  // 7. ERRICO MALATESTA
  {
    id: "fig-malatesta",
    figureGroup: "devrimci_teorisyen",
    year: 1853, month: 12, day: 14,
    endYear: 1932, endMonth: 7, endDay: 22,
    wiki: "https://en.wikipedia.org/wiki/Errico_Malatesta",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D0%BB%D0%B0%D1%82%D0%B5%D1%81%D1%82%D0%B0,_%D0%AD%D1%80%D1%80%D0%B8%D0%BA%D0%BE",
    title: { tr: "Errico Malatesta", en: "Errico Malatesta", ru: "Эррико Малатеста" },
    summary: {
      tr: "İtalyan anarşist teorisyen, örgütçü ve elektrik teknisyeni. 50 yılı aşkın sürgün ve mücadele yaşamında İtalya'dan Arjantin ve İngiltere'ye işçi sendikaları kurdu; 'Anarşi' ve 'Köylüler Arasında' eserleriyle anarşizmi halk diline taşıdı.",
      en: "Italian anarchist theorist, organizer, and electrician. Across 50+ years of exile and struggle from Italy to Argentina and London, he built unions and authored the classics 'Anarchy' and 'Between Peasants'.",
      ru: "Итальянский теоретик анархизма, организатор и электрик. За более чем 50 лет борьбы в Италии, Аргентине и Англии создавал профсоюзы и написал классические работы «Анархия» и «Среди крестьян»."
    },
    periods: [
      { id: "mal-p1", startYear: 1853, endYear: 1885, color: "#0284c7", title: { tr: "Napoli, I. Enternasyonal & Benevento", en: "Naples, First International & Benevento", ru: "Неаполь, I Интернационал и Беневенто" } },
      { id: "mal-p2", startYear: 1885, endYear: 1919, color: "#7c3aed", title: { tr: "Arjantin & Londra Sürgünü ('Anarşi')", en: "Argentina & London Exile ('Anarchy')", ru: "Аргентина и эмиграция в Лондоне («Анархия»)" } },
      { id: "mal-p3", startYear: 1919, endYear: 1932, color: "#dc2626", title: { tr: "Kızıl İki Yıl (Biennio Rosso) & Faşizm Altında Ev Hapsi", en: "Biennio Rosso & House Arrest Under Fascism", ru: "«Красное двухлетие» и арест при фашизме" } }
    ],
    milestones: [
      { year: 1853, month: 12, day: 14, kind: "birth", lat: 41.0806, lng: 14.2533, place: { tr: "Santa Maria Capua Vetere, İtalya", en: "Santa Maria Capua Vetere, Italy", ru: "Санта-Мария-Капуа-Ветере, Италия" }, title: { tr: "Doğum (Capua yakını)", en: "Birth (near Capua)", ru: "Рождение (близ Капуи)" }, note: { tr: "Napoli yakınlarında doğdu; 1871 Paris Komünü sonrası I. Enternasyonal'e katıldı.", en: "Born near Naples; joined the First International inspired by the 1871 Paris Commune.", ru: "Родился близ Неаполя; вступил в I Интернационал после Парижской коммуны." } },
      { year: 1877, month: 4, kind: "action", lat: 41.2980, lng: 14.5020, place: { tr: "Benevento / Matese, İtalya", en: "Benevento / Matese, Italy", ru: "Беневенто / Матезе, Италия" }, title: { tr: "Benevento Köylü Ayaklanması", en: "Benevento Peasant Insurrection", ru: "Крестьянское восстание в Беневенто" }, note: { tr: "Carlo Cafiero ile köylerdeki vergi kayıtlarını yakıp komün ilan etti; ardından beraat etti.", en: "Burned tax records and proclaimed communes in mountain villages with Carlo Cafiero.", ru: "Вместе с К. Кафьеро сжёг налоговые списки и провозгласил коммуну в деревнях." } },
      { year: 1884, kind: "work", lat: 43.7696, lng: 11.2558, place: { tr: "Floransa & Napoli, İtalya", en: "Florence & Naples, Italy", ru: "Флоренция и Неаполь, Италия" }, title: { tr: "Köylüler Arasında (Fra Contadini) & Kolera Gönüllülüğü", en: "'Between Peasants' & Naples Cholera Aid", ru: "«Среди крестьян» и помощь при холере в Неаполе" }, note: { tr: "En yaygın anarşist halk diyalogunu yazdı ve Napoli kolera salgınında gönüllü sağlıkçı olarak çalıştı.", en: "Authored the widely translated dialogue and volunteered as a medic during the Naples cholera epidemic.", ru: "Написал популярнейший диалог и добровольцем помогал больным холерой в Неаполе." } },
      { year: 1885, kind: "exile", lat: -34.6037, lng: -58.3816, place: { tr: "Buenos Aires, Arjantin", en: "Buenos Aires, Argentina", ru: "Буэнос-Айрес, Аргентина" }, title: { tr: "Arjantin Sürgünü & Fırıncılar Sendikası", en: "Argentine Exile & Bakers' Union", ru: "Аргентина и Союз пекарей" }, note: { tr: "Arjantin'in ilk militan işçi sendikalarından Fırıncılar Birliği'nin tüzüğünü hazırladı.", en: "Helped organize Argentina's militant Bakers' Union and early labor federation.", ru: "Участвовал в создании профсоюза пекарей и рабочего движения Аргентины." } },
      { year: 1891, kind: "work", lat: 51.5074, lng: -0.1278, place: { tr: "Londra, Birleşik Krallık", en: "London, UK", ru: "Лондон, Великобритания" }, title: { tr: "Anarşi (L'Anarchia) Başyapıtı", en: "'Anarchy' Treatise Published", ru: "Трактат «Анархия»" }, note: { tr: "Londra'da elektrikçi olarak çalışırken anarşist kuramın en berrak el kitabını yayımladı.", en: "Published his lucid classic 'Anarchy' while earning his living as an electrician in London.", ru: "Работая электриком в Лондоне, опубликовал классический трактат «Анархия»." } },
      { year: 1920, kind: "action", lat: 45.4642, lng: 9.1900, place: { tr: "Milano & Ancona, İtalya", en: "Milan & Ancona, Italy", ru: "Милан и Анкона, Италия" }, title: { tr: "Biennio Rosso (Fabrika İşgalleri) & Umanità Nova", en: "Biennio Rosso Factory Occupations & Umanità Nova", ru: "«Красное двухлетие» и газета «Umanità Nova»" }, note: { tr: "Günlük 50.000 tirajlı Umanità Nova gazetesini çıkardı ve 1920 fabrika işgallerini destekledi.", en: "Edited the 50,000-circulation daily 'Umanità Nova' during Italy's 1920 factory occupations.", ru: "Издавал ежедневную газету «Umanità Nova» во время захвата фабрик 1920 года." } },
      { year: 1932, month: 7, day: 22, kind: "death", lat: 41.9028, lng: 12.4964, place: { tr: "Roma, İtalya", en: "Rome, Italy", ru: "Рим, Италия" }, title: { tr: "Ölüm (Roma — Mussolini Altında Ev Hapsinde)", en: "Death (Rome — Under Fascist House Arrest)", ru: "Смерть (Рим — под домашним арестом фашистов)" }, note: { tr: "Son altı yılını faşist polis gözetimi altında geçirerek Roma'da vefat etti.", en: "Died in Rome after six years under constant Fascist police surveillance.", ru: "Скончался в Риме после шести лет под надзором фашистской полиции." } }
    ]
  },

  // 8. EMMA GOLDMAN
  {
    id: "fig-goldman",
    figureGroup: "devrimci_teorisyen",
    year: 1869, month: 6, day: 27,
    endYear: 1940, endMonth: 5, endDay: 14,
    wiki: "https://en.wikipedia.org/wiki/Emma_Goldman",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%93%D0%BE%D0%BB%D1%8C%D0%B4%D0%BC%D0%B0%D0%BD,_%D0%AD%D0%BC%D0%BC%D0%B0",
    title: { tr: "Emma Goldman", en: "Emma Goldman", ru: "Эмма Гольдман" },
    summary: {
      tr: "Anarşist filozof, feminist öncü, hatip ve yazar. 'Mother Earth' dergisiyle ifade özgürlüğü, doğum kontrolü, kadın kurtuluşu ve savaş karşıtlığını savundu; ABD'den Rusya'ya ve İspanya Devrimi'ne dek uluslararası mücadelenin simgesi oldu.",
      en: "Anarchist philosopher, feminist pioneer, orator, and writer. Championed free speech, birth control, women's emancipation, and antimilitarism from New York to Russia and the Spanish Revolution.",
      ru: "Философ-анархистка, пионер феминизма, оратор и писательница. Боролась за свободу слова, права женщин и против войны в США, России и революционной Испании."
    },
    periods: [
      { id: "gold-p1", startYear: 1869, endYear: 1889, color: "#0284c7", title: { tr: "Kaunas, St. Petersburg & ABD'ye Göç", en: "Kaunas, St. Petersburg & Migration to USA", ru: "Ковно, Петербург и эмиграция в США" } },
      { id: "gold-p2", startYear: 1889, endYear: 1919, color: "#dc2626", title: { tr: "New York, Mother Earth & Savaş Karşıtı Mücadele", en: "New York, Mother Earth & Anti-War Activism", ru: "Нью-Йорк, «Мать-Земля» и антивоенная борьба" } },
      { id: "gold-p3", startYear: 1919, endYear: 1940, color: "#7c3aed", title: { tr: "Sınır Dışı, Sovyet Rusya, İspanya Devrimi & Toronto", en: "Deportation, Soviet Russia, Spanish Revolution & Toronto", ru: "Депортация, Советская Россия, Испания и Торонто" } }
    ],
    milestones: [
      { year: 1869, month: 6, day: 27, kind: "birth", lat: 54.8985, lng: 23.9036, place: { tr: "Kaunas (Kovno), Litvanya", en: "Kaunas (Kovno), Lithuania", ru: "Каунас (Ковно), Литва" }, title: { tr: "Doğum (Kaunas)", en: "Birth (Kaunas)", ru: "Рождение (Ковно)" }, note: { tr: "Rus İmparatorluğu'na bağlı Kaunas'ta doğdu; St. Petersburg'da Narodnik fikirlerle tanıştı.", en: "Born in Kaunas; encountered radical Narodnik ideas in St. Petersburg.", ru: "Родилась в Ковно; в Петербурге познакомилась с идеями народников." } },
      { year: 1885, kind: "action", lat: 43.1566, lng: -77.6088, place: { tr: "Rochester, New York, ABD", en: "Rochester, New York, USA", ru: "Рочестер, Нью-Йорк, США" }, title: { tr: "ABD'ye Göç & Haymarket Dönüm Noktası (1887)", en: "Emigration to USA & Haymarket Turning Point (1887)", ru: "Эмиграция в США и влияние Хеймаркета (1887)" }, note: { tr: "Tekstil fabrikasında çalışırken 1887 Haymarket anarşistlerinin idamı üzerine anarşist mücadeleye atıldı.", en: "Worked in a garment factory; radicalized by the 1887 execution of the Haymarket anarchists.", ru: "Работала на швейной фабрике; казнь хеймаркетских анархистов определила её путь." } },
      { year: 1906, kind: "work", lat: 40.7128, lng: -74.0060, place: { tr: "New York, ABD", en: "New York City, USA", ru: "Нью-Йорк, США" }, title: { tr: "Mother Earth Dergisi & Anarşizm ve Diğer Denemeler (1910)", en: "'Mother Earth' Journal & 'Anarchism and Other Essays' (1910)", ru: "Журнал «Мать-Земля» и «Анархизм и другие эссе» (1910)" }, note: { tr: "Kadın özgürlüğü, evlilik eleştirisi, ifade özgürlüğü ve modern tiyatro üzerine çığır açan metinler yayımladı.", en: "Published pioneering essays on women's emancipation, free speech, and modern drama.", ru: "Публиковала новаторские эссе о женской эмансипации и свободе слова." } },
      { year: 1917, kind: "exile", lat: 38.5767, lng: -92.1735, place: { tr: "Jefferson City, Missouri, ABD", en: "Jefferson City, Missouri, USA", ru: "Джефферсон-Сити, Миссури, США" }, title: { tr: "Zorunlu Askerlik Karşıtı Mücadele & Sınır Dışı (1919)", en: "Anti-Conscription Prison & Deportation (1919)", ru: "Тюрьма за антивоенную агитацию и депортация (1919)" }, note: { tr: "I. Dünya Savaşı zorunlu askerliğine karşı çıktığı için hapsedildi ve 1919'da Buford gemisiyle sınır dışı edildi.", en: "Imprisoned for opposing WWI conscription and deported to Russia aboard the SS Buford in 1919.", ru: "Осуждена за протест против призыва на Первую мировую и выслана в Россию в 1919 г." } },
      { year: 1921, kind: "work", lat: 59.9343, lng: 30.3351, place: { tr: "Petrograd & Moskova, Rusya", en: "Petrograd & Moscow, Russia", ru: "Петроград и Москва, Россия" }, title: { tr: "Sovyet Rusya Gözlemleri & Rusya'da Hayal Kırıklığım (1923)", en: "Soviet Russia & 'My Disillusionment in Russia' (1923)", ru: "Советская Россия и «Моё разочарование в России» (1923)" }, note: { tr: "Kronstadt Ayaklanması'nın bastırılması üzerine Bolşevik otoriterliğine karşı dünyayı uyardı.", en: "Witnessed the crushing of Kronstadt and wrote her landmark critique of Bolshevik authoritarianism.", ru: "После подавления Кронштадта написала знаменитую критику авторитаризма большевиков." } },
      { year: 1936, month: 9, kind: "action", lat: 41.3851, lng: 2.1734, place: { tr: "Barselona, İspanya", en: "Barcelona, Spain", ru: "Барселона, Испания" }, title: { tr: "İspanya Devrimi & CNT-FAI Dayanışması", en: "Spanish Revolution & CNT-FAI Solidarity", ru: "Испанская революция и солидарность с CNT-FAI" }, note: { tr: "67 yaşında Barselona'ya gidip kolektifleri inceledi ve İngilizce uluslararası sözcülük yaptı.", en: "Traveled to Barcelona at 67 to witness workers' collectives and serve as CNT-FAI's English voice.", ru: "В 67 лет прибыла в Барселону, изучала рабочие коллективы и представляла CNT-FAI." } },
      { year: 1940, month: 5, day: 14, kind: "death", lat: 43.6532, lng: -79.3832, place: { tr: "Toronto, Kanada (Chicago'da defnedildi)", en: "Toronto, Canada (buried in Chicago)", ru: "Торонто, Канада (похоронена в Чикаго)" }, title: { tr: "Ölüm (Toronto) & Haymarket Şehitleri Yanına Defin", en: "Death (Toronto) & Burial Beside Haymarket Martyrs", ru: "Смерть (Торонто) и погребение рядом с хеймаркетскими мучениками" }, note: { tr: "Toronto'da yaşamını yitirdi; cenazesi Chicago'da Haymarket anıtının yanına defnedildi.", en: "Died in Toronto; buried near the Haymarket Martyrs' Monument in Forest Park, Chicago.", ru: "Скончалась в Торонто; похоронена у памятника жертвам Хеймаркета в Чикаго." } }
    ]
  },

  // 9. NESTOR MAHNO
  {
    id: "fig-makhno",
    figureGroup: "devrimci_onder",
    year: 1888, month: 11, day: 7,
    endYear: 1934, endMonth: 7, endDay: 25,
    wiki: "https://en.wikipedia.org/wiki/Nestor_Makhno",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9C%D0%B0%D1%85%D0%BD%D0%BE,_%D0%9D%D0%B5%D1%81%D1%82%D0%BE%D1%80_%D0%98%D0%B2%D0%B0%D0%BD%D0%BE%D0%B2%D0%B8%D1%87",
    title: { tr: "Nestor Mahno", en: "Nestor Makhno", ru: "Нестор Махно" },
    summary: {
      tr: "Ukraynalı anarşist devrimci ve Devrimci İsyancı Ordu (Kara Ordu) komutanı. 1918–1921 arasında Güney Ukrayna'da 7 milyon insanın yaşadığı devletsiz Özgür Bölge'yi (Mahnovşçina) ve özgür köylü komünlerini savundu.",
      en: "Ukrainian anarchist revolutionary and commander of the Revolutionary Insurgent Army (Black Army). Defended the stateless Free Territory (Makhnovshchina) of 7 million people in southern Ukraine (1918–1921).",
      ru: "Украинский анархист и командующий Революционной повстанческой армией. В 1918–1921 гг. защищал Вольную территорию (Махновщину) с вольными крестьянскими советами на юге Украины."
    },
    periods: [
      { id: "makh-p1", startYear: 1888, endYear: 1917, color: "#0284c7", title: { tr: "Gulyaypole & Butırka Hapishanesi", en: "Huliaipole & Butyrka Prison", ru: "Гуляйполе и Бутырская тюрьма" } },
      { id: "makh-p2", startYear: 1917, endYear: 1921, color: "#dc2626", title: { tr: "Mahnovşçina & Özgür Bölge Savunusu", en: "Makhnovshchina & Defense of Free Territory", ru: "Махновщина и оборона Вольной территории" } },
      { id: "makh-p3", startYear: 1921, endYear: 1934, color: "#7c3aed", title: { tr: "Avrupa & Paris Sürgünü", en: "European & Paris Exile", ru: "Эмиграция и Париж" } }
    ],
    milestones: [
      { year: 1888, month: 11, day: 7, kind: "birth", lat: 47.6650, lng: 36.2650, place: { tr: "Gulyaypole, Zaporijya, Ukrayna", en: "Huliaipole, Zaporizhzhia, Ukraine", ru: "Гуляйполе, Запорожье, Украина" }, title: { tr: "Doğum (Gulyaypole)", en: "Birth (Huliaipole)", ru: "Рождение (Гуляйполе)" }, note: { tr: "Yoksul köylü bir ailede doğdu; 1906'da yerel anarşist-komünist gruba katıldı.", en: "Born to a poor peasant family; joined the local anarcho-communist group in 1906.", ru: "Родился в бедной крестьянской семье; в 1906 г. вступил в группу анархо-коммунистов." } },
      { year: 1910, kind: "exile", lat: 55.7850, lng: 37.5960, place: { tr: "Moskova (Butırka Hapishanesi), Rusya", en: "Moscow (Butyrka Prison), Russia", ru: "Москва (Бутырская тюрьма), Россия" }, title: { tr: "Butırka Hapishanesi & Anarşist Eğitim (1910–1917)", en: "Butyrka Prison & Political Education (1910–1917)", ru: "Бутырская тюрьма и самообразование (1910–1917)" }, note: { tr: "İdam cezası müebbete çevrildi; hapiste Pyotr Arşinov ile tarih, felsefe ve anarşizm okudu.", en: "Death sentence commuted to life; studied history and anarchism with Peter Arshinov in prison.", ru: "Смертный приговор заменён каторгой; в тюрьме изучал историю и анархизм с П. Аршиновым." } },
      { year: 1918, kind: "action", lat: 47.6650, lng: 36.2650, place: { tr: "Gulyaypole, Ukrayna", en: "Huliaipole, Ukraine", ru: "Гуляйполе, Украина" }, title: { tr: "Özgür Bölge (Mahnovşçina) & Taçanka Gerilla Savaşı", en: "Free Territory (Makhnovshchina) & Tachanka Tactics", ru: "Вольная территория и тактика тачанок" }, note: { tr: "Avusturya-Alman işgaline karşı köylü gerilla ordusunu ve özgür sovyetleri örgütledi; Moskova'da Kropotkin ile görüştü.", en: "Organized peasant guerrilla defense and free soviets; met Peter Kropotkin in Moscow.", ru: "Организовал крестьянскую повстанческую армию и вольные советы; встречался с Кропоткиным." } },
      { year: 1919, month: 9, kind: "action", lat: 48.5300, lng: 30.4500, place: { tr: "Peregonovka & Yekaterinoslav (Dnipro), Ukrayna", en: "Peregonovka & Yekaterinoslav (Dnipro), Ukraine", ru: "Перегоновка и Екатеринослав (Днепр), Украина" }, title: { tr: "Peregonovka Zaferi & Denikin'in Bozgunu", en: "Battle of Peregonovka & Defeat of Denikin", ru: "Бой под Перегоновкой и разгром Деникина" }, note: { tr: "Beyaz Ordu komutanı Denikin'in Moskova yürüyüşünü geriden çökertti; özgür basın ve komünleri kurdu.", en: "Shattered White General Denikin's supply lines, saving Moscow and securing free communes.", ru: "Разбил тылы Белой армии Деникина и утвердил свободные коммуны." } },
      { year: 1920, month: 11, kind: "action", lat: 46.1500, lng: 33.6900, place: { tr: "Perekop & Kırım", en: "Perekop & Crimea", ru: "Перекоп и Крым" }, title: { tr: "Kırım'da Wrangel'in Yenilgisi & Kızıl Ordu Çatışması", en: "Defeat of Wrangel in Crimea & Red Army Assault", ru: "Штурм Перекопа и столкновение с Красной армией" }, note: { tr: "Kırım'daki son Beyaz Ordu'yu yenmesinin hemen ardından Bolşevik saldırısına uğradı.", en: "After helping defeat Wrangel in Crimea, his movement was attacked by the Red Army.", ru: "Сразу после разгрома Врангеля в Крыму махновцы были атакованы Красной армией." } },
      { year: 1925, kind: "exile", lat: 48.8566, lng: 2.3522, place: { tr: "Paris, Fransa", en: "Paris, France", ru: "Париж, Франция" }, title: { tr: "Paris Sürgünü, Platform & Anılar (1926–1934)", en: "Paris Exile, 'Organizational Platform' & Memoirs", ru: "Париж, «Платформа» и мемуары" }, note: { tr: "Renault fabrikasında işçi olarak çalıştı; Arşinov ile 'Örgütsel Platform'u ve 3 ciltlik anılarını yazdı.", en: "Worked at Renault, co-authored the Organizational Platform, and wrote his 3-volume memoirs.", ru: "Работал на заводе «Рено», участвовал в создании «Платформы» и написал мемуары." } },
      { year: 1934, month: 7, day: 25, kind: "death", lat: 48.8614, lng: 2.3933, place: { tr: "Paris (Père Lachaise), Fransa", en: "Paris (Père Lachaise), France", ru: "Париж (Пер-Лашез), Франция" }, title: { tr: "Ölüm (Paris)", en: "Death (Paris)", ru: "Смерть (Париж)" }, note: { tr: "Savaş yaraları ve verem nedeniyle Paris'te yaşamını yitirdi; Père Lachaise'e defnedildi.", en: "Died of tuberculosis and war wounds in Paris; interred at Père Lachaise Cemetery.", ru: "Умер от туберкулёза и старых ран в Париже, похоронен на Пер-Лашез." } }
    ]
  },

  // 10. EMILIANO ZAPATA
  {
    id: "fig-zapata",
    figureGroup: "devrimci_onder",
    year: 1879, month: 8, day: 8,
    endYear: 1919, endMonth: 4, endDay: 10,
    wiki: "https://en.wikipedia.org/wiki/Emiliano_Zapata",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BF%D0%B0%D1%82%D0%B0,_%D0%AD%D0%BC%D0%B8%D0%BB%D0%B8%D0%B0%D0%BD%D0%BE",
    title: { tr: "Emiliano Zapata", en: "Emiliano Zapata", ru: "Эмилиано Сапата" },
    summary: {
      tr: "Meksika Devrimi'nin köylü önderi ve Güney Kurtuluş Ordusu komutanı. 'Toprak ve Özgürlük' (Tierra y Libertad) sloganıyla Ayala Planı'nı ilan ederek yerli ve köylü toplulukların ortak toprak (ejido) hakları için savaştı.",
      en: "Peasant leader of the Mexican Revolution and commander of the Liberation Army of the South. Proclaimed the Plan of Ayala ('Land and Liberty'), defending communal indigenous and peasant lands (ejidos).",
      ru: "Крестьянский вождь Мексиканской революции и командующий Освободительной армией Юга. Провозгласил «План Айялы» («Земля и свобода») в защиту общинных земель."
    },
    periods: [
      { id: "zap-p1", startYear: 1879, endYear: 1910, color: "#0284c7", title: { tr: "Anenecuilco & Köy Toprak Mücadelesi", en: "Anenecuilco & Village Land Defense", ru: "Аненекуилько и защита общинных земель" } },
      { id: "zap-p2", startYear: 1910, endYear: 1919, color: "#dc2626", title: { tr: "Meksika Devrimi, Ayala Planı & Morelos Komünü", en: "Mexican Revolution, Plan of Ayala & Morelos Commune", ru: "Мексиканская революция, План Айялы и коммуна Морелоса" } }
    ],
    milestones: [
      { year: 1879, month: 8, day: 8, kind: "birth", lat: 18.7775, lng: -98.9839, place: { tr: "Anenecuilco, Morelos, Meksika", en: "Anenecuilco, Morelos, Mexico", ru: "Аненекуилько, Морелос, Мексика" }, title: { tr: "Doğum (Anenecuilco)", en: "Birth (Anenecuilco)", ru: "Рождение (Аненекуилько)" }, note: { tr: "Morelos eyaletinde Nahuatl kökenli köylü bir ailede doğdu; 1909'da köy meclisi başkanı seçildi.", en: "Born to a peasant family in Morelos; elected village council president in 1909.", ru: "Родился в крестьянской семье в Морелосе; в 1909 г. избран главой общинного совета." } },
      { year: 1911, month: 11, day: 25, kind: "work", lat: 18.7667, lng: -98.9833, place: { tr: "Villa de Ayala, Morelos, Meksika", en: "Villa de Ayala, Morelos, Mexico", ru: "Вилья-де-Айяла, Морелос, Мексика" }, title: { tr: "Ayala Planı ('Toprak ve Özgürlük')", en: "Plan of Ayala ('Land and Liberty')", ru: "«План Айялы» («Земля и свобода»)" }, note: { tr: "Büyük çiftlik sahiplerince gasp edilen köy topraklarının derhal köylülere iadesini ilan eden devrimci program.", en: "Revolutionary agrarian charter demanding immediate return of stolen communal lands.", ru: "Аграрная программа возвращения захваченных общинных земель крестьянам." } },
      { year: 1914, month: 12, day: 6, kind: "action", lat: 19.4326, lng: -99.1332, place: { tr: "Meksiko, Meksika", en: "Mexico City, Mexico", ru: "Мехико, Мексика" }, title: { tr: "Pancho Villa ile Meksiko'ya Giriş", en: "Enters Mexico City with Pancho Villa", ru: "Вступление в Мехико вместе с Панчо Вильей" }, note: { tr: "Başkanlık koltuğuna oturmayı reddedip 'O koltuk insanı yozlaştırır' diyerek Morelos'a döndü.", en: "Refused to sit in the presidential chair and returned to build agrarian democracy in Morelos.", ru: "Отказался занять президентское кресло и вернулся строить крестьянскую демократию в Морелосе." } },
      { year: 1915, kind: "action", lat: 18.6869, lng: -99.1200, place: { tr: "Tlaltizapán & Cuernavaca, Morelos", en: "Tlaltizapán & Cuernavaca, Morelos", ru: "Тлальтисапан и Куэрнавака, Морелос" }, title: { tr: "Morelos Komünü & Toprak Reformu", en: "Morelos Commune & Agrarian Reform", ru: "Коммуна Морелоса и аграрная реформа" }, note: { tr: "Özerk belediyeler, ücretsiz okullar ve kolektif ejido tarımı kurarak Meksika Anayasası'nın 27. maddesine ilham verdi.", en: "Established autonomous villages, schools, and communal ejidos, inspiring Mexico's 1917 Constitution.", ru: "Создал самоуправляемые общины, школы и эхидо, повлияв на Конституцию 1917 г." } },
      { year: 1919, month: 4, day: 10, kind: "death", lat: 18.6225, lng: -98.9964, place: { tr: "Chinameca, Morelos, Meksika", en: "Chinameca, Morelos, Mexico", ru: "Чинамека, Морелос, Мексика" }, title: { tr: "Chinameca Pususu & Suikast", en: "Chinameca Ambush & Assassination", ru: "Засада и гибель в Чинамеке" }, note: { tr: "Sahte barış görüşmesi tuzağıyla Chinameca çiftliğinde pusuya düşürülerek öldürüldü.", en: "Lured into a fake parley and assassinated at Hacienda de Chinameca.", ru: "Погиб в засаде в асьенде Чинамека, куда был заманен на ложные переговоры." } }
    ]
  }
];

window.HISTORICAL_FIGURES.push(
  // 11. BUENAVENTURA DURRUTI
  {
    id: "fig-durruti",
    figureGroup: "devrimci_onder",
    year: 1896, month: 7, day: 14,
    endYear: 1936, endMonth: 11, endDay: 20,
    wiki: "https://en.wikipedia.org/wiki/Buenaventura_Durruti",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%94%D1%83%D1%80%D1%80%D1%83%D1%82%D0%B8,_%D0%91%D1%83%D1%8D%D0%BD%D0%B0%D0%B2%D0%B5%D0%BD%D1%82%D1%83%D1%80%D0%B0",
    title: { tr: "Buenaventura Durruti", en: "Buenaventura Durruti", ru: "Буэнавентура Дуррути" },
    summary: {
      tr: "İspanyol demiryolu işçisi, CNT-FAI anarko-sendikalist önderi ve İspanya İç Savaşı'ndaki ünlü Durruti Kolu'nun komutanı. Barselona barikatlarında faşist darbeyi yenip Aragon tarım kolektiflerini ve Madrid savunmasını örgütledi.",
      en: "Spanish railway worker, CNT-FAI anarcho-syndicalist leader, and commander of the Durruti Column. Defeated the fascist coup in Barcelona, supported Aragon collectives, and fell defending Madrid.",
      ru: "Испанский железнодорожник, лидер анархо-синдикалистов CNT-FAI и командир «Колонны Дуррути». Остановил фашистский мятеж в Барселоне, поддержал арагонские коллективы и пал при обороне Мадрида."
    },
    periods: [
      { id: "dur-p1", startYear: 1896, endYear: 1931, color: "#0284c7", title: { tr: "León, CNT Sendikası & Sürgün Yılları", en: "León, CNT Union & Exile Years", ru: "Леон, профсоюз CNT и годы изгнания" } },
      { id: "dur-p2", startYear: 1931, endYear: 1936, color: "#dc2626", title: { tr: "İkinci Cumhuriyet, İspanya Devrimi & Durruti Kolu", en: "Second Republic, Spanish Revolution & Durruti Column", ru: "Вторая республика, революция и Колонна Дуррути" } }
    ],
    milestones: [
      { year: 1896, month: 7, day: 14, kind: "birth", lat: 42.5987, lng: -5.5671, place: { tr: "León, İspanya", en: "León, Spain", ru: "Леон, Испания" }, title: { tr: "Doğum (León)", en: "Birth (León)", ru: "Рождение (Леон)" }, note: { tr: "Demiryolu işçisi bir ailede doğdu; 14 yaşında makinist çırağı oldu ve 1917 Genel Grevi'ne katıldı.", en: "Born into a railway worker family; joined the 1917 General Strike and CNT.", ru: "Родился в семье железнодорожника; участвовал во всеобщей стачке 1917 года." } },
      { year: 1922, kind: "action", lat: 41.3851, lng: 2.1734, place: { tr: "Barselona, İspanya", en: "Barcelona, Spain", ru: "Барселона, Испания" }, title: { tr: "Los Solidarios Grubu (Ascaso ve García Oliver ile)", en: "Co-founds 'Los Solidarios' Defense Group", ru: "Создание группы «Лос Солидариос»" }, note: { tr: "İşçi sendikacılarına yönelik patron suikastlarına karşı özsavunma grubu kurdu; 1924–1931 arası Latin Amerika ve Paris'te sürgün yaşadı.", en: "Formed workers' defense group against employer death squads; exiled across Latin America and Paris (1924–1931).", ru: "Создал группу самообороны рабочих; в 1924–1931 гг. находился в изгнании в Америке и Париже." } },
      { year: 1925, kind: "exile", lat: -34.6037, lng: -58.3816, place: { tr: "Buenos Aires & Paris (Sürgün)", en: "Buenos Aires & Paris (Exile)", ru: "Буэнос-Айрес и Париж (изгнание)" }, title: { tr: "Latin Amerika & Fransa Sürgünü", en: "Latin America & France Exile", ru: "Изгнание в Латинской Америке и Франции" }, note: { tr: "Sürgün yıllarında uluslararası anarşist ağlarla dayanıştı; 1931'de İkinci Cumhuriyet'le İspanya'ya döndü.", en: "Connected with international anarchists in exile before returning to Spain in 1931.", ru: "Поддерживал связи с интернациональными анархистами; вернулся в Испанию в 1931 г." } },
      { year: 1936, month: 7, day: 19, kind: "action", lat: 41.3851, lng: 2.1734, place: { tr: "Barselona, İspanya", en: "Barcelona, Spain", ru: "Барселона, Испания" }, title: { tr: "Barselona Barikatları & Faşist Darbenin Yenilgisi", en: "Barcelona Barricades Defeat Fascist Coup", ru: "Победа на баррикадах Барселоны" }, note: { tr: "CNT-FAI işçileriyle birlikte Franco'nun darbesini Barselona'da 36 saatte çökertti.", en: "Helped CNT-FAI workers crush the military-fascist coup in Barcelona within 36 hours.", ru: "Вместе с рабочими CNT-FAI подавил фашистский мятеж в Барселоне за 36 часов." } },
      { year: 1936, month: 8, kind: "action", lat: 41.4970, lng: -0.1530, place: { tr: "Bujaraloz / Aragon Cephesi, İspanya", en: "Bujaraloz / Aragon Front, Spain", ru: "Бухаралос / Арагонский фронт, Испания" }, title: { tr: "Durruti Kolu & Aragon Tarım Kolektifleri", en: "Durruti Column & Aragon Collectives", ru: "Колонна Дуррути и арагонские коллективы" }, note: { tr: "Rütbesiz halk milisi Durruti Kolu'yla Aragon'u özgürleştirdi: 'Yüreğimizde yepyeni bir dünya taşıyoruz.'", en: "Led the egalitarian militia column freeing Aragon villages: 'We carry a new world in our hearts.'", ru: "Возглавил народную милицию в Арагоне: «Мы носим новый мир в наших сердцах»." } },
      { year: 1936, month: 11, day: 20, kind: "death", lat: 40.4430, lng: -3.7270, place: { tr: "Madrid (Üniversite Kenti), İspanya", en: "Madrid (University City), Spain", ru: "Мадрид (Университетский городок), Испания" }, title: { tr: "Madrid Savunması & Ölüm", en: "Defense of Madrid & Death", ru: "Оборона Мадрида и гибель" }, note: { tr: "Madrid cephesini savunurken vurularak hayatını kaybetti; Barselona'daki cenazesine yarım milyondan fazla insan katıldı.", en: "Killed defending Madrid; over 500,000 mourners marched at his funeral in Barcelona.", ru: "Погиб при обороне Мадрида; на его похороны в Барселоне вышло более полумиллиона человек." } }
    ]
  },

  // 12. SPARTAKÜS
  {
    id: "fig-spartacus",
    figureGroup: "devrimci_onder",
    year: -103, endYear: -71,
    wiki: "https://en.wikipedia.org/wiki/Spartacus",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B0%D1%80%D1%82%D0%B0%D0%BA",
    title: { tr: "Spartaküs", en: "Spartacus", ru: "Спартак" },
    summary: {
      tr: "Trakyalı gladyatör ve antik dünyanın en büyük köle ayaklanması olan Üçüncü Köle Savaşı'nın (MÖ 73–71) önderi. Capua'dan 70 gladyatörle başlayan kaçışı 70.000–120.000 kişilik özgürlük ordusuna dönüştürdü.",
      en: "Thracian gladiator and leader of the Third Servile War (73–71 BCE), the largest slave uprising against the Roman Republic. Turned a breakout of ~70 gladiators at Capua into an army of 70,000–120,000.",
      ru: "Фракийский гладиатор и предводитель крупнейшего восстания рабов против Римской республики (73–71 гг. до н.э.), превративший побег 70 гладиаторов в армию до 120 тысяч человек."
    },
    periods: [
      { id: "spa-p1", startYear: -103, endYear: -73, color: "#0284c7", title: { tr: "Trakya, Roma Ordusu & Capua Gladyatör Okulu", en: "Thrace, Roman Auxiliary & Capua Ludus", ru: "Фракия и гладиаторская школа в Капуе" } },
      { id: "spa-p2", startYear: -73, endYear: -71, color: "#dc2626", title: { tr: "Üçüncü Köle Savaşı (İtalya Boyunca Özgürlük Yürüyüşü)", en: "Third Servile War (March Across Italy)", ru: "Третья рабская война (поход по Италии)" } }
    ],
    milestones: [
      { year: -103, kind: "birth", lat: 41.7000, lng: 23.6000, place: { tr: "Trakya (Struma Vadisi, Bulgaristan/Yunanistan)", en: "Thrace (Struma Valley)", ru: "Фракия (долина Струмы)" }, title: { tr: "Doğum (Trakya — yak.)", en: "Birth (Thrace — approx.)", ru: "Рождение (Фракия — ок.)" }, note: { tr: "Plutarkhos ve Appianos'a göre Trakya'nın Maedi kabilesinden; Roma ordusunda görev sonrası köleleştirildi.", en: "According to Plutarch, a Thracian of the Maedi tribe enslaved after deserting Roman auxiliaries.", ru: "По Плутарху — фракиец из племени медов, проданный в гладиаторы." } },
      { year: -73, kind: "action", lat: 41.0806, lng: 14.2533, place: { tr: "Capua (Santa Maria Capua Vetere), İtalya", en: "Capua, Italy", ru: "Капуя, Италия" }, title: { tr: "Capua Gladyatör Okulundan Firar", en: "Breakout from Lentulus Batiatus's Ludus (Capua)", ru: "Побег из школы Лентула Батиата в Капуе" }, note: { tr: "Crixus ve Oenomaus ile birlikte yaklaşık 70 gladyatör mutfak bıçaklarıyla kaçıp isyanı başlattı.", en: "Broke out with ~70 gladiators using kitchen knives alongside Crixus and Oenomaus.", ru: "Бежал с ~70 гладиаторами, вооружившись кухонными ножами, начав восстание." } },
      { year: -73, month: 8, kind: "action", lat: 40.8214, lng: 14.4260, place: { tr: "Vezüv Yanardağı, İtalya", en: "Mount Vesuvius, Italy", ru: "Вулкан Везувий, Италия" }, title: { tr: "Vezüv Zaferi (Yabani Asma İpleriyle Baskın)", en: "Battle of Mount Vesuvius", ru: "Победа у Везувия" }, note: { tr: "Yabani asma dallarından ördükleri halatlarla sarp kayalıktan inip Roma komutanı Glaber'in ordusunu dağıttı.", en: "Descended sheer cliffs on woven wild-vine ropes to rout Gaius Claudius Glaber's Roman force.", ru: "Спустившись по верёвкам из дикого винограда, разгромил отряд претора Глабра." } },
      { year: -72, kind: "action", lat: 44.6471, lng: 10.9252, place: { tr: "Mutina (Modena), Kuzey İtalya", en: "Mutina (Modena), Northern Italy", ru: "Мутина (Модена), Северная Италия" }, title: { tr: "Alpler'e Yürüyüş & Konsül Ordularının Yenilgisi", en: "March Toward the Alps & Defeat of Consular Armies", ru: "Поход к Альпам и разгром консульских армий" }, note: { tr: "İki Roma konsülünün ve Cisalpine Galya valisi Cassius'un ordularını Mutina'da bozguna uğrattı.", en: "Defeated both Roman consuls and routed Governor Cassius at Mutina before turning south.", ru: "Разгромил армии обоих консулов и наместника Кассия при Мутине." } },
      { year: -71, month: 2, kind: "action", lat: 38.1113, lng: 15.6473, place: { tr: "Rhegium (Reggio Calabria), Güney İtalya", en: "Rhegium (Reggio Calabria), Southern Italy", ru: "Регий (Реджо-ди-Калабрия), Южная Италия" }, title: { tr: "Messina Boğazı & Crassus'un Kuşatma Duvarını Yarma", en: "Strait of Messina & Breaking Crassus's Wall", ru: "Мессинский пролив и прорыв стены Красса" }, note: { tr: "Kilikya korsanlarının ihaneti üzerine kış fırtınasında Crassus'un inşa ettiği tahkimat hattını yardı.", en: "Betrayed by Cilician pirates, broke through Crassus's fortification wall during a winter storm.", ru: "Преданный киликийскими пиратами, в зимнюю бурю прорвал укрепления Красса." } },
      { year: -71, month: 4, kind: "death", lat: 40.5200, lng: 15.1000, place: { tr: "Silarus Irmağı (Sele), Lucania, İtalya", en: "River Silarus, Lucania, Italy", ru: "Река Силар, Лукания, Италия" }, title: { tr: "Silarus Muharebesi & Ölümü", en: "Battle of the Silarius River & Death", ru: "Битва у реки Силар и гибель" }, note: { tr: "Crassus'un lejyonlarıyla son muharebede dövüşerek öldü; esir alınan 6.000 köle Appia Yolu boyunca çarmıha gerildi.", en: "Fell fighting Crassus's legions; 6,000 captured rebels were crucified along the Appian Way.", ru: "Пал в решающем бою против Красса; 6000 пленных повстанцев были распяты вдоль Аппиевой дороги." } }
    ]
  },

  // 13. ŞEYH BEDRETTİN
  {
    id: "fig-seyh-bedrettin",
    figureGroup: "devrimci_onder",
    year: 1359, endYear: 1420,
    wiki: "https://en.wikipedia.org/wiki/Sheikh_Bedreddin",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%91%D0%B5%D0%B4%D1%80%D0%B5%D0%B4%D0%B4%D0%B8%D0%BD_%D0%A1%D0%B8%D0%BC%D0%B0%D0%B2%D0%B8",
    title: { tr: "Şeyh Bedrettin", en: "Sheikh Bedreddin", ru: "Шейх Бедреддин" },
    summary: {
      tr: "Osmanlı dönemi hukuk bilgini, mutasavvıf ve 'Varidat' yazarı. Müslüman, Hristiyan ve Yahudi yoksul halkların ortak mülkiyet ve eşitlik temelinde birleştiği 1416 Anadolu-Rumeli isyanının esin kaynağı ve önderi.",
      en: "Ottoman-era jurist, Sufi thinker, and author of 'Varidat'. Inspired and led the 1416 egalitarian uprising across Anatolia and Rumelia uniting Muslim, Christian, and Jewish peasants around shared property.",
      ru: "Османский правовед, суфийский мыслитель и автор «Варидат». Вдохновитель и лидер эгалитарного восстания 1416 г. в Анатолии и Румелии, объединившего мусульман, христиан и иудеев."
    },
    periods: [
      { id: "bed-p1", startYear: 1359, endYear: 1403, color: "#0284c7", title: { tr: "Simavna, Konya & Kahire İlim Yılları", en: "Simavna, Konya & Cairo Scholarly Years", ru: "Симавна, Конья и годы учёбы в Каире" } },
      { id: "bed-p2", startYear: 1403, endYear: 1413, color: "#7c3aed", title: { tr: "Anadolu-Ege Gezisi & Edirne Kazaskerliği", en: "Aegean Travels & Chief Judge (Kazasker) in Edirne", ru: "Странствия по Эгеиде и кадиаскер в Эдирне" } },
      { id: "bed-p3", startYear: 1413, endYear: 1420, color: "#dc2626", title: { tr: "İznik Sürgünü, 1416 Halk İsyanı & Serez", en: "Iznik Exile, 1416 People's Uprising & Serres", ru: "Ссылка в Изник, восстание 1416 г. и Сере" } }
    ],
    milestones: [
      { year: 1359, kind: "birth", lat: 41.5800, lng: 26.2300, place: { tr: "Simavna (Kyprinos), Edirne yakını", en: "Simavna (Kyprinos), near Edirne", ru: "Симавна (Кипринос), близ Эдирне" }, title: { tr: "Doğum (Simavna)", en: "Birth (Simavna)", ru: "Рождение (Симавна)" }, note: { tr: "Edirne yakınlarındaki Simavna kalesinde kadı bir baba ve Rum kökenli bir anneden doğdu.", en: "Born near Edirne to an Ottoman judge father and a Greek mother.", ru: "Родился близ Эдирне в семье кади и матери-гречанки." } },
      { year: 1383, kind: "work", lat: 30.0444, lng: 31.2357, place: { tr: "Konya & Kahire, Mısır", en: "Konya & Cairo, Egypt", ru: "Конья и Каир, Египет" }, title: { tr: "Kahire'de İlim, Tasavvuf & Camiü'l-Fusuleyn", en: "Cairo Jurisprudence, Sufism & Major Works", ru: "Учёба в Каире, суфизм и трактаты по праву" }, note: { tr: "Memlük sultanı Berkuk'un oğluna hocalık yaptı; İslam hukukunda başyapıt sayılan eserlerini ve Varidat düşüncesini olgunlaştırdı.", en: "Tutored Sultan Barquq's son in Cairo; mastered Islamic jurisprudence and mystical egalitarian thought.", ru: "Преподавал в Каире, создал знаменитые труды по фикху и сформулировал идеи «Варидат»." } },
      { year: 1403, kind: "action", lat: 38.4237, lng: 27.1428, place: { tr: "Tebriz → İzmir & Sakız Adası", en: "Tabriz → Izmir & Chios", ru: "Тебриз → Измир и остров Хиос" }, title: { tr: "Ege Gezisi & Dinler Arası Kardeşlik Diyaloğu", en: "Aegean Journey & Interfaith Solidarity", ru: "Странствия по Эгеиде и межрелигиозный диалог" }, note: { tr: "Timur'la Tebriz'de görüştükten sonra Ege'ye geçip Sakız'daki keşişler ve Börklüce Mustafa ile buluştu.", en: "After meeting Timur in Tabriz, traveled to Izmir and Chios dialoguing with Christian monks and Börklüce Mustafa.", ru: "После встречи с Тимуром посетил Измир и Хиос, ведя диалог с монахами и Бёрклюдже Мустафой." } },
      { year: 1411, kind: "action", lat: 41.6771, lng: 26.5557, place: { tr: "Edirne, Osmanlı (Fetret Devri)", en: "Edirne, Ottoman Interregnum", ru: "Эдирне (Османское междуцарствие)" }, title: { tr: "Rumeli Kazaskerliği (Musa Çelebi Dönemi)", en: "Kazasker (Chief Judge) under Musa Çelebi", ru: "Кадиаскер Румелии при Мусе Челеби" }, note: { tr: "Fetret Devri'nde Musa Çelebi'nin kazaskeri olarak adil vergi ve toplumsal düzen politikaları yürüttü.", en: "Served as Chief Military Judge under Musa Çelebi during the Ottoman Interregnum.", ru: "Занимал пост верховного судьи при Мусе Челеби." } },
      { year: 1416, kind: "action", lat: 43.7000, lng: 26.9000, place: { tr: "İznik → Karaburun (İzmir) & Deliorman (Bulgaristan)", en: "Iznik → Karaburun & Deliorman (Bulgaria)", ru: "Изник → Карабурун и Делиорман (Болгария)" }, title: { tr: "1416 Eşitlikçi Halk İsyanı ('Yarin Yanağından Gayrı')", en: "1416 Egalitarian Uprising Across Aegean & Deliorman", ru: "Эгалитарное восстание 1416 г. в Анатолии и Делиормане" }, note: { tr: "İznik sürgününden Deliorman'a geçti; müridi Börklüce Mustafa Karaburun'da, Torlak Kemal Manisa'da ortak mülkiyet bayrağı açtı.", en: "Escaped Iznik exile to Deliorman while disciples Börklüce Mustafa and Torlak Kemal led communal revolts in western Anatolia.", ru: "Бежал из Изника в Делиорман, а его ученики Бёрклюдже Мустафа и Торлак Кемаль подняли восстания в Анатолии." } },
      { year: 1420, month: 12, kind: "death", lat: 41.0850, lng: 23.5476, place: { tr: "Serez (Serres), Yunanistan", en: "Serres, Greece", ru: "Сере (Серре), Греция" }, title: { tr: "Serez'de Yargılama & İdamı", en: "Trial & Execution in Serres", ru: "Суд и казнь в Сере" }, note: { tr: "Çelebi Mehmed'in ordusunca yakalanıp Serez çarşısında asıldı; 'Varidat'ı ve Nâzım Hikmet'in destanıyla yaşadı.", en: "Captured by Mehmed I and executed in the bazaar of Serres; immortalized in 'Varidat' and Nâzım Hikmet's epic.", ru: "Схвачен войсками Мехмеда I и казнён на базарной площади в Сере." } }
    ]
  },

  // 14. FYODOR DOSTOYEVSKİ
  {
    id: "fig-dostoevsky",
    figureGroup: "edebiyat_sanat",
    year: 1821, month: 11, day: 11,
    endYear: 1881, endMonth: 2, endDay: 9,
    wiki: "https://en.wikipedia.org/wiki/Fyodor_Dostoevsky",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%94%D0%BE%D1%81%D1%82%D0%BE%D0%B5%D0%B2%D1%81%D0%BA%D0%B8%D0%B9,_%D0%A4%D1%91%D0%B4%D0%BE%D1%80_%D0%9C%D0%B8%D1%85%D0%B0%D0%B9%D0%BB%D0%BE%D0%B2%D0%B8%D1%87",
    title: { tr: "Fyodor Dostoyevski", en: "Fyodor Dostoevsky", ru: "Фёдор Достоевский" },
    summary: {
      tr: "Rus edebiyatının ve dünya psikolojik romanının devi. 'Yeraltından Notlar', 'Suç ve Ceza', 'Budala', 'Ecinniler' ve 'Karamazov Kardeşler' ile özgür irade, vicdan, yoksulluk ve modern insanın varoluş krizini irdeledi.",
      en: "Giant of Russian and world psychological literature. Probed free will, conscience, poverty, and existential crisis in 'Notes from Underground', 'Crime and Punishment', 'The Idiot', 'Demons', and 'The Brothers Karamazov'.",
      ru: "Классик русской и мировой литературы, мастер психологического романа. Автор «Записок из подполья», «Преступления и наказания», «Идиота», «Бесов» и «Братьев Карамазовых»."
    },
    periods: [
      { id: "dos-p1", startYear: 1821, endYear: 1849, color: "#0284c7", title: { tr: "Moskova, St. Petersburg & Petraşevski Çevresi", en: "Moscow, St. Petersburg & Petrashevsky Circle", ru: "Москва, Петербург и кружок петрашевцев" } },
      { id: "dos-p2", startYear: 1849, endYear: 1859, color: "#dc2626", title: { tr: "İdam Sehpası & Sibirya Kürek Sürgünü", en: "Mock Execution & Siberian Penal Exile", ru: "Эшафот и сибирская каторга" } },
      { id: "dos-p3", startYear: 1859, endYear: 1881, color: "#7c3aed", title: { tr: "Büyük Beş Roman & Varoluşçu Başyapıtlar", en: "The Five Great Novels", ru: "Великое Пятикнижие романов" } }
    ],
    milestones: [
      { year: 1821, month: 11, day: 11, kind: "birth", lat: 55.7830, lng: 37.6060, place: { tr: "Moskova, Rusya", en: "Moscow, Russia", ru: "Москва, Россия" }, title: { tr: "Doğum (Moskova)", en: "Birth (Moscow)", ru: "Рождение (Москва)" }, note: { tr: "Yoksullar için Mariinski Hastanesi'nde hekim olan bir babanın oğlu olarak doğdu.", en: "Born at Moscow's Mariinsky Hospital for the Poor, where his father served as physician.", ru: "Родился в Москве при Мариинской больнице для бедных, где служил его отец." } },
      { year: 1846, kind: "work", lat: 59.9343, lng: 30.3351, place: { tr: "St. Petersburg, Rusya", en: "St. Petersburg, Russia", ru: "Санкт-Петербург, Россия" }, title: { tr: "İnsancıklar (İlk Romanı)", en: "'Poor Folk' (Debut Novel)", ru: "«Бедные люди» (первый роман)" }, note: { tr: "Eleştirmen Belinski'nin 'Yeni bir Gogol doğdu!' övgüsüyle edebiyat dünyasına girdi.", en: "Hailed by critic Vissarion Belinsky as the arrival of a new Gogol.", ru: "Восторженно встречен В. Белинским и Н. Некрасовым." } },
      { year: 1849, month: 12, day: 22, kind: "exile", lat: 54.9885, lng: 73.3242, place: { tr: "St. Petersburg → Omsk & Semipalatinsk, Sibirya", en: "St. Petersburg → Omsk & Semipalatinsk, Siberia", ru: "Петербург → Омск и Семипалатинск, Сибирь" }, title: { tr: "Sahte İdam & 10 Yıllık Sibirya Sürgünü", en: "Mock Execution & 10 Years in Siberian Exile", ru: "Инсценировка казни и 10 лет сибирской каторги" }, note: { tr: "Sosyalist Petraşevski Çevresi davasında kurşuna dizilmek üzereyken affedilip Omsk kürek kampına yollandı.", en: "Spared seconds before a mock firing squad and sent to Omsk prison camp (basis of 'House of the Dead').", ru: "Помилован в последний миг на Семёновском плацу и отправлен на каторгу в Омск." } },
      { year: 1866, kind: "work", lat: 59.9270, lng: 30.3120, place: { tr: "St. Petersburg, Rusya", en: "St. Petersburg, Russia", ru: "Санкт-Петербург, Россия" }, title: { tr: "Yeraltından Notlar (1864) & Suç ve Ceza (1866)", en: "'Notes from Underground' (1864) & 'Crime and Punishment' (1866)", ru: "«Записки из подполья» (1864) и «Преступление и наказание» (1866)" }, note: { tr: "Raskolnikov üzerinden modern ahlak, suçluluk ve 'olağanüstü insan' fikrini parçaladı.", en: "Dismantled utilitarian egoism through Raskolnikov's psychological torment.", ru: "Исследовал нравственный кризис и идею «права на кровь» в образе Раскольникова." } },
      { year: 1868, kind: "work", lat: 51.0504, lng: 13.7373, place: { tr: "Cenevre, Floransa & Dresden, Avrupa", en: "Geneva, Florence & Dresden, Europe", ru: "Женева, Флоренция и Дрезден" }, title: { tr: "Avrupa Yılları: Budala (1869) & Ecinniler (1872)", en: "European Years: 'The Idiot' (1869) & 'Demons' (1872)", ru: "Европейские годы: «Идиот» (1869) и «Бесы» (1872)" }, note: { tr: "Eşi Anna Snitkina ile Avrupa'da yaşarken Prens Mişkin ve radikal şiddet üzerine Ecinniler'i yazdı.", en: "Wrote 'The Idiot' and 'Demons' while abroad with his wife Anna Snitkina.", ru: "Вместе с женой Анной Сниткиной создал в Европе «Идиота» и «Бесов»." } },
      { year: 1880, kind: "work", lat: 57.9910, lng: 31.3530, place: { tr: "Staraya Russa & Moskova, Rusya", en: "Staraya Russa & Moscow, Russia", ru: "Старая Русса и Москва, Россия" }, title: { tr: "Karamazov Kardeşler & Tarihi Puşkin Konuşması", en: "'The Brothers Karamazov' & Pushkin Speech", ru: "«Братья Карамазовы» и Пушкинская речь" }, note: { tr: "'Büyük Engizitör' bölümüyle özgürlük ve inanç sorununun zirvesine ulaştı.", en: "Completed his crowning masterpiece including 'The Grand Inquisitor'.", ru: "Завершил вершинный роман, включая поэму «Великий инквизитор»." } },
      { year: 1881, month: 2, day: 9, kind: "death", lat: 59.9272, lng: 30.3510, place: { tr: "St. Petersburg, Rusya", en: "St. Petersburg, Russia", ru: "Санкт-Петербург, Россия" }, title: { tr: "Ölüm (St. Petersburg)", en: "Death (St. Petersburg)", ru: "Смерть (Санкт-Петербург)" }, note: { tr: "St. Petersburg'da yaşamını yitirdi; cenazesine 40.000'den fazla okuru katıldı.", en: "Died in St. Petersburg; over 40,000 mourners attended his funeral.", ru: "Скончался в Петербурге; в похоронной процессии участвовало более 40 тысяч человек." } }
    ]
  },

  // 15. LEV TOLSTOY
  {
    id: "fig-tolstoy",
    figureGroup: "edebiyat_sanat",
    year: 1828, month: 9, day: 9,
    endYear: 1910, endMonth: 11, endDay: 20,
    wiki: "https://en.wikipedia.org/wiki/Leo_Tolstoy",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%A2%D0%BE%D0%BB%D1%81%D1%82%D0%BE%D0%B9,_%D0%9B%D0%B5%D0%B2_%D0%9D%D0%B8%D0%BA%D0%BE%D0%BB%D0%B0%D0%B5%D0%B2%D0%B8%D1%87",
    title: { tr: "Lev Tolstoy", en: "Leo Tolstoy", ru: "Лев Толстой" },
    summary: {
      tr: "Rus yazar, eğitimci ve şiddetsiz direniş / Hristiyan anarşizmi düşünürü. 'Savaş ve Barış' ile 'Anna Karenina'nın ardından devlet, mülkiyet ve savaş karşıtı ahlak felsefesiyle Mahatma Gandhi'ye doğrudan ilham verdi.",
      en: "Russian novelist, educator, and philosopher of Christian anarchism and nonviolent resistance. After 'War and Peace' and 'Anna Karenina', his anti-war and anti-state writings directly inspired Mahatma Gandhi.",
      ru: "Великий русский писатель, педагог и мыслитель ненасильственного сопротивления. Автор «Войны и мира» и «Анны Карениной», чьи труды вдохновили Махатму Ганди."
    },
    periods: [
      { id: "tol-p1", startYear: 1828, endYear: 1856, color: "#0284c7", title: { tr: "Yasnaya Polyana, Kafkasya & Sivastopol", en: "Yasnaya Polyana, Caucasus & Sevastopol", ru: "Ясная Поляна, Кавказ и Севастополь" } },
      { id: "tol-p2", startYear: 1856, endYear: 1879, color: "#7c3aed", title: { tr: "Özgür Köylü Okulu, Savaş ve Barış & Anna Karenina", en: "Free Peasant School, War and Peace & Anna Karenina", ru: "Яснополянская школа, «Война и мир» и «Анна Каренина»" } },
      { id: "tol-p3", startYear: 1879, endYear: 1910, color: "#059669", title: { tr: "Ahlaki Dönüşüm, Şiddetsizlik & Hristiyan Anarşizmi", en: "Moral Awakening, Nonviolence & Christian Anarchism", ru: "Духовный переворот, непротивление злу и толстовство" } }
    ],
    milestones: [
      { year: 1828, month: 9, day: 9, kind: "birth", lat: 54.0764, lng: 37.5261, place: { tr: "Yasnaya Polyana, Tula, Rusya", en: "Yasnaya Polyana, Tula, Russia", ru: "Ясная Поляна, Тульская губ., Россия" }, title: { tr: "Doğum (Yasnaya Polyana)", en: "Birth (Yasnaya Polyana)", ru: "Рождение (Ясная Поляна)" }, note: { tr: "Yaşamının büyük bölümünü geçireceği Yasnaya Polyana malikânesinde doğdu.", en: "Born on the family estate of Yasnaya Polyana south of Moscow.", ru: "Родился в родовом имении Ясная Поляна под Тулой." } },
      { year: 1855, kind: "work", lat: 44.6166, lng: 33.5254, place: { tr: "Sivastopol, Kırım", en: "Sevastopol, Crimea", ru: "Севастополь, Крым" }, title: { tr: "Kırım Savaşı & Sivastopol Öyküleri", en: "Crimean War & 'Sevastopol Sketches'", ru: "Оборона Севастополя и «Севастопольские рассказы»" }, note: { tr: "Sivastopol kuşatmasındaki vahşeti çıplak gerçekçilikle yazdı; ömür boyu sürecek savaş karşıtlığının temeli atıldı.", en: "Witnessed the horrors of siege warfare, sparking his lifelong pacifism.", ru: "Описал суровую правду войны без прикрас, положив начало своему пацифизму." } },
      { year: 1859, kind: "action", lat: 54.0764, lng: 37.5261, place: { tr: "Yasnaya Polyana, Rusya", en: "Yasnaya Polyana, Russia", ru: "Ясная Поляна, Россия" }, title: { tr: "Özgür Köylü Okulu (Otoritesiz Eğitim Deneyi)", en: "Yasnaya Polyana Free Peasant School", ru: "Свободная школа для крестьянских детей" }, note: { tr: "Cezasız, zorunlu müfredatsız, öğrencinin özgür merakına dayalı öncü özgürlükçü okul kurdu.", en: "Founded a pioneering non-coercive school for peasant children without punishment or rigid hierarchy.", ru: "Открыл новаторскую свободную школу без наказаний и принуждения." } },
      { year: 1869, kind: "work", lat: 54.0764, lng: 37.5261, place: { tr: "Yasnaya Polyana, Rusya", en: "Yasnaya Polyana, Russia", ru: "Ясная Поляна, Россия" }, title: { tr: "Savaş ve Barış (1869) & Anna Karenina (1877)", en: "'War and Peace' (1869) & 'Anna Karenina' (1877)", ru: "«Война и мир» (1869) и «Анна Каренина» (1877)" }, note: { tr: "'Büyük adam' tarih anlayışını çürüten Savaş ve Barış ile 19. yüzyıl toplumunu irdeleyen Anna Karenina'yı tamamladı.", en: "Completed two towering masterpieces of world literature.", ru: "Завершил две величайшие эпопеи мировой литературы." } },
      { year: 1894, kind: "work", lat: 55.7350, lng: 37.5880, place: { tr: "Moskova & Yasnaya Polyana, Rusya", en: "Moscow & Yasnaya Polyana, Russia", ru: "Москва и Ясная Поляна, Россия" }, title: { tr: "Tanrı'nın Egemenliği İçinizdedir (Şiddetsiz Direniş)", en: "'The Kingdom of God Is Within You' (Nonviolence)", ru: "«Царство Божие внутри вас»" }, note: { tr: "Zorunlu askerlik, devlet şiddeti ve kilise hiyerarşisini reddeden eseri Gandhi'nin Satyagraha hareketini doğurdu; 1901'de aforoz edildi.", en: "Rejected military drafts and state violence, profoundly inspiring Gandhi; excommunicated in 1901.", ru: "Отверг насилие государства и армии, вдохновив Ганди; отлучён от церкви в 1901 г." } },
      { year: 1910, month: 11, day: 20, kind: "death", lat: 53.2089, lng: 39.9917, place: { tr: "Astapovo (Lev Tolstoy İstasyonu), Lipetsk, Rusya", en: "Astapovo Station, Lipetsk, Russia", ru: "Станция Астапово, Липецкая обл., Россия" }, title: { tr: "82 Yaşında Evden Ayrılış & Astapovo'da Ölüm", en: "Final Departure at 82 & Death at Astapovo", ru: "Уход из дома в 82 года и смерть в Астапово" }, note: { tr: "Sade bir yaşam arayışıyla bir kış gecesi Yasnaya Polyana'dan ayrıldı ve Astapovo tren istasyonunda yaşamını yitirdi.", en: "Left his estate at 82 seeking a simple life and died of pneumonia at Astapovo station.", ru: "Покинул имение в 82 года в поисках простой жизни и скончался на станции Астапово." } }
    ]
  },

  // 16. ALEKSANDR PUŞKİN
  {
    id: "fig-pushkin",
    figureGroup: "edebiyat_sanat",
    year: 1799, month: 6, day: 6,
    endYear: 1837, endMonth: 2, endDay: 10,
    wiki: "https://en.wikipedia.org/wiki/Alexander_Pushkin",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD,_%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%80_%D0%A1%D0%B5%D1%80%D0%B3%D0%B5%D0%B5%D0%B2%D0%B8%D1%87",
    title: { tr: "Aleksandr Puşkin", en: "Alexander Pushkin", ru: "Александр Пушкин" },
    summary: {
      tr: "Modern Rus edebiyatının ve edebi Rusçanın kurucusu sayılan büyük şair ve yazar. Özgürlük şiirleri nedeniyle Çarlıkça sürüldü; 'Yevgeni Onegin', 'Boris Godunov', 'Bakır Süvari' ve 'Yüzbaşının Kızı' ile Rus edebiyatına yön verdi.",
      en: "Poet and founder of modern Russian literature. Exiled by the Tsarist state for his liberty odes; authored 'Eugene Onegin', 'Boris Godunov', 'The Bronze Horseman', and 'The Captain's Daughter'.",
      ru: "Великий поэт, основоположник современного русского литературного языка. За вольнолюбивые стихи был отправлен в ссылку; автор «Евгения Онегина», «Бориса Годунова», «Медного всадника» и «Капитанской дочки»."
    },
    periods: [
      { id: "pus-p1", startYear: 1799, endYear: 1820, color: "#0284c7", title: { tr: "Moskova, Tsarskoye Selo Lisesi & Özgürlük Şiirleri", en: "Moscow, Tsarskoye Selo Lyceum & Liberty Odes", ru: "Москва, Царскосельский лицей и ода «Вольность»" } },
      { id: "pus-p2", startYear: 1820, endYear: 1826, color: "#dc2626", title: { tr: "Güney & Mihaylovskoye Sürgünleri", en: "Southern & Mikhaylovskoye Exiles", ru: "Южная и Михайловская ссылки" } },
      { id: "pus-p3", startYear: 1826, endYear: 1837, color: "#7c3aed", title: { tr: "Boldino Sonbaharı, Başyapıtlar & Düello", en: "Boldino Autumn, Masterpieces & Fatal Duel", ru: "Болдинская осень, шедевры и дуэль" } }
    ],
    milestones: [
      { year: 1799, month: 6, day: 6, kind: "birth", lat: 55.7720, lng: 37.6800, place: { tr: "Moskova, Rusya", en: "Moscow, Russia", ru: "Москва, Россия" }, title: { tr: "Doğum (Moskova)", en: "Birth (Moscow)", ru: "Рождение (Москва)" }, note: { tr: "Büyük dedesi Afrika kökenli (Etiyopya/Kamerun) Rus generali Abram Gannibal'dır.", en: "Born in Moscow; great-grandson of African-born Russian general Abram Gannibal.", ru: "Родился в Москве; правнук Абрама Ганнибала." } },
      { year: 1817, kind: "work", lat: 59.7160, lng: 30.3960, place: { tr: "Tsarskoye Selo (Puşkin), St. Petersburg", en: "Tsarskoye Selo, St. Petersburg", ru: "Царское Село, близ Петербурга" }, title: { tr: "Özgürlük Kasidesi & Ruslan ile Ludmila (1820)", en: "'Ode to Liberty' & 'Ruslan and Ludmila' (1820)", ru: "Ода «Вольность» и «Руслан и Людмила» (1820)" }, note: { tr: "Serfliği ve mutlakiyeti eleştiren şiirleri nedeniyle Çar I. Aleksandr tarafından güneye sürüldü.", en: "Exiled south by Tsar Alexander I for poems criticizing autocracy and serfdom.", ru: "За вольнолюбивые стихи выслан Александром I на юг." } },
      { year: 1823, kind: "exile", lat: 46.4825, lng: 30.7233, place: { tr: "Kişinev & Odessa", en: "Chișinău & Odesa", ru: "Кишинёв и Одесса" }, title: { tr: "Güney Sürgünü & Yevgeni Onegin'e Başlangıç", en: "Southern Exile & Begins 'Eugene Onegin'", ru: "Южная ссылка и начало «Евгения Онегина»" }, note: { tr: "Kafkasya, Kırım, Kişinev ve Odessa'da yaşarken manzum romanı Yevgeni Onegin'e başladı.", en: "Traveled Caucasus and Crimea; began his verse novel 'Eugene Onegin' in Chișinău.", ru: "В Кишинёве и Одессе начал роман в стихах «Евгений Онегин»." } },
      { year: 1825, kind: "work", lat: 57.0640, lng: 28.9180, place: { tr: "Mihaylovskoye, Pskov, Rusya", en: "Mikhaylovskoye, Pskov, Russia", ru: "Михайловское, Псковская губ., Россия" }, title: { tr: "Mihaylovskoye Sürgünü & Boris Godunov", en: "Mikhaylovskoye Exile & 'Boris Godunov'", ru: "Михайловская ссылка и «Борис Годунов»" }, note: { tr: "Dadısı Arina Rodionovna'dan Rus halk masallarını dinledi; iktidar ve halk vicdanı üzerine Boris Godunov'u yazdı.", en: "Wrote 'Boris Godunov' during house exile; missed the Decembrist uprising in Petersburg.", ru: "Написал трагедию «Борис Годунов» и народные сказки." } },
      { year: 1830, month: 9, kind: "work", lat: 55.0020, lng: 45.3080, place: { tr: "Büyük Boldino, Nijni Novgorod, Rusya", en: "Bolshoye Boldino, Russia", ru: "Большое Болдино, Нижегородская губ., Россия" }, title: { tr: "Boldino Sonbaharı (Yevgeni Onegin & Belkin Öyküleri)", en: "The Boldino Autumn (Onegin & Belkin Tales)", ru: "Болдинская осень («Онегин», «Повести Белкина»)" }, note: { tr: "Kolera karantinasında 3 ayda Yevgeni Onegin'i bitirdi; Belkin'in Öyküleri ve Küçük Trajediler'i yazdı.", en: "Quarantined by cholera for 3 months, completed 'Eugene Onegin', 'Tales of Belkin', and 'Little Tragedies'.", ru: "За три месяца карантина завершил «Онегина», написал «Повести Белкина» и «Маленькие трагедии»." } },
      { year: 1837, month: 2, day: 10, kind: "death", lat: 59.9920, lng: 30.3010, place: { tr: "St. Petersburg (Çornaya Reçka), Rusya", en: "St. Petersburg (Chernaya Rechka), Russia", ru: "Санкт-Петербург (Чёрная речка), Россия" }, title: { tr: "Bakır Süvari (1833), Yüzbaşının Kızı (1836) & Ölümcül Düello", en: "'The Bronze Horseman', 'Captain's Daughter' & Fatal Duel", ru: "«Медный всадник», «Капитанская дочка» и дуэль" }, note: { tr: "Georges d'Anthès ile yaptığı düelloda yaralanarak 37 yaşında yaşamını yitirdi.", en: "Mortally wounded in a duel at Chernaya Rechka at age 37.", ru: "Смертельно ранен на дуэли с Ж. Дантесом на Чёрной речке в 37 лет." } }
    ]
  },

  // 17. MUSTAFA KEMAL ATATÜRK
  {
    id: "fig-ataturk",
    figureGroup: "devlet_kurucu",
    year: 1881, month: 5, day: 19,
    endYear: 1938, endMonth: 11, endDay: 10,
    wiki: "https://en.wikipedia.org/wiki/Mustafa_Kemal_Atat%C3%BCrk",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%90%D1%82%D0%B0%D1%82%D1%8E%D1%80%D0%BA,_%D0%9C%D1%83%D1%81%D1%82%D0%B0%D1%84%D0%B0_%D0%9A%D0%B5%D0%BC%D0%B0%D0%BB%D1%8C",
    title: { tr: "Mustafa Kemal Atatürk", en: "Mustafa Kemal Atatürk", ru: "Мустафа Кемаль Ататюрк" },
    summary: {
      tr: "Türk Kurtuluş Savaşı'nın başkomutanı, Türkiye Cumhuriyeti'nin kurucusu ve ilk cumhurbaşkanı. Bağımsızlık mücadelesinin ardından laik hukuk, eğitim, harf devrimi ve kadınlara erken seçme-seçilme hakkı gibi köklü çağdaşlaşma devrimlerini gerçekleştirdi.",
      en: "Commander of the Turkish War of Independence and founder and first President of the Republic of Turkey. Led sweeping secular, legal, educational, alphabet, and women's suffrage reforms.",
      ru: "Лидер Турецкой войны за независимость, основатель и первый президент Турецкой Республики. Провёл масштабные светские, правовые, образовательные реформы и утвердил избирательные права женщин."
    },
    periods: [
      { id: "ata-p1", startYear: 1881, endYear: 1918, color: "#0284c7", title: { tr: "Selanik, Askerî Eğitim, Trablusgarp & Çanakkale", en: "Thessaloniki, Military Career, Libya & Gallipoli", ru: "Салоники, военная служба, Ливия и Галлиполи" } },
      { id: "ata-p2", startYear: 1919, endYear: 1923, color: "#dc2626", title: { tr: "Kurtuluş Savaşı & Cumhuriyet'in İlanı", en: "War of Independence & Proclamation of Republic", ru: "Война за независимость и провозглашение Республики" } },
      { id: "ata-p3", startYear: 1923, endYear: 1938, color: "#059669", title: { tr: "Cumhuriyet Devrimleri, Nutuk & Çağdaşlaşma", en: "Republican Reforms, Nutuk & Modernization", ru: "Реформы Республики, «Нутук» и модернизация" } }
    ],
    milestones: [
      { year: 1881, kind: "birth", lat: 40.6401, lng: 22.9444, place: { tr: "Selanik, Osmanlı (Yunanistan)", en: "Thessaloniki, Ottoman Empire (Greece)", ru: "Салоники (Греция)" }, title: { tr: "Doğum (Selanik)", en: "Birth (Thessaloniki)", ru: "Рождение (Салоники)" }, note: { tr: "Selanik'te doğdu; Manastır Askerî İdadisi ve İstanbul Harp Akademisi'ni kurmay yüzbaşı olarak bitirdi.", en: "Born in Thessaloniki; graduated from the Ottoman War College in Istanbul in 1905.", ru: "Родился в Салониках; окончил Военную академию в Стамбуле в 1905 г." } },
      { year: 1915, month: 8, kind: "action", lat: 40.2580, lng: 26.2800, place: { tr: "Gelibolu / Çanakkale, Türkiye", en: "Gallipoli / Çanakkale, Turkey", ru: "Галлиполи / Чанаккале, Турция" }, title: { tr: "Çanakkale Savunması (Arıburnu, Conkbayırı, Anafartalar)", en: "Gallipoli Defense (Anafartalar & Conkbayırı)", ru: "Оборона Дарданелл (Анафарталар)" }, note: { tr: "İtilaf Devletleri'nin Çanakkale çıkarmasını durduran kritik cephe zaferini yönetti.", en: "Led decisive counterattacks halting the Allied Gallipoli campaign.", ru: "Возглавил решающие контратаки, остановившие высадку Антанты в Галлиполи." } },
      { year: 1919, month: 5, day: 19, kind: "action", lat: 41.2867, lng: 36.3300, place: { tr: "Samsun → Erzurum & Sivas, Türkiye", en: "Samsun → Erzurum & Sivas, Turkey", ru: "Самсун → Эрзурум и Сивас, Турция" }, title: { tr: "19 Mayıs Samsun'a Çıkış, Erzurum & Sivas Kongreleri", en: "Landing at Samsun, Erzurum & Sivas Congresses", ru: "Высадка в Самсуне, конгрессы в Эрзуруме и Сивасе" }, note: { tr: "Ulusal bağımsızlık mücadelesini başlatıp 'Manda ve himaye kabul olunamaz' ilkesini ilan etti.", en: "Launched the Turkish National Movement rejecting foreign occupation and mandates.", ru: "Начал национально-освободительное движение, отвергнув мандат и оккупацию." } },
      { year: 1920, month: 4, day: 23, kind: "action", lat: 39.9410, lng: 32.8540, place: { tr: "Ankara, Türkiye", en: "Ankara, Turkey", ru: "Анкара, Турция" }, title: { tr: "TBMM'nin Açılışı & Sakarya / Büyük Taarruz (1921–1922)", en: "Grand National Assembly, Sakarya & Great Offensive (1920–1922)", ru: "Открытие ВНСТ, Сакарья и Великое наступление" }, note: { tr: "'Egemenlik kayıtsız şartsız milletindir' ilkesiyle Meclisi açtı; 30 Ağustos 1922 Dumlupınar zaferini kazandı.", en: "Opened the parliament in Ankara and commanded victory at Sakarya (1921) and Dumlupınar (1922).", ru: "Открыл парламент в Анкаре и одержал победы при Сакарье и Думлупынаре." } },
      { year: 1923, month: 10, day: 29, kind: "action", lat: 39.9334, lng: 32.8597, place: { tr: "Ankara, Türkiye", en: "Ankara, Turkey", ru: "Анкара, Турция" }, title: { tr: "Türkiye Cumhuriyeti'nin İlanı & Devrimler (1923–1934)", en: "Proclamation of the Republic & Secular/Suffrage Reforms", ru: "Провозглашение Республики и реформы (1923–1934)" }, note: { tr: "Cumhuriyeti ilan etti; Medeni Kanun (1926), Harf Devrimi (1928) ve kadınlara milletvekili seçme-seçilme hakkı (1934) getirdi.", en: "Proclaimed the Republic; enacted Civil Code (1926), Latin alphabet (1928), and full women's suffrage (1934).", ru: "Провозгласил Республику, ввёл светский кодекс, латинский алфавит и избирательные права женщин (1934)." } },
      { year: 1927, month: 10, day: 15, kind: "work", lat: 39.9420, lng: 32.8540, place: { tr: "Ankara (TBMM), Türkiye", en: "Ankara (Parliament), Turkey", ru: "Анкара (Парламент), Турция" }, title: { tr: "Nutuk (Büyük Söylev) & Geometri Kitabı (1937)", en: "'Nutuk' (Great Speech) & Geometry Textbook (1937)", ru: "«Нутук» (Великая речь) и учебник геометрии (1937)" }, note: { tr: "1919–1927 kurtuluş ve kuruluş tarihini belgeleriyle 36,5 saatte okudu; 1937'de Türkçe geometri terimlerini yazdı.", en: "Delivered his 36.5-hour documentary account of 1919–1927 and later coined Turkish geometry terminology.", ru: "Представил документальную историю 1919–1927 гг. и создал турецкую терминологию геометрии." } },
      { year: 1938, month: 11, day: 10, kind: "death", lat: 41.0392, lng: 29.0005, place: { tr: "İstanbul (Dolmabahçe), Türkiye", en: "Istanbul (Dolmabahçe Palace), Turkey", ru: "Стамбул (Долмабахче), Турция" }, title: { tr: "Ölüm (Dolmabahçe, İstanbul)", en: "Death (Dolmabahçe, Istanbul)", ru: "Смерть (Долмабахче, Стамбул)" }, note: { tr: "10 Kasım 1938'de İstanbul'da vefat etti; naaşı 1953'te Ankara Anıtkabir'e nakledildi.", en: "Died in Istanbul on 10 November 1938; interred at Anıtkabir in Ankara in 1953.", ru: "Скончался 10 ноября 1938 г. в Стамбуле; покоится в мавзолее Аныткабир в Анкаре." } }
    ]
  },

  // 18. MUSA
  {
    id: "fig-moses",
    figureGroup: "peygamber_inanc",
    year: -1300, endYear: -1200,
    wiki: "https://en.wikipedia.org/wiki/Moses",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B8%D1%81%D0%B5%D0%B9",
    title: { tr: "Musa (Geleneksel Anlatı)", en: "Moses (Traditional Narrative)", ru: "Моисей (традиционное предание)" },
    summary: {
      tr: "Yahudilik, Hristiyanlık ve İslam geleneklerinin kurucu peygamberi ve yasa koyucusu. Modern arkeoloji Mısır'dan toplu Çıkış anlatısını doğrudan kanıtlamayıp kültürel-edebi bir hafıza olarak görse de, On Emir ve Tevrat geleneği insanlık hukuk ve inanç tarihini derinden biçimlendirdi.",
      en: "Foundational prophet and lawgiver in Judaism, Christianity, and Islam. While modern archaeology views the Exodus largely as cultural-literary tradition rather than a directly attested historical event, the Mosaic covenant and Ten Commandments shaped world religious and legal history.",
      ru: "Основополагающий пророк и законодатель в иудаизме, христианстве и исламе. Хотя современная археология рассматривает Исход как культурно-литературную традицию, Десять заповедей и Тора глубоко повлияли на мировую историю."
    },
    periods: [
      { id: "mos-p1", startYear: -1300, endYear: -1260, color: "#0284c7", title: { tr: "Mısır & Medyen Sürgünü (Geleneksel Anlatı)", en: "Egypt & Midian Exile (Traditional Narrative)", ru: "Египет и изгнание в Мадиам (предание)" } },
      { id: "mos-p2", startYear: -1260, endYear: -1200, color: "#0d9488", title: { tr: "Çıkış, Sina Dağı (On Emir) & Nebo Dağı", en: "Exodus, Mount Sinai (Ten Commandments) & Mount Nebo", ru: "Исход, гора Синай (Заповеди) и гора Нево" } }
    ],
    milestones: [
      { year: -1300, kind: "birth", lat: 30.8000, lng: 31.8300, place: { tr: "Doğu Nil Deltası (Goşen / Pi-Ramses), Mısır", en: "Eastern Nile Delta (Goshen), Egypt", ru: "Восточная дельта Нила (Гесем), Египет" }, title: { tr: "Nil Deltası'nda Doğum (Geleneksel Tarihlendirme)", en: "Birth in Nile Delta (Traditional Dating)", ru: "Рождение в дельте Нила (традиц. датировка)" }, note: { tr: "Kutsal metin geleneğine göre Nil'e bırakılan sepetten Firavun'un kızınca bulunup sarayda yetişti (tarihsel kanıt yerine dinsel gelenek).", en: "In biblical tradition, rescued from the Nile and raised in Egypt (literary-religious tradition, not archaeologically verified).", ru: "По библейскому преданию, спасён из Нила и воспитан при дворе фараона (литературно-религиозная традиция)." } },
      { year: -1260, kind: "exile", lat: 28.5000, lng: 35.0000, place: { tr: "Medyen (Kuzeybatı Arabistan / Akabe Körfezi)", en: "Midian (NW Arabia / Gulf of Aqaba)", ru: "Земля Мадиамская (северо-запад Аравии)" }, title: { tr: "Medyen Sürgünü & Yanan Çalı Anlatısı", en: "Exile in Midian & Burning Bush Narrative", ru: "Изгнание в Мадиам и Неопалимая купина" }, note: { tr: "Bir köleyi koruduğu için Mısır'dan kaçıp Medyen'de çobanlık yaptığı ve peygamberlik çağrısı aldığı anlatılır.", en: "Traditional narrative of exile in Midian and the prophetic call to free the enslaved Hebrews.", ru: "Предание об изгнании в Мадиам и призвании освободить порабощённый народ." } },
      { year: -1240, kind: "work", lat: 28.5392, lng: 33.9750, place: { tr: "Sina Yarımadası / Sina Dağı, Mısır", en: "Sinai Peninsula / Mount Sinai, Egypt", ru: "Синайский полуостров / гора Синай, Египет" }, title: { tr: "Çıkış (Exodus) & Sina Dağı'nda On Emir Geleneği", en: "The Exodus & Ten Commandments at Mount Sinai", ru: "Исход и Десять заповедей на горе Синай" }, note: { tr: "Tek tanrılı Ahit hukukunun ve Tevrat'ın (Pentateuch) geleneksel temeli; metinler arkeolojik-filolojik olarak MÖ 8–5. yy arasında yazıya geçirilmiştir.", en: "Traditional founding of the Mosaic Law and Ten Commandments; texts compiled in Iron Age/Persian periods (8th–5th c. BCE).", ru: "Традиционное дарование Закона и Десяти заповедей (письменная редакция Торы сложилась в VIII–V вв. до н.э.)." } },
      { year: -1200, kind: "death", lat: 31.7683, lng: 35.7253, place: { tr: "Nebo Dağı (Madaba yakını), Ürdün", en: "Mount Nebo, Jordan", ru: "Гора Нево, Иордания" }, title: { tr: "Nebo Dağı'nda Ölümü (Geleneksel Anlatı)", en: "Death at Mount Nebo (Traditional Narrative)", ru: "Смерть на горе Нево (предание)" }, note: { tr: "Geleneksel anlatıda Şeria Vadisi ve Kenan diyarını Nebo Dağı'ndan gördükten sonra yaşamını yitirir.", en: "In biblical narrative, dies on Mount Nebo overlooking the Jordan Valley.", ru: "Согласно преданию, скончался на горе Нево, обозрев долину Иордана." } }
    ]
  },

  // 19. NASIRALI İSA
  {
    id: "fig-jesus",
    figureGroup: "peygamber_inanc",
    year: -4, endYear: 30,
    wiki: "https://en.wikipedia.org/wiki/Jesus",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%98%D0%B8%D1%81%D1%83%D1%81_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE%D1%81",
    title: { tr: "İsa (Nasıralı İsa)", en: "Jesus of Nazareth", ru: "Иисус из Назарета" },
    summary: {
      tr: "1. yüzyıl Celileli Yahudi vaiz ve dinî önder; Hristiyanlığın merkez figürü ve İslam'ın büyük peygamberlerinden biri. Yoksullara şefkat, bağışlayıcılık, barış ve Roma işgali altında ahlaki yenilenme çağrısıyla dünya tarihini derinden etkiledi.",
      en: "First-century Galilean Jewish preacher and religious leader; central figure of Christianity and revered prophet in Islam. His teachings on compassion for the poor, forgiveness, and moral renewal transformed world history.",
      ru: "Галилейский проповедник I века, центральная фигура христианства и почитаемый пророк в исламе. Его проповедь милосердия к бедным, прощения и духовного обновления изменила мировую историю."
    },
    periods: [
      { id: "jes-p1", startYear: -4, endYear: 27, color: "#0284c7", title: { tr: "Beytüllahim & Nasıra Gençlik Yılları", en: "Bethlehem & Nazareth Years", ru: "Вифлеем и юность в Назарете" } },
      { id: "jes-p2", startYear: 27, endYear: 30, color: "#0d9488", title: { tr: "Celile Vaazları & Kudüs", en: "Galilean Ministry & Jerusalem", ru: "Галилейская проповедь и Иерусалим" } }
    ],
    milestones: [
      { year: -4, kind: "birth", lat: 32.7020, lng: 35.2978, place: { tr: "Beytüllahim & Nasıra (Celile)", en: "Bethlehem & Nazareth (Galilee)", ru: "Вифлеем и Назарет (Галилея)" }, title: { tr: "Doğum (MÖ ~4) & Nasıra'da Yetişme", en: "Birth (c. 4 BCE) & Youth in Nazareth", ru: "Рождение (ок. 4 г. до н.э.) и Назарет" }, note: { tr: "Tarihçilerin çoğunluğu doğumu Kral Hirodes'in ölümünden hemen önce (MÖ ~6–4) tarihlendirir; Nasıra'da zanaatkâr (tekton) olarak yetişti.", en: "Dated by most historians to c. 6–4 BCE; raised as a woodworker/artisan (tekton) in Nazareth.", ru: "Большинство историков относят рождение к 6–4 гг. до н.э.; вырос ремесленником в Назарете." } },
      { year: 28, kind: "action", lat: 31.8370, lng: 35.5470, place: { tr: "Şeria Nehri (El-Mağtas)", en: "Jordan River (Bethany Beyond the Jordan)", ru: "Река Иордан" }, title: { tr: "Vaftizci Yahya Tarafından Vaftiz Edilmesi", en: "Baptism by John the Baptist", ru: "Крещение у Иоанна Крестителя" }, note: { tr: "Modern tarihçilerin neredeyse tamamınca tarihsel çekirdek kabul edilen dönüm noktası.", en: "Considered by nearly all historians to be one of the most historically certain events of his life.", ru: "Признаётся подавляющим большинством историков достоверным фактом его биографии." } },
      { year: 29, kind: "work", lat: 32.8803, lng: 35.5753, place: { tr: "Kefernahum & Celile Gölü", en: "Capernaum & Sea of Galilee", ru: "Капернаум и Галилейское море" }, title: { tr: "Dağdaki Vaaz, Meseller & Yoksullara Çağrı", en: "Sermon on the Mount & Galilean Parables", ru: "Нагорная проповедь и галилейские притчи" }, note: { tr: "Celile köylüleri, balıkçıları ve dışlanmışları arasında 'Ne mutlu yoksullara ve barışı sağlayanlara' öğretisini yaydı.", en: "Preached among Galilean fishermen, peasants, and outcasts on compassion, forgiveness, and peace.", ru: "Проповедовал среди галилейских рыбаков и бедняков милосердие, прощение и мир." } },
      { year: 30, month: 4, kind: "death", lat: 31.7784, lng: 35.2296, place: { tr: "Kudüs, Yahudiye (Roma Eyaleti)", en: "Jerusalem, Roman Judea", ru: "Иерусалим, Римская Иудея" }, title: { tr: "Kudüs'e Giriş, Tapınak Olayı & Çarmıha Gerilme (MS ~30–33)", en: "Jerusalem, Temple Incident & Crucifixion (c. 30–33 CE)", ru: "Вход в Иерусалим и распятие при Понтии Пилате (ок. 30–33 гг.)" }, note: { tr: "Tapınak'taki sarraflara karşı eyleminin ardından Roma valisi Pontius Pilatus emriyle idam edildi (Tacitus ve Josephus'ta da anılır).", en: "Executed under Roman prefect Pontius Pilate following the Temple incident (attested by Tacitus and Josephus).", ru: "Казнён по приказу римского префекта Понтия Пилата (упомянуто у Тацита и Иосифа Флавия)." } }
    ]
  },

  // 20. HZ. MUHAMMED
  {
    id: "fig-muhammad",
    figureGroup: "peygamber_inanc",
    year: 570, endYear: 632, endMonth: 6, endDay: 8,
    wiki: "https://en.wikipedia.org/wiki/Muhammad",
    ruWiki: "https://ru.wikipedia.org/wiki/%D0%9C%D1%83%D1%85%D0%B0%D0%BC%D0%BC%D0%B5%D0%B4",
    title: { tr: "Hz. Muhammed", en: "Muhammad", ru: "Пророк Мухаммед" },
    summary: {
      tr: "İslam dininin peygamberi, Kur'an'ın tebliğcisi ve 7. yüzyılda Arap Yarımadası'nı birleştiren siyasi-ahlaki önder. Mekke'deki tevhit çağrısı, 622 Medine Hicreti, Medine Sözleşmesi ve 632 Veda Hutbesi ile dünya tarihini kökten dönüştürdü.",
      en: "Prophet of Islam, transmitter of the Quran, and religious-political unifier of 7th-century Arabia. Shaped world history through his Meccan monotheistic message, the 622 Hijrah, the Constitution of Medina, and the 632 Farewell Sermon.",
      ru: "Пророк ислама, проповедник Корана и объединитель Аравии VII века. Определил ход мировой истории через мекканскую проповедь, Хиджру 622 г., Мединскую конституцию и Прощальную проповедь 632 г."
    },
    periods: [
      { id: "muh-p1", startYear: 570, endYear: 610, color: "#0284c7", title: { tr: "Mekke Gençliği, Ticaret & Hilfü'l-Fudul", en: "Meccan Youth, Trade & Hilf al-Fudul", ru: "Юность в Мекке, торговля и Союз добродетельных" } },
      { id: "muh-p2", startYear: 610, endYear: 622, color: "#0d9488", title: { tr: "Mekke Vahiy Dönemi & İlk İnananlar", en: "Meccan Revelation Period & Early Community", ru: "Мекканский период откровений" } },
      { id: "muh-p3", startYear: 622, endYear: 632, color: "#059669", title: { tr: "Medine Hicreti, Medine Sözleşmesi & Mekke'nin Fethi", en: "Hijrah to Medina, Constitution of Medina & Mecca", ru: "Хиджра в Медину, Мединская конституция и Мекка" } }
    ],
    milestones: [
      { year: 570, kind: "birth", lat: 21.4225, lng: 39.8262, place: { tr: "Mekke, Hicaz (Suudi Arabistan)", en: "Mecca, Hejaz (Saudi Arabia)", ru: "Мекка, Хиджаз (Саудовская Аравия)" }, title: { tr: "Doğum (Mekke) & Hilfü'l-Fudul Erdemliler Birliği", en: "Birth (Mecca) & Hilf al-Fudul Pact", ru: "Рождение (Мекка) и Союз добродетельных" }, note: { tr: "Mekke'de Kureyş'in Haşimoğulları kolunda doğdu; gençliğinde zayıfları koruyan Hilfü'l-Fudul anlaşmasına katıldı ve 'El-Emin' (Güvenilir) olarak anıldı.", en: "Born in Mecca; joined the Hilf al-Fudul pact protecting the vulnerable and earned the epithet 'Al-Amin' (Trustworthy).", ru: "Родился в Мекке; участвовал в союзе защиты угнетённых и носил прозвище Аль-Амин (Надёжный)." } },
      { year: 610, kind: "work", lat: 21.4575, lng: 39.8595, place: { tr: "Hira Mağarası (Nur Dağı), Mekke", en: "Cave of Hira (Jabal al-Nour), Mecca", ru: "Пещера Хира (Джабаль ан-Нур), Мекка" }, title: { tr: "İlk Vahiy ('Oku!') & Kur'an'ın İnişinin Başlangıcı", en: "First Revelation ('Read!') & Beginning of the Quran", ru: "Первое откровение («Читай!») и начало Корана" }, note: { tr: "Tek tanrı (tevhit), yoksulu ve yetimi gözetme, kabile kibrini ve kız çocuklarının öldürülmesini reddetme çağrısı başladı.", en: "Began proclaiming monotheism, care for orphans and the poor, and rejection of infanticide and tribal arrogance.", ru: "Начал проповедь единобожия, заботы о сиротах и бедных и отказа от племенного произвола." } },
      { year: 619, kind: "exile", lat: 21.2703, lng: 40.4158, place: { tr: "Taif, Hicaz", en: "Ta'if, Hejaz", ru: "Таиф, Хиджаз" }, title: { tr: "Hüzün Yılı (Eşi Hatice'nin Vefatı) & Taif Yolculuğu", en: "Year of Sorrow & Journey to Ta'if", ru: "Год скорби и путешествие в Таиф" }, note: { tr: "Mekke boykotu ve eşi Hz. Hatice ile amcası Ebu Talib'in vefatı sonrası Taif'e gitti; 615'te ilk Müslümanlar Aksum/Habeşistan'a sığınmıştı.", en: "After the boycott and deaths of Khadijah and Abu Talib, sought refuge in Ta'if.", ru: "После бойкота и кончины Хадиджи и Абу Талиба отправился в Таиф." } },
      { year: 622, month: 9, kind: "action", lat: 24.4672, lng: 39.6111, place: { tr: "Medine (Yesrib), Hicaz", en: "Medina (Yathrib), Hejaz", ru: "Медина (Ясриб), Хиджаз" }, title: { tr: "Hicret (İslam Takvimi Başlangıcı) & Medine Sözleşmesi", en: "Hijrah (Start of Islamic Calendar) & Constitution of Medina", ru: "Хиджра (начало исламского календаря) и Мединская конституция" }, note: { tr: "Mekke'den Medine'ye göç etti; Müslüman, Yahudi ve diğer kabilelerin ortak yurttaşlık ve inanç özerkliğini düzenleyen Medine Sözleşmesi'ni imzaladı.", en: "Migrated to Medina and drafted the Constitution of Medina establishing pluralistic civic rights among Muslim, Jewish, and tribal groups.", ru: "Переселился в Медину и утвердил Мединскую конституцию о сосуществовании общин." } },
      { year: 630, month: 1, kind: "action", lat: 21.4225, lng: 39.8262, place: { tr: "Hudeybiye (628) → Mekke'nin Barışçıl Fethi (630)", en: "Hudaybiyyah (628) → Peaceful Conquest of Mecca (630)", ru: "Худайбия (628) → Бескровное взятие Мекки (630)" }, title: { tr: "Hudeybiye Barışı & Mekke'de Genel Af", en: "Treaty of Hudaybiyyah & General Amnesty in Mecca", ru: "Худайбийский мир и всеобщая амнистия в Мекке" }, note: { tr: "Bedir (624), Uhud (625) ve Hendek (627) sonrası Hudeybiye barışı imzalandı; 630'da Mekke kansız alınarak eski düşmanlara genel af ilan edildi.", en: "After Badr, Uhud, and the Trench, concluded Hudaybiyyah and entered Mecca in 630 granting general amnesty.", ru: "После Бадра, Ухуда и битвы у рва заключил мир и в 630 г. бескровно вошёл в Мекку, объявив амнистию." } },
      { year: 632, month: 6, day: 8, kind: "death", lat: 24.4686, lng: 39.6142, place: { tr: "Arafat (Veda Hutbesi) → Medine, Hicaz", en: "Mount Arafat (Farewell Sermon) → Medina", ru: "Арафат (Прощальная проповедь) → Медина" }, title: { tr: "Veda Hutbesi (İnsan Eşitliği) & Medine'de Vefat", en: "Farewell Sermon (Human Equality) & Death in Medina", ru: "Прощальная проповедь и кончина в Медине" }, note: { tr: "Arafat'ta kan davasını, faizi ve ırk/soy üstünlüğünü reddeden Veda Hutbesi'ni okudu; 8 Haziran 632'de Medine'de vefat etti.", en: "Delivered the Farewell Sermon rejecting racial supremacy and blood feuds; died in Medina on 8 June 632.", ru: "В Прощальной проповеди отверг кровную месть и расовое превосходство; скончался в Медине 8 июня 632 г." } }
    ]
  }
);
