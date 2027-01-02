// =========================================================================
// 1. KANONİK VERİ: TARIM DEVRİMİ + SÜMERLERDEN GÜNÜMÜZE TÜM MEDENİYETLER
// =========================================================================
const DATA_REVISION = "rev-2027-01-02-v28-dedup-atrahasis";

const CATEGORIES = [
  { id: "mezopotamya", label: "Mezopotamya & Yakın Doğu",     short: "Mezopotamya",      cssVar: "--chart-1", fallback: "#3b82f6", lane: -2.5 },
  { id: "afrika",      label: "Mısır & Afrika",               short: "Mısır & Afrika",   cssVar: "--chart-2", fallback: "#10b981", lane: -1.5 },
  { id: "avrupa",      label: "Anadolu, Akdeniz & Avrupa",    short: "Anadolu & Avrupa", cssVar: "--chart-3", fallback: "#f59e0b", lane: -0.5 },
  { id: "asya_bati",   label: "İran, Orta Asya & Türk-İslam", short: "İran & Türk-İslam", cssVar: "--chart-4", fallback: "#8b5cf6", lane: 0.5 },
  { id: "asya_dogu",   label: "Hindistan & Doğu Asya",        short: "Hint & Doğu Asya", cssVar: "--chart-5", fallback: "#ef4444", lane: 1.5 },
  { id: "amerika",     label: "Amerika Kıtası",               short: "Amerika",          cssVar: "--chart-6", fallback: "#06b6d4", lane: 2.5 }
];

const CANONICAL_CONFIG = {
  startYear: -7000000,  // İlk homininler — Sahelanthropus tchadensis (MÖ ~7.000.000)
  endYear: 2030,        // Günümüz + yakın gelecek
  cmPerYear: 1.0,       // Birebir sabit orantılı ölçek: 1 cm = 1 yıl (toplam 70,02 km)
  rowLengthCm: 420000,  // Düz satır 420.000 cm (son düz satır MÖ 328.319 – MS 2030 kesintisiz soldan sağa!)
  bendRadiusCm: 18000,  // Doğrular arası ferah mesafe (satır aralığı 36.000 cm)
  customBendYears: []
};


let CANONICAL_EVENTS = [];

// =========================================================================
// 2. FİZİKSEL ÖLÇEK VE TARİH MATEMATİĞİ
// =========================================================================
const PX_PER_CM = 96 / 2.54;
const MONTHS_TR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const MONTHS_SHORT_TR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_RU = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

