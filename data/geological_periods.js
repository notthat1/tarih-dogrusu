// =========================================================================
// JEOLOJİK DÖNEMLER (ICS 2024 Uluslararası Kronostratigrafi Çizelgesi)
// MÖ 7.000.000 – MS 2030 tarih doğrusu arka plan fon bantları (TR / EN / RU)
// =========================================================================
window.GEOLOGICAL_PERIODS = [
  {
    id: "geo-late-miocene",
    startYear: -7000000,
    endYear: -5333000,
    color: "#d97706",
    icon: "🌋",
    ics: "Neogene · Messinian",
    title: {
      tr: "Geç Miyosen",
      en: "Late Miocene",
      ru: "Поздний миоцен"
    },
    subtitle: {
      tr: "Messiniyen · İlk homininlerin ayrışması & savanlaşma",
      en: "Messinian · Earliest hominins & African savanna expansion",
      ru: "Мессинский ярус · Появление ранних гомининов и саванн"
    }
  },
  {
    id: "geo-pliocene",
    startYear: -5333000,
    endYear: -2580000,
    color: "#ea580c",
    icon: "☀️",
    ics: "Neogene · Zanclean–Piacenzian",
    title: {
      tr: "Pliyosen",
      en: "Pliocene",
      ru: "Плиоцен"
    },
    subtitle: {
      tr: "Australopithecus, iki ayaklılık ve Lomekwi taş aletleri",
      en: "Australopithecus, habitual bipedalism & Lomekwi stone tools",
      ru: "Австралопитеки, прямохождение и орудия Ломекви"
    }
  },
  {
    id: "geo-early-pleistocene",
    startYear: -2580000,
    endYear: -774000,
    color: "#0284c7",
    icon: "❄️",
    ics: "Quaternary · Gelasian–Calabrian",
    title: {
      tr: "Erken Pleyistosen",
      en: "Early Pleistocene",
      ru: "Ранний плейстоцен"
    },
    subtitle: {
      tr: "Buzul Çağı başlangıcı, Homo habilis, Homo erectus & İlk Çıkış",
      en: "Ice Age onset, Homo habilis, Homo erectus & Out of Africa I",
      ru: "Начало ледникового периода, Homo habilis, Homo erectus и исход I"
    }
  },
  {
    id: "geo-middle-pleistocene",
    startYear: -774000,
    endYear: -129000,
    color: "#4f46e5",
    icon: "🧊",
    ics: "Quaternary · Chibanian",
    title: {
      tr: "Orta Pleyistosen (Chibaniyen)",
      en: "Middle Pleistocene (Chibanian)",
      ru: "Средний плейстоцен (Тибаний)"
    },
    subtitle: {
      tr: "Ateşin kontrolü, Neandertal/Denisovalı ayrışması & ilk Homo sapiens",
      en: "Fire mastery, Neanderthal/Denisovan divergence & early Homo sapiens",
      ru: "Освоение огня, неандертальцы, денисовцы и ранние Homo sapiens"
    }
  },
  {
    id: "geo-late-pleistocene",
    startYear: -129000,
    endYear: -9700,
    color: "#7c3aed",
    icon: "🏔️",
    ics: "Quaternary · Upper Pleistocene",
    title: {
      tr: "Geç Pleyistosen",
      en: "Late Pleistocene",
      ru: "Поздний плейстоцен"
    },
    subtitle: {
      tr: "Son Buzul Çağı, Büyük Göç, mağara sanatı & Genç Dryas",
      en: "Last Glacial Period, Out of Africa II, cave art & Younger Dryas",
      ru: "Последнее оледенение, великое расселение, пещерная живопись"
    }
  },
  {
    id: "geo-holocene",
    startYear: -9700,
    endYear: 2030,
    color: "#059669",
    icon: "🌿",
    ics: "Quaternary · Holocene",
    title: {
      tr: "Holosen",
      en: "Holocene",
      ru: "Голоцен"
    },
    subtitle: {
      tr: "Buzul sonrası ılıman çağ, Göbekli Tepe, Tarım Devrimi & uygarlıklar",
      en: "Post-glacial interglacial, Göbekli Tepe, Agriculture & civilizations",
      ru: "Послеледниковая эпоха, Гёбекли-Тепе, земледелие и цивилизации"
    },
    subAges: [
      {
        id: "geo-greenlandian",
        startYear: -9700,
        endYear: -6200,
        color: "#10b981",
        title: { tr: "Holosen · Grönlandiyen", en: "Holocene · Greenlandian", ru: "Голоцен · Гренландский ярус" }
      },
      {
        id: "geo-northgrippian",
        startYear: -6200,
        endYear: -2200,
        color: "#0d9488",
        title: { tr: "Holosen · Kuzeygrippiyen", en: "Holocene · Northgrippian", ru: "Голоцен · Северогриппианский ярус" }
      },
      {
        id: "geo-meghalayan",
        startYear: -2200,
        endYear: 2030,
        color: "#047857",
        title: { tr: "Holosen · Megalayen", en: "Holocene · Meghalayan", ru: "Голоцен · Мегхалайский ярус" }
      }
    ]
  }
];