const I18N = {
  tr: {
    appTitle: "Tarih Doğrusu", addNote: "Not Ekle", addNoteShort: "+ Not", mapBtn: "Harita", measureBtn: "Ölçüm", recordsBtn: "Kayıtlar", fullscreenBtn: "Tam Ekran", exitBtn: "Çık", closeBtn: "Kapat",
    allRecordsTab: "Tüm Kayıtlar", detailTab: "Seçili Detay",
    mapRangeCiv: "Medeniyet Dönemi", mapRangeAll: "Tüm Tarih", mapRangePrehistory: "🦴 Hominin & Göç", mapRangeFigure: "🧭 Yaşam Rotası", mapPrehistoryCaption: "İlk hominin fosilleri, Afrika'dan çıkış göçleri, mağara sanatı ve erken eşitlikçi yerleşimler", mapFigureCaption: "Doğumdan ölüme coğrafi hareket rotası, eserler ve dönüm noktaları", mapDefaultCaption: "Zaman kaydırıcısı ile herhangi bir yıldaki sınırları inceleyin.", mapReturnFocus: "Dönemine Dön", mapLegendFocus: "Seçili medeniyet hakimiyet alanı", mapLegendOther: "Aynı yıldaki diğer medeniyetler", mapJumpTimeline: "Doğruda Bu Yıla Git", mapTitle: "Tarihsel Dünya Haritası", mapSpeed: "Hız", yearsPerSecUnit: "yıl/sn",
    mapYearEventsTitle: "Dönemin Eser & Olayları",
    searchPlaceholder: "Tarih, medeniyet, figür, eser veya savaş ara (ör. Kropotkin, Sümer, 1453)...",
    listSearchPlaceholder: "Medeniyet, figür, dönüşüm, tarih veya not ara...",
    noMatch: "Eşleşen kayıt bulunamadı.", jumpToDate: "Tarihe Git", enterCivTimeline: "Medeniyet Doğrusuna Gir", enterFigureTimeline: "Yaşam Doğrusuna Gir", viewLifeRouteMap: "Haritada Yolculuğunu Gör",
    allLabel: "Tümü", hideLabel: "Gizle", onlyLabel: "Sadece", onLabel: "Açık", offLabel: "Kapalı", present: "Günümüz", totalLabel: "Toplam",
    civsShort: "Medeniyetler", civSingular: "Medeniyet", focusPrefix: "Doğru", singleShort: "Tekil",
    civsMenuTitle: "Medeniyetler & Kategoriler", singleCivPickerTitle: "Tekil Medeniyet Seç veya Doğrusuna Gir", clearSingle: "Tekili Kapat",
    civSearchPlaceholder: "Medeniyet ara (ör. Osmanlı, Roma, Sümer, Fransa)...", timelineBtnShort: "Doğrusu",
    figuresShort: "Figürler", figureSingular: "Tarihi Figür", figuresMenuTitle: "Tarihi Figürler & Kimlik Grupları", figurePickerTitle: "Kişi Seç, Yaşam Doğrusuna Gir veya Rotasını İzle", figureSearchPlaceholder: "Kişi ara (ör. Kropotkin, Marx, Atatürk, Tolstoy)...", routeBtnShort: "Rota", lifeMilestonesTitle: "Yaşam Durakları (Doğum, Eserler, Eylemler & Ölüm)",
    milestoneKinds: { birth: "Doğum", work: "Eser / Yazı", action: "Eylem / Dönüm Noktası", exile: "Sürgün / Hapis", death: "Ölüm" },
    warsShort: "Savaşlar", worksShort: "Eserler", worksMenuTitle: "Yazılı Eser Grupları",
    uprisingsShort: "İsyan & Devrim", uprisingsMenuTitle: "Halk Mücadeleleri & Alt Gruplar", religionsShort: "Din & İnanç", prehistoryShort: "Tarih Öncesi", eventsShort: "Olaylar", eventShort: "Olay",
    periodsLabel: "Dönemler", periodsCountUnit: "dönem", civPeriodSuffix: "Dönemi", backToWorld: "Ana Doğruya Dön", viewOnMap: "Haritada Gör",
    beliefSchemaBtn: "İnanç / İdeoloji Şeması",
    beliefTypePantheon: "Panteon & Mitoloji", beliefTypeReligion: "Din Sistemi", beliefTypePhilosophy: "Felsefe & Gelenek", beliefTypeIdeology: "Devlet İdeolojisi",
    wikiLinkLabel: "Wikipedia (EN)", wikiFlagLabel: "Bayrak · Wikipedia", wikiEmblemLabel: "Arma / Sembol · Wikipedia", wikiImageLabel: "Temsili Görsel · Wikipedia",
    wikiHoverOpen: "↗ Wikipedia (EN) makalesini yeni sekmede açmak için tıklayın",
    wikiHoverHint: "W Wikipedia (EN) bağlantısı için W ↗ rozetine veya karta tıklayın",
    selectPrompt: "Detaylarını görmek için doğru üzerindeki bir şeride veya karta tıklayın.",
    singleBattle: "Tekil Muharebe (Battle)", ongoingWar: "Süregelen Savaş (War)", battleShort: "Muharebe", warPeriodShort: "Savaş Dönemi",
    isolatedOn: "Tekil Görünüm: Açık", isolateOnly: "Sadece Bunu Göster", transitionTitle: "Tarihsel Geçiş / Dönüşüm",
    datePosLabel: "Tarih Konumu", foundingPosLabel: "Kuruluş Konumu", spanLenLabel: "Ömür / Şerit Uzunluğu", fromStartLabel: "Başlangıçtan Fark",
    noNote: "Henüz not eklenmedi.", goStart: "Başlangıca Git", goEnd: "Bitişe Git", dayBtn: "Gün", editBtn: "Düzenle", prevBtn: "Önceki", nextBtn: "Sonraki",
    sumerShortBtn: "🏛 Medeniyetler", fit7mBtn: "👣 7M Tümü", homininShortBtn: "🦴 Hominin",
    measurePromptStart: "Ölçüm modu: Doğru üzerinde başlangıç noktasını tıklayın.", measureStartLabel: "Başlangıç", measurePromptEnd: "Bitiş noktasını tıklayın.",
    yearUnitShort: "yıl", monthUnitShort: "ay", dayUnitShort: "gün",
    lodDayAll: "Gün ölçeği (tüm günler)", lodDay2: "Gün ölçeği (2 günde bir)", lodDay5: "Gün ölçeği (5 günde bir)", lodMonthDay: "Ay & Gün çizgileri", lodMonth: "Ay ölçeği", lodYear: "Yıl ölçeği", lodDecade: "On yıl ölçeği", lodCentury: "Yüzyıl ölçeği", lodMillennium: "Binyıl ölçeği", lod10k: "Onbinyıl ölçeği", lod100k: "Yüzbinyıl ölçeği", lodMillion: "Milyon yıl ölçeği",
    capitalCity: "Başkent", majorCity: "Önemli Kent", activeCivsShort: "aktif medeniyet", clickToFocus: "Odaklanmak için tıklayın",
    sameYearLabel: "Aynı yılda", noOtherCivs: "Bu yılda başka kayıtlı medeniyet yok.",
    statusTransformed: "Dönüştü (A → B)", statusCollapsed: "Yıkıldı / Sona Erdi", statusOngoing: "Devam Ediyor", statusMilestone: "Dönüm Noktası",
    beliefViewGraph: "🕸 İlişkisel Şema (SVG)", beliefViewCards: "▦ Katmanlı Kartlar", beliefSelectNodeHint: "Detayını ve bağlantılarını görmek için bir düğüme tıklayın veya üzerine gelin.",
    eraMinimapLabel: "Çağlar", eraHominins: "Homininler", eraPaleolithic: "Paleolitik", eraNeolithic: "Neolitik", eraBronze: "Tunç & Sümer", eraClassical: "Antik Çağ", eraMedieval: "Orta Çağ", eraEarlyMod: "Erken Modern", eraModern: "Modern",
    notesSyncTitle: "Kişisel Notlar (Cihazlar Arası Taşınabilir)", shareNotesLinkBtn: "🔗 Notlarla Paylaşım Linki", exportMyNotesBtn: "💾 Yalnızca Notlarım (JSON)", importMyNotesBtn: "📂 Not Yükle", syncLocalFileBtn: "📁 Yerel Dosya Senkronu",
    shareLinkCopied: "Kişisel notlarınızı içeren paylaşım bağlantısı panoya kopyalandı! Bu linki herhangi bir cihazda açtığınızda notlarınız otomatik yüklenir.",
    noCustomNotesYet: "Henüz özel eklenmiş veya düzenlenmiş kişisel notunuz yok.",
    geocodedBadge: "Gerçek Konum", evidenceDirect: "Doğrudan Arkeolojik / Arşiv Kanıtı", evidenceDebated: "Aktif Bilimsel Tartışma", evidenceRevised: "Modern Antropolojide Güncellendi", evidenceSourcesLabel: "Hakemli Kaynaklar", uprisingGroups: { kole_koylu: "Köle, Köylü & Sömürge Karşıtı", isci_emek: "İşçi, Kadın & Ekoloji", komunal: "Komünal & Eşitlikçi Özyönetim", siyasi_devrim: "Siyasi & Ulusal Devrimler" },
    readTextBtn: "📖 Metni Oku", openFullReaderBtn: "Tam Metni Okuyucuda Aç", primaryTextsTitle: "Okunabilir Antik Metinler", otherPrimaryTexts: "Diğer Antik Metinler",
    textReaderSearchPh: "Metin içinde ara (örn. PT 273, Punt, Sneferu, Osiris)...", textReaderTocLabel: "Bölümler", textReaderClearSearch: "Temizle", textReaderMatchCount: "bölüm eşleşti", textReaderNoMatch: "Aramanızla eşleşen satır bulunamadı.",
    mapBasemapAtlas: "🗺 Atlas", mapBasemapSatellite: "🛰 Uydu", mapModernLabelsBtn: "📍 Bugünkü Yerler", modernLocationLabel: "Bugün",
    modalAddTitle: "Yeni Tarih / Medeniyet Ekle", modalEditTitle: "Medeniyet / Tarih Notunu Düzenle",
    lblTitle: "Başlık / Medeniyet Adı", phTitle: "Örn. Sümer Medeniyeti",
    lblStartYear: "Başlangıç Yılı (MÖ -)", lblMonthOpt: "Ay (ops.)", lblDayOpt: "Gün (ops.)",
    lblAddEndDate: "Bitiş / Yıkılış tarihi ekle (dönem şeridi olarak çiz)", lblEndYear: "Bitiş Yılı", lblMonth: "Ay", lblDay: "Gün",
    lblRegionCat: "Bölge / Kategori", lblStatus: "Sonuç Durumu",
    optTransformed: "Dönüştü (A yıkıldı → B kuruldu)", optCollapsed: "Yıkıldı / Sona Erdi", optOngoing: "Devam Ediyor", optMilestone: "Tekil Dönüm Noktası",
    lblRecordType: "Kayıt Türü", recCiv: "Medeniyet / Tarih", recBattle: "⚔ Tekil Muharebe (Battle)", recWar: "⚔ Süregelen Savaş (War)", recWork: "📜 Yazılı Eser (Work)", recUprising: "✊ İsyan / Devrim / Halk Mücadelesi", recReligion: "☯ Din / Peygamber / Dinsel Hareket", recPrehistory: "🦴 Tarih Öncesi", recFigure: "👤 Tarihi Figür",
    lblWikiLink: "Wikipedia Linki", lblTransitionOpt: "Dönüşüm / Geçiş Özeti (opsiyonel)", phTransition: "Örn. Osmanlı yıkıldı → Türkiye Cumhuriyeti kuruldu",
    lblNotes: "Notlar", phNotes: "Bu medeniyet veya tarihle ilgili detaylı notlarınız...",
    deleteBtn: "Sil", cancelBtn: "İptal", saveBtn: "Kaydet", applyBtn: "Uygula",
    settingsModalTitle: "Ölçek, S-Kıvrım & Kişisel Not Senkronu",
    lblCmPerYear: "Sabit Ölçek (Her yıl kaç cm?)", cmPerYearUnit: "cm / yıl",
    lblRowLength: "Düz Satır Uzunluğu (cm)", lblBendRadius: "Satır Arası Kıvrım Yarıçapı (cm)",
    lblCustomBends: "Özel Büküm Yılları (opsiyonel, virgülle ayırın)", phCustomBends: "Boş bırakırsanız eşit aralıklarla bükülür",
    btnExportFullJson: "Tam JSON İndir", btnImportFullJson: "Tam JSON İçe Aktar", btnDownloadHtml: "HTML İndir",
    alertEndAfterStart: "Bitiş yılı başlangıç yılından büyük olmalıdır.", alertInvalidNoteJson: "Geçerli bir not JSON dosyası seçin.", alertInvalidJson: "Geçerli bir JSON dosyası seçin.",
    fbRecordsCount: "kayıt", fbSavedLocal: "✔ Kişisel notlar yerel dosyaya kaydedildi", fbImportedNotes: "kişisel not başarıyla içe aktarıldı.",
    fbDownloadCopied: "indirme başlatıldı ve panoya kopyalandı", fbDownloadTriggered: "indirme tetiklendi",
    lblJsonData: "JSON verisi", lblMyNotesJson: "Kişisel notlar (JSON)", lblHtmlFile: "HTML dosyası",
    eraMinimapTooltip: "1 cm = 1 yıl ölçekli canlı konum",
    cats: {
      mezopotamya: ["Mezopotamya & Yakın Doğu", "Mezopotamya"],
      afrika: ["Mısır & Afrika", "Mısır & Afrika"],
      avrupa: ["Anadolu, Akdeniz & Avrupa", "Anadolu & Avrupa"],
      asya_bati: ["İran, Orta Asya & Türk-İslam", "İran & Türk-İslam"],
      asya_dogu: ["Hindistan & Doğu Asya", "Hint & Doğu Asya"],
      amerika: ["Amerika Kıtası", "Amerika"]
    },
    workGroups: { edebi: "Edebi", felsefi: "Felsefi", bilimsel: "Bilimsel", dinsel: "Dinsel", kayit: "Kayıt", tarih: "Tarih" },
    workGroupDescs: {
      edebi: "Destan, şiir, roman, tiyatro",
      felsefi: "Antik ve modern filozoflar, düşünce",
      bilimsel: "Matematik, astronomi, tıp, doğa",
      dinsel: "Kutsal metinler, teoloji, ayinler",
      kayit: "Kil tabletler, yasalar, ticaret, arşiv",
      tarih: "Vakayinameler, kronikler, tarih yazımı"
    }
  },
  en: {
    appTitle: "Timeline of History", addNote: "Add Note", addNoteShort: "+ Note", mapBtn: "Map", measureBtn: "Measure", recordsBtn: "Records", fullscreenBtn: "Fullscreen", exitBtn: "Exit", closeBtn: "Close",
    allRecordsTab: "All Records", detailTab: "Details",
    mapRangeCiv: "Civ Era", mapRangeAll: "All History", mapRangePrehistory: "🦴 Hominins & Routes", mapRangeFigure: "🧭 Life Journey", mapPrehistoryCaption: "Early hominin fossils, Out-of-Africa dispersals, cave art & early egalitarian settlements", mapFigureCaption: "Geographic life movement route from birth to death, writings & key deeds", mapDefaultCaption: "Use the time slider to inspect territorial borders in any year.", mapReturnFocus: "Back to Era", mapLegendFocus: "Selected civilization territory", mapLegendOther: "Other contemporary civilizations", mapJumpTimeline: "Go to Year on Line", mapTitle: "Historical World Map", mapSpeed: "Speed", yearsPerSecUnit: "yr/s",
    mapYearEventsTitle: "Works & Events of Era",
    searchPlaceholder: "Search date, civilization, figure, work, or war (e.g. Kropotkin, Sumer, 1453)...",
    listSearchPlaceholder: "Search civilization, figure, transition, date, or note...",
    noMatch: "No matching records found.", jumpToDate: "Jump to Date", enterCivTimeline: "Enter Civilization Timeline", enterFigureTimeline: "Enter Life Timeline", viewLifeRouteMap: "View Life Route on Map",
    allLabel: "All", hideLabel: "Hide", onlyLabel: "Only", onLabel: "On", offLabel: "Off", present: "Present", totalLabel: "Total",
    civsShort: "Civilizations", civSingular: "Civ", focusPrefix: "Line", singleShort: "Single",
    civsMenuTitle: "Civilizations & Regions", singleCivPickerTitle: "Pick Single Civilization or Deep-Dive", clearSingle: "Clear Single",
    civSearchPlaceholder: "Search civilization (e.g. Ottoman, Rome, Sumer, France)...", timelineBtnShort: "Timeline",
    figuresShort: "Figures", figureSingular: "Historical Figure", figuresMenuTitle: "Historical Figures & Identity Groups", figurePickerTitle: "Pick Figure, Enter Life Line, or Trace Map Route", figureSearchPlaceholder: "Search figure (e.g. Kropotkin, Marx, Atatürk, Tolstoy)...", routeBtnShort: "Route", lifeMilestonesTitle: "Life Milestones (Birth, Writings, Deeds & Death)",
    milestoneKinds: { birth: "Birth", work: "Work / Writing", action: "Deed / Turning Point", exile: "Exile / Prison", death: "Death" },
    warsShort: "Wars", worksShort: "Works", worksMenuTitle: "Written Work Groups",
    uprisingsShort: "Uprisings & Revolutions", uprisingsMenuTitle: "Peoples' Struggles & Sub-Groups", religionsShort: "Religions", prehistoryShort: "Prehistory", eventsShort: "Events", eventShort: "Event",
    periodsLabel: "Periods", periodsCountUnit: "periods", civPeriodSuffix: "Era", backToWorld: "Back to World Line", viewOnMap: "View on Map",
    beliefSchemaBtn: "Belief / Ideology Diagram",
    beliefTypePantheon: "Pantheon & Mythology", beliefTypeReligion: "Religious System", beliefTypePhilosophy: "Philosophy & Tradition", beliefTypeIdeology: "State Ideology",
    wikiLinkLabel: "Wikipedia (EN)", wikiFlagLabel: "Flag · Wikipedia", wikiEmblemLabel: "Emblem · Wikipedia", wikiImageLabel: "Image · Wikipedia",
    wikiHoverOpen: "↗ Click to open Wikipedia (EN) article in new tab",
    wikiHoverHint: "W Click W ↗ badge or card for Wikipedia (EN)",
    selectPrompt: "Click a ribbon or card on the timeline to view details.",
    singleBattle: "Single Battle", ongoingWar: "Ongoing War", battleShort: "Battle", warPeriodShort: "War Period",
    isolatedOn: "Single View: On", isolateOnly: "Show Only This", transitionTitle: "Historical Transition",
    datePosLabel: "Timeline Position", foundingPosLabel: "Founding Position", spanLenLabel: "Lifespan / Ribbon Length", fromStartLabel: "From Start",
    noNote: "No notes yet.", goStart: "Go to Start", goEnd: "Go to End", dayBtn: "Day", editBtn: "Edit", prevBtn: "Prev", nextBtn: "Next",
    sumerShortBtn: "🏛 Civilizations", fit7mBtn: "👣 All 7M", homininShortBtn: "🦴 Hominins",
    measurePromptStart: "Measure mode: Click a starting point on the timeline.", measureStartLabel: "Start", measurePromptEnd: "Click an end point.",
    yearUnitShort: "yr", monthUnitShort: "mo", dayUnitShort: "d",
    lodDayAll: "Day scale (every day)", lodDay2: "Day scale (every 2 days)", lodDay5: "Day scale (every 5 days)", lodMonthDay: "Month & Day ticks", lodMonth: "Month scale", lodYear: "Year scale", lodDecade: "Decade scale", lodCentury: "Century scale", lodMillennium: "Millennium scale", lod10k: "10,000-year scale", lod100k: "100,000-year scale", lodMillion: "Million-year scale",
    capitalCity: "Capital", majorCity: "Major City", activeCivsShort: "active civilizations", clickToFocus: "Click to focus",
    sameYearLabel: "Same year", noOtherCivs: "No other recorded civilizations in this year.",
    statusTransformed: "Transformed (A → B)", statusCollapsed: "Collapsed / Ended", statusOngoing: "Ongoing", statusMilestone: "Milestone",
    beliefViewGraph: "🕸 Relational Graph (SVG)", beliefViewCards: "▦ Layered Cards", beliefSelectNodeHint: "Click or hover any node to inspect its role and connections.",
    eraMinimapLabel: "Eras", eraHominins: "Hominins", eraPaleolithic: "Paleolithic", eraNeolithic: "Neolithic", eraBronze: "Bronze & Sumer", eraClassical: "Classical", eraMedieval: "Medieval", eraEarlyMod: "Early Modern", eraModern: "Modern",
    notesSyncTitle: "Personal Notes (Portable Cross-Device Sync)", shareNotesLinkBtn: "🔗 Share Link with Notes", exportMyNotesBtn: "💾 Export My Notes", importMyNotesBtn: "📂 Import Notes", syncLocalFileBtn: "📁 Sync Local File",
    shareLinkCopied: "Shareable URL containing your personal notes was copied to clipboard! Open it on any device to restore your notes.",
    noCustomNotesYet: "You have no custom added or edited notes yet.",
    geocodedBadge: "Exact Site", evidenceDirect: "Direct Archaeological / Archival Evidence", evidenceDebated: "Active Scientific Debate", evidenceRevised: "Updated in Modern Anthropology", evidenceSourcesLabel: "Peer-Reviewed Sources", uprisingGroups: { kole_koylu: "Slave, Peasant & Anti-Colonial", isci_emek: "Labor, Women's & Ecological", komunal: "Communal & Egalitarian Self-Rule", siyasi_devrim: "Political & National Revolutions" },
    readTextBtn: "📖 Read Text", openFullReaderBtn: "Open Full Text Reader", primaryTextsTitle: "Readable Ancient Texts", otherPrimaryTexts: "Other Ancient Texts",
    textReaderSearchPh: "Search inside text (e.g. PT 273, Punt, Sneferu, Osiris)...", textReaderTocLabel: "Sections", textReaderClearSearch: "Clear", textReaderMatchCount: "matching sections", textReaderNoMatch: "No lines matched your search.",
    mapBasemapAtlas: "🗺 Atlas", mapBasemapSatellite: "🛰 Satellite", mapModernLabelsBtn: "📍 Modern Places", modernLocationLabel: "Today",
    modalAddTitle: "Add New Date / Civilization", modalEditTitle: "Edit Civilization / Historical Note",
    lblTitle: "Title / Civilization Name", phTitle: "e.g. Sumerian Civilization",
    lblStartYear: "Start Year (BC = -)", lblMonthOpt: "Month (opt.)", lblDayOpt: "Day (opt.)",
    lblAddEndDate: "Add end / collapse date (draw as duration ribbon)", lblEndYear: "End Year", lblMonth: "Month", lblDay: "Day",
    lblRegionCat: "Region / Category", lblStatus: "Outcome Status",
    optTransformed: "Transformed (A ended → B founded)", optCollapsed: "Collapsed / Ended", optOngoing: "Ongoing", optMilestone: "Single Milestone",
    lblRecordType: "Record Type", recCiv: "Civilization / History", recBattle: "⚔ Single Battle", recWar: "⚔ Ongoing War", recWork: "📜 Written Work", recUprising: "✊ Uprising / Revolution", recReligion: "☯ Religion / Prophet / Movement", recPrehistory: "🦴 Prehistory", recFigure: "👤 Historical Figure",
    lblWikiLink: "Wikipedia Link", lblTransitionOpt: "Transition / Transformation Summary (optional)", phTransition: "e.g. Ottoman Empire ended → Republic of Turkey founded",
    lblNotes: "Notes", phNotes: "Your detailed notes about this civilization or date...",
    deleteBtn: "Delete", cancelBtn: "Cancel", saveBtn: "Save", applyBtn: "Apply",
    settingsModalTitle: "Scale, S-Curve & Personal Note Sync",
    lblCmPerYear: "Fixed Scale (cm per year)", cmPerYearUnit: "cm / yr",
    lblRowLength: "Straight Row Length (cm)", lblBendRadius: "Row Bend Radius (cm)",
    lblCustomBends: "Custom Bend Years (optional, comma-separated)", phCustomBends: "Leave blank for equal-length rows",
    btnExportFullJson: "Download Full JSON", btnImportFullJson: "Import Full JSON", btnDownloadHtml: "Download HTML",
    alertEndAfterStart: "End year must be greater than start year.", alertInvalidNoteJson: "Please select a valid notes JSON file.", alertInvalidJson: "Please select a valid JSON file.",
    fbRecordsCount: "records", fbSavedLocal: "✔ Personal notes saved to local file", fbImportedNotes: "personal note(s) imported successfully.",
    fbDownloadCopied: "download started and copied to clipboard", fbDownloadTriggered: "download triggered",
    lblJsonData: "JSON data", lblMyNotesJson: "Personal notes (JSON)", lblHtmlFile: "HTML file",
    eraMinimapTooltip: "Live position on 1 cm = 1 yr scale",
    cats: {
      mezopotamya: ["Mesopotamia & Near East", "Mesopotamia"],
      afrika: ["Egypt & Africa", "Egypt & Africa"],
      avrupa: ["Anatolia, Mediterranean & Europe", "Anatolia & Europe"],
      asya_bati: ["Persia, Central Asia & Turkic-Islamic", "Persia & Turkic"],
      asya_dogu: ["India & East Asia", "India & East Asia"],
      amerika: ["The Americas", "Americas"]
    },
    workGroups: { edebi: "Literary", felsefi: "Philosophical", bilimsel: "Scientific", dinsel: "Religious", kayit: "Records", tarih: "History" },
    workGroupDescs: {
      edebi: "Epics, poetry, novels, drama",
      felsefi: "Ancient & modern philosophers, thought",
      bilimsel: "Mathematics, astronomy, medicine, nature",
      dinsel: "Sacred texts, theology, rituals",
      kayit: "Clay tablets, laws, trade, archives",
      tarih: "Chronicles, annals, historiography"
    }
  },
  ru: {
    appTitle: "Линия Истории", addNote: "Добавить", addNoteShort: "+ Заметка", mapBtn: "Карта", measureBtn: "Замер", recordsBtn: "Записи", fullscreenBtn: "Полный экран", exitBtn: "Выход", closeBtn: "Закрыть",
    allRecordsTab: "Все записи", detailTab: "Детали",
    mapRangeCiv: "Эпоха цив.", mapRangeAll: "Вся история", mapRangePrehistory: "🦴 Гоминины и пути", mapRangeFigure: "🧭 Путь жизни", mapPrehistoryCaption: "Ископаемые гоминины, пути расселения из Африки, пещерная живопись и ранние эгалитарные поселения", mapFigureCaption: "Географический маршрут жизни от рождения до смерти, труды и события", mapDefaultCaption: "Используйте ползунок времени, чтобы увидеть границы в любой год.", mapReturnFocus: "К эпохе", mapLegendFocus: "Территория выбранной цивилизации", mapLegendOther: "Другие цивилизации того же года", mapJumpTimeline: "К году на линии", mapTitle: "Историческая карта мира", mapSpeed: "Скорость", yearsPerSecUnit: "л./с",
    mapYearEventsTitle: "Труды и события эпохи",
    searchPlaceholder: "Поиск даты, цивилизации, деятеля, труда или войны (напр. Кропоткин, 1453)...",
    listSearchPlaceholder: "Поиск цивилизации, деятеля, даты или заметки...",
    noMatch: "Совпадений не найдено.", jumpToDate: "Перейти к дате", enterCivTimeline: "Войти в линию цивилизации", enterFigureTimeline: "Линия жизни деятеля", viewLifeRouteMap: "Маршрут жизни на карте",
    allLabel: "Все", hideLabel: "Скрыть", onlyLabel: "Только", onLabel: "Вкл", offLabel: "Выкл", present: "Наши дни", totalLabel: "Всего",
    civsShort: "Цивилизации", civSingular: "Цив.", focusPrefix: "Линия", singleShort: "Одна",
    civsMenuTitle: "Цивилизации и регионы", singleCivPickerTitle: "Выбрать цивилизацию или её линию", clearSingle: "Сбросить",
    civSearchPlaceholder: "Поиск цивилизации (напр. Рим, Шумер, СССР, Франция)...", timelineBtnShort: "Линия",
    figuresShort: "Деятели", figureSingular: "Исторический деятель", figuresMenuTitle: "Исторические деятели и группы", figurePickerTitle: "Выбрать деятеля, линию жизни или маршрут на карте", figureSearchPlaceholder: "Поиск деятеля (напр. Кропоткин, Маркс, Толстой, Пушкин)...", routeBtnShort: "Путь", lifeMilestonesTitle: "Вехи жизни (рождение, труды, деяния и смерть)",
    milestoneKinds: { birth: "Рождение", work: "Труд / Книга", action: "Деяние / Веха", exile: "Ссылка / Тюрьма", death: "Смерть" },
    warsShort: "Войны", worksShort: "Труды", worksMenuTitle: "Группы письменных трудов",
    uprisingsShort: "Восстания и революции", uprisingsMenuTitle: "Народные движения и подгруппы", religionsShort: "Религии", prehistoryShort: "Предыстория", eventsShort: "События", eventShort: "Событие",
    periodsLabel: "Периоды", periodsCountUnit: "пер.", civPeriodSuffix: "Эпоха", backToWorld: "К мировой линии", viewOnMap: "На карте",
    beliefSchemaBtn: "Схема веры / идеологии",
    beliefTypePantheon: "Пантеон и мифология", beliefTypeReligion: "Религиозная система", beliefTypePhilosophy: "Философия и традиция", beliefTypeIdeology: "Идеология",
    wikiLinkLabel: "Википедия (RU)", wikiFlagLabel: "Флаг · Википедия", wikiEmblemLabel: "Герб · Википедия", wikiImageLabel: "Изображение · Википедия",
    wikiHoverOpen: "↗ Нажмите, чтобы открыть статью в Википедии (RU)",
    wikiHoverHint: "W Нажмите значок W ↗ или карточку для Википедии (RU)",
    selectPrompt: "Нажмите на полосу или карточку на линии, чтобы увидеть подробности.",
    singleBattle: "Отдельное сражение", ongoingWar: "Продолжительная война", battleShort: "Битва", warPeriodShort: "Война",
    isolatedOn: "Одиночный вид: Вкл", isolateOnly: "Показать только это", transitionTitle: "Исторический переход",
    datePosLabel: "Позиция на линии", foundingPosLabel: "Позиция основания", spanLenLabel: "Длительность / Длина", fromStartLabel: "От начала",
    noNote: "Заметок пока нет.", goStart: "К началу", goEnd: "К концу", dayBtn: "День", editBtn: "Править", prevBtn: "Пред.", nextBtn: "След.",
    sumerShortBtn: "🏛 Цивилизации", fit7mBtn: "👣 Все 7М", homininShortBtn: "🦴 Гоминины",
    measurePromptStart: "Режим замера: выберите начальную точку на линии.", measureStartLabel: "Начало", measurePromptEnd: "Выберите конечную точку.",
    yearUnitShort: "г.", monthUnitShort: "мес.", dayUnitShort: "дн.",
    lodDayAll: "Шкала дней (все дни)", lodDay2: "Шкала дней (каждые 2 дня)", lodDay5: "Шкала дней (каждые 5 дней)", lodMonthDay: "Месяцы и дни", lodMonth: "Шкала месяцев", lodYear: "Шкала лет", lodDecade: "Шкала десятилетий", lodCentury: "Шкала веков", lodMillennium: "Шкала тысячелетий", lod10k: "Шкала 10 тыс. лет", lod100k: "Шкала 100 тыс. лет", lodMillion: "Шкала миллионов лет",
    capitalCity: "Столица", majorCity: "Крупный город", activeCivsShort: "активных цивилизаций", clickToFocus: "Нажмите для фокуса",
    sameYearLabel: "В тот же год", noOtherCivs: "Других записанных цивилизаций в этом году нет.",
    statusTransformed: "Преобразована (A → B)", statusCollapsed: "Пала / Завершилась", statusOngoing: "Продолжается", statusMilestone: "Веха",
    beliefViewGraph: "🕸 Граф связей (SVG)", beliefViewCards: "▦ Карточки", beliefSelectNodeHint: "Нажмите или наведите на узел, чтобы увидеть его роль и связи.",
    eraMinimapLabel: "Эпохи", eraHominins: "Гоминины", eraPaleolithic: "Палеолит", eraNeolithic: "Неолит", eraBronze: "Бронза и Шумер", eraClassical: "Античность", eraMedieval: "Средневековье", eraEarlyMod: "Новое время", eraModern: "Современность",
    notesSyncTitle: "Личные заметки (синхронизация между устройствами)", shareNotesLinkBtn: "🔗 Ссылка с заметками", exportMyNotesBtn: "💾 Экспорт заметок", importMyNotesBtn: "📂 Импорт заметок", syncLocalFileBtn: "📁 Синхр. с файлом",
    shareLinkCopied: "Ссылка с вашими личными заметками скопирована! Откройте её на любом устройстве для восстановления.",
    noCustomNotesYet: "У вас пока нет добавленных или изменённых личных заметок.",
    geocodedBadge: "Точное место", evidenceDirect: "Прямое археологическое / архивное свидетельство", evidenceDebated: "Активная научная дискуссия", evidenceRevised: "Обновлено современной антропологией", evidenceSourcesLabel: "Научные источники", uprisingGroups: { kole_koylu: "Восстания рабов, крестьян и колоний", isci_emek: "Рабочие, женские и эко-движения", komunal: "Коммуны и эгалитарное самоуправление", siyasi_devrim: "Политические и нац. революции" },
    readTextBtn: "📖 Читать текст", openFullReaderBtn: "Открыть полный текст", primaryTextsTitle: "Древние тексты для чтения", otherPrimaryTexts: "Другие древние тексты",
    textReaderSearchPh: "Поиск в тексте (напр. PT 273, Пунт, Снофру, Осирис)...", textReaderTocLabel: "Разделы", textReaderClearSearch: "Сбросить", textReaderMatchCount: "совп. разделов", textReaderNoMatch: "Строки по вашему запросу не найдены.",
    mapBasemapAtlas: "🗺 Атлас", mapBasemapSatellite: "🛰 Спутник", mapModernLabelsBtn: "📍 Совр. места", modernLocationLabel: "Сегодня",
    modalAddTitle: "Добавить дату / цивилизацию", modalEditTitle: "Редактировать запись",
    lblTitle: "Название / Цивилизация", phTitle: "Напр. Шумерская цивилизация",
    lblStartYear: "Год начала (до н.э. = -)", lblMonthOpt: "Месяц (опц.)", lblDayOpt: "День (опц.)",
    lblAddEndDate: "Добавить дату окончания (показать полосой)", lblEndYear: "Год окончания", lblMonth: "Месяц", lblDay: "День",
    lblRegionCat: "Регион / Категория", lblStatus: "Итог / Статус",
    optTransformed: "Преобразована (A пала → B основана)", optCollapsed: "Пала / Завершилась", optOngoing: "Продолжается", optMilestone: "Отдельная веха",
    lblRecordType: "Тип записи", recCiv: "Цивилизация / История", recBattle: "⚔ Отдельное сражение", recWar: "⚔ Продолжительная война", recWork: "📜 Письменный труд", recUprising: "✊ Восстание / Революция", recReligion: "☯ Религия / Пророк / Движение", recPrehistory: "🦴 Предыстория", recFigure: "👤 Исторический деятель",
    lblWikiLink: "Ссылка на Википедию", lblTransitionOpt: "Исторический переход (опционально)", phTransition: "Напр. Османская империя пала → основана Турецкая Республика",
    lblNotes: "Заметки", phNotes: "Ваши подробные заметки об этой цивилизации или дате...",
    deleteBtn: "Удалить", cancelBtn: "Отмена", saveBtn: "Сохранить", applyBtn: "Применить",
    settingsModalTitle: "Масштаб, S-изгиб и синхронизация заметок",
    lblCmPerYear: "Фиксированный масштаб (см в год)", cmPerYearUnit: "см / год",
    lblRowLength: "Длина прямой строки (см)", lblBendRadius: "Радиус изгиба между строками (см)",
    lblCustomBends: "Особые годы изгиба (через запятую, опц.)", phCustomBends: "Оставьте пустым для равных строк",
    btnExportFullJson: "Скачать полный JSON", btnImportFullJson: "Импорт полного JSON", btnDownloadHtml: "Скачать HTML",
    alertEndAfterStart: "Год окончания должен быть больше года начала.", alertInvalidNoteJson: "Выберите корректный JSON-файл заметок.", alertInvalidJson: "Выберите корректный JSON-файл.",
    fbRecordsCount: "записей", fbSavedLocal: "✔ Личные заметки сохранены в локальный файл", fbImportedNotes: "личных заметок успешно импортировано.",
    fbDownloadCopied: "загрузка начата и скопировано в буфер", fbDownloadTriggered: "загрузка начата",
    lblJsonData: "Данные JSON", lblMyNotesJson: "Личные заметки (JSON)", lblHtmlFile: "HTML-файл",
    eraMinimapTooltip: "Позиция на шкале 1 см = 1 год",
    cats: {
      mezopotamya: ["Месопотамия и Ближний Восток", "Месопотамия"],
      afrika: ["Египет и Африка", "Египет и Африка"],
      avrupa: ["Анатолия, Средиземноморье и Европа", "Европа"],
      asya_bati: ["Персия, Центр. Азия и Тюркский мир", "Персия и Восток"],
      asya_dogu: ["Индия и Восточная Азия", "Индия и Вост. Азия"],
      amerika: ["Америка", "Америка"]
    },
    workGroups: { edebi: "Литература", felsefi: "Философия", bilimsel: "Наука", dinsel: "Религия", kayit: "Архивы", tarih: "История" },
    workGroupDescs: {
      edebi: "Эпос, поэзия, романы, драма",
      felsefi: "Древние и современные философы, мысль",
      bilimsel: "Математика, астрономия, медицина, наука",
      dinsel: "Священные тексты, теология, обряды",
      kayit: "Глиняные таблички, законы, торговля, архивы",
      tarih: "Хроники, летописи, историография"
    }
  }
};

// Lazy-loaded rich content translations (locales/en.json & locales/ru.json)
const localeBundles = { tr: null, en: null, ru: null };
const localeLoading = {};

async function ensureLocaleLoaded(lang) {
  if (!lang || lang === "tr") return null;
  if (localeBundles[lang]) return localeBundles[lang];
  if (localeLoading[lang]) return localeLoading[lang];
  localeLoading[lang] = fetch(`./locales/${lang}.json?v=28`)
    .then(r => (r && r.ok ? r.json() : null))
    .then(data => {
      if (data) localeBundles[lang] = data;
      return data;
    })
    .catch(() => null)
    .finally(() => { delete localeLoading[lang]; });
  return localeLoading[lang];
}

function getLang() { return (typeof state !== "undefined" && state && state.lang && I18N[state.lang]) ? state.lang : "tr"; }
function t(key) { const d = I18N[getLang()] || I18N.tr; return (d[key] !== undefined) ? d[key] : (I18N.tr[key] || key); }
function getLocaleCode() { const l = getLang(); return l === "ru" ? "ru-RU" : (l === "en" ? "en-US" : "tr-TR"); }
function getMonthsList() { const l = getLang(); return l === "ru" ? MONTHS_RU : (l === "en" ? MONTHS_EN : MONTHS_TR); }
function getCatLabel(cat) {
  if (!cat) return "";
  const c = (I18N[getLang()] && I18N[getLang()].cats && I18N[getLang()].cats[cat.id]);
  return c ? c[0] : cat.label;
}
function getCatShort(cat) {
  if (!cat) return "";
  const c = (I18N[getLang()] && I18N[getLang()].cats && I18N[getLang()].cats[cat.id]);
  return c ? c[1] : cat.short;
}
function getWorkGroupLabel(wg) {
  if (!wg) return "";
  const m = I18N[getLang()] && I18N[getLang()].workGroups;
  return (m && m[wg.id]) || wg.label;
}
function getWorkGroupDesc(wg) {
  if (!wg) return "";
  const m = I18N[getLang()] && I18N[getLang()].workGroupDescs;
  return (m && m[wg.id]) || wg.desc || "";
}
function getUprisingGroupLabel(ug) {
  if (!ug) return "";
  const m = I18N[getLang()] && I18N[getLang()].uprisingGroups;
  return (m && m[ug.id]) || ug.label;
}
function getFigureGroupLabel(fg) {
  if (!fg) return "";
  const lang = getLang();
  return fg[lang] || fg.tr || fg.en || fg.id;
}
function getMilestoneKindLabel(kind) {
  const m = I18N[getLang()] && I18N[getLang()].milestoneKinds;
  return (m && m[kind]) || kind || "";
}
function getLocalizedTitle(ev) {
  if (!ev) return "";
  const lang = getLang();
  if (ev.titleI18n && (ev.titleI18n[lang] || ev.titleI18n.tr)) {
    return ev.titleI18n[lang] || ev.titleI18n.tr;
  }
  if (lang === "tr") return ev.title || "";
  const entry = window.I18N_TITLES && window.I18N_TITLES[ev.id];
  if (lang === "ru") {
    if (entry && entry.ru) return entry.ru;
    const bundle = localeBundles.ru;
    if (bundle && bundle.titles && bundle.titles[ev.id]) return bundle.titles[ev.id];
    return (entry && entry.en) || ev.title || "";
  }
  if (lang === "en") {
    if (entry && entry.en) return entry.en;
    const bundle = localeBundles.en;
    if (bundle && bundle.titles && bundle.titles[ev.id]) return bundle.titles[ev.id];
    return ev.title || "";
  }
  return ev.title || "";
}
function getLocalizedNote(ev) {
  if (!ev) return "";
  const lang = getLang();
  if (ev.noteI18n && !ev.isUserCustom && (ev.noteI18n[lang] || ev.noteI18n.tr)) {
    return ev.noteI18n[lang] || ev.noteI18n.tr;
  }
  if (lang !== "tr" && !ev.isUserCustom) {
    const bundle = localeBundles[lang];
    if (bundle && bundle.notes && bundle.notes[ev.id]) return bundle.notes[ev.id];
  }
  return ev.note || "";
}
function getLocalizedTransition(ev) {
  if (!ev || !ev.transition) return "";
  const lang = getLang();
  if (lang === "tr" || ev.isUserCustom) return ev.transition;
  const bundle = localeBundles[lang];
  if (bundle && bundle.transitions && bundle.transitions[ev.id]) return bundle.transitions[ev.id];
  return ev.transition;
}
function getLocalizedGenre(ev) {
  if (!ev) return "";
  const lang = getLang();
  if (ev.genreI18n && (ev.genreI18n[lang] || ev.genreI18n.tr)) return ev.genreI18n[lang] || ev.genreI18n.tr;
  if (!ev.genre) return "";
  if (lang === "tr" || ev.isUserCustom) return ev.genre;
  const bundle = localeBundles[lang];
  if (bundle && bundle.genres && bundle.genres[ev.genre]) return bundle.genres[ev.genre];
  if (bundle && bundle.genresById && bundle.genresById[ev.id]) return bundle.genresById[ev.id];
  return ev.genre;
}
function getLocalizedStageLabel(rawLabel) {
  if (!rawLabel) return "";
  const lang = getLang();
  if (lang === "tr") return rawLabel;
  const bundle = localeBundles[lang];
  if (bundle && bundle.stageLabels && bundle.stageLabels[rawLabel]) return bundle.stageLabels[rawLabel];
  return rawLabel;
}
function getLocalizedPlace(rawPlace) {
  if (!rawPlace) return "";
  const lang = getLang();
  if (lang === "tr") return rawPlace;
  const bundle = localeBundles[lang];
  if (bundle && bundle.places && bundle.places[rawPlace]) return bundle.places[rawPlace];
  return rawPlace;
}
function getLocalizedPeriodTitle(period) {
  if (!period) return "";
  const lang = getLang();
  if (period.title && typeof period.title === "object") {
    return period.title[lang] || period.title.tr || "";
  }
  if (lang !== "tr") {
    const bundle = localeBundles[lang];
    if (bundle && bundle.periods && bundle.periods[period.id]) return bundle.periods[period.id];
  }
  return period.title || "";
}
function getLocalizedBelief(civId) {
  const base = window.CIVILIZATION_BELIEFS && window.CIVILIZATION_BELIEFS[civId];
  if (!base) return null;
  const lang = getLang();
  if (lang === "tr") return base;
  const bundle = localeBundles[lang];
  const loc = bundle && bundle.beliefs && bundle.beliefs[civId];
  const edgeMap = (bundle && bundle.beliefEdges) || null;
  if (!loc && !edgeMap) return base;
  const layers = (base.layers || []).map((layer, li) => {
    const locLayer = loc && loc.layers && loc.layers[li];
    return {
      label: (locLayer && locLayer.label) || layer.label,
      nodes: (layer.nodes || []).map((nd, ni) => {
        const locNd = locLayer && locLayer.nodes && locLayer.nodes[ni];
        return {
          name: (locNd && locNd[0]) || nd.name,
          role: (locNd && locNd[1]) || nd.role,
          icon: nd.icon
        };
      })
    };
  });
  const edges = (base.edges || []).map(e => ({
    from: e.from,
    to: e.to,
    label: (e.label && edgeMap && edgeMap[e.label]) ? edgeMap[e.label] : (e.label || "")
  }));
  return {
    ...base,
    title: (loc && loc.title) || base.title,
    summary: (loc && loc.summary) || base.summary,
    layers,
    edges
  };
}
function getWikiUrl(ev) {
  if (!ev) return null;
  const lang = getLang();
  if (lang === "ru") {
    if (ev.ruWiki) return ev.ruWiki;
    const entry = window.I18N_TITLES && window.I18N_TITLES[ev.id];
    if (entry && entry.ruWiki) return entry.ruWiki;
    if (ev.wiki) return `https://ru.wikipedia.org/w/index.php?search=${encodeURIComponent(getLocalizedTitle(ev))}&go=%D0%9F%D0%B5%D1%80%D0%B5%D0%B9%D1%82%D0%B8`;
    return null;
  }
  return ev.wiki || null;
}

function isLeapYear(y) { return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0); }
function monthLengths(y) { return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; }

function dateToDecimalYear(year, month, day) {
  const y = Number(year);
  if (!month) return y;
  const m = Math.max(1, Math.min(12, Number(month)));
  const ml = monthLengths(y);
  const d = day ? Math.max(1, Math.min(ml[m - 1], Number(day))) : 1;
  let dayOfYear = d - 1;
  for (let i = 0; i < m - 1; i++) dayOfYear += ml[i];
  return y + dayOfYear / (isLeapYear(y) ? 366 : 365);
}

function decimalYearToDate(dec) {
  const y = Math.floor(dec);
  const totalDays = isLeapYear(y) ? 366 : 365;
  let dayIndex = Math.min(totalDays - 1, Math.max(0, Math.floor((dec - y) * totalDays)));
  const ml = monthLengths(y);
  let m = 1;
  for (let i = 0; i < 12; i++) {
    if (dayIndex < ml[i]) { m = i + 1; break; }
    dayIndex -= ml[i];
  }
  return { year: y, month: m, day: dayIndex + 1 };
}

function formatYearLabel(y) {
  const yi = Math.round(y);
  if (yi < 0) {
    const abs = Math.abs(yi);
    const lang = getLang();
    const absStr = abs >= 1000 ? abs.toLocaleString(getLocaleCode()) : String(abs);
    if (lang === "ru") return `${absStr} до н.э.`;
    if (lang === "en") return `${absStr} BC`;
    return `MÖ ${absStr}`;
  }
  return String(yi);
}

function formatEventDate(ev, useEnd = false) {
  const y = useEnd ? ev.endYear : ev.year;
  const m = useEnd ? ev.endMonth : ev.month;
  const d = useEnd ? ev.endDay : ev.day;
  if (useEnd && ev.status === "ongoing" && y >= 2026) return t("present");
  const yStr = formatYearLabel(y);
  const months = getMonthsList();
  if (m && d) return `${d} ${months[m - 1]} ${yStr}`;
  if (m) return `${months[m - 1]} ${yStr}`;
  return yStr;
}

function formatFullDateFromDecimal(dec) {
  const { year, month, day } = decimalYearToDate(dec);
  const months = getMonthsList();
  return `${day} ${months[month - 1]} ${formatYearLabel(year)}`;
}

function formatDurationYears(deltaYears) {
  const absY = Math.abs(deltaYears);
  const years = Math.floor(absY);
  const remMonths = (absY - years) * 12;
  const months = Math.floor(remMonths);
  const days = Math.round((remMonths - months) * 30.4375);
  const parts = [];
  if (years > 0) parts.push(`${years.toLocaleString(getLocaleCode())} ${t("yearUnitShort")}`);
  if (months > 0) parts.push(`${months} ${t("monthUnitShort")}`);
  if ((days > 0 && years < 5) || parts.length === 0) parts.push(`${days} ${t("dayUnitShort")}`);
  return parts.join(", ");
}

function formatCmLength(cm) {
  const loc = getLocaleCode();
  if (cm >= 100000) {
    return `${(cm / 100000).toLocaleString(loc, { maximumFractionDigits: 2 })} km (${cm.toLocaleString(loc, { maximumFractionDigits: 0 })} cm)`;
  }
  if (cm >= 100) {
    return `${cm.toLocaleString(loc, { maximumFractionDigits: 1 })} cm (${(cm / 100).toLocaleString(loc, { maximumFractionDigits: 2 })} m)`;
  }
  return `${cm.toFixed(2)} cm`;
}

function statusBadgeInfo(status) {
  if (status === "transformed") return { text: t("statusTransformed"), symbol: "→" };
  if (status === "collapsed") return { text: t("statusCollapsed"), symbol: "✕" };
  if (status === "ongoing") return { text: t("statusOngoing"), symbol: "▶" };
  return { text: t("statusMilestone"), symbol: "●" };
}

