/* =========================================================================
   NIKA · Бар-академия — данные меню
   Источник: Menu_Drinks-v8.pdf (техкарта бара). Составы и граммовки — строго
   по документу. Поле hook — учебная ассоциация для запоминания, не рецептура.
   ========================================================================= */
(function () {
  "use strict";
  var N = (window.NIKA = window.NIKA || {});

  /* --- Ингредиенты ------------------------------------------------------
     c     — цвет для анимации налива
     kind  — тип (определяет сосуд и поведение в бокале)
     g     — группы взаимозаменяемости (никогда не ставятся «ловушкой»
             друг против друга, чтобы не было нечестных вопросов)
     x     — только для ловушек, в меню не встречается
     d     — домен ловушки: bar | hot | all
     gar   — вид гарнира                                                    */
  function I(ru, uz, c, kind, g, extra) {
    var o = { ru: ru, uz: uz, c: c, kind: kind, g: g };
    if (extra) for (var k in extra) o[k] = extra[k];
    return o;
  }

  N.ING = {
    /* авторские */
    grapefruitVodka: I("Грейпфрутовая водка", "Greypfrutli aroq", "#F4C6BE", "spirit", ["vodka"]),
    whiteWine: I("Белое вино", "Oq vino", "#EADB9A", "wine", ["whiteWine"]),
    grapefruitSyrup: I("Грейпфрутовый сироп", "Greypfrut siropi", "#F2776A", "syrup", ["grapefruit"]),
    lactic: I("Молочная кислота", "Sut kislotasi", "#E6ECF1", "acid", ["lactic"]),
    albumin: I("Альбумин", "Albumin", "#F7F2E6", "albumin", ["albumin"]),
    ginBickens: I("Джин бикенс", "Bickens jini", "#CFE0EA", "spirit", ["gin"]),
    grapeConc: I("Виноград (концентрат)", "Uzum (konsentrat)", "#7A2E66", "conc", ["grape"]),
    peachBols: I("Ликёр Bols персик", "Bols shaftoli likyori", "#FFB27A", "liqueur", ["peach"]),
    bagizagan: I("Белое вино Багизаган", "Bag'izag'on oq vinosi", "#EAD58A", "wine", ["whiteWine"]),
    brancaMenta: I("Бранка мента", "Branca Menta", "#1F7A4D", "liqueur", ["mint"]),
    grapeAroma: I("Ароматизатор виноград", "Uzum aromatizatori", "#9B59B6", "drops", ["grape"]),
    blueCuracao: I("Сироп блю кюрасао", "Blue Curaçao siropi", "#1E7BFF", "syrup", ["curacao"]),
    paloSanto: I("Сироп пало санто", "Palo santo siropi", "#C8A27A", "syrup", ["palo"]),
    biancoVermouth: I("Вермут бьянко", "Bianco vermuti", "#F1E7C2", "vermouth", ["bianco"]),
    blueDye: I("Синий краситель", "Ko'k bo'yoq", "#1438FF", "dye", ["dye"]),
    almondSyrup: I("Сироп миндаль", "Bodom siropi", "#EBDCC0", "syrup", ["almond"]),
    campari: I("Campari", "Campari", "#D81E2C", "liqueur", ["campari"]),
    lemonFresh: I("Лимон фреш", "Limon fresh", "#F7E36A", "juice", ["lemon"]),
    mintSherry: I("Белый херес на мяте", "Yalpizli oq xeres", "#E2DCA0", "wine", ["sherry", "mint"]),
    sparkling: I("Игристое вино", "Ko'pikli vino", "#F5E3A0", "sparkling", ["sparkling"]),
    mangoHerbarista: I("Сироп манго хербариста", "Herbarista mango siropi", "#FFB224", "syrup", ["mango"]),
    eucalyptSyrup: I("Сироп эвкалипт", "Evkalipt siropi", "#86CDB9", "syrup", ["eucalyptus"]),
    absolutKurant: I("Абсолют курант", "Absolut Kurant", "#D9C6E4", "spirit", ["vodka"]),
    cocoaBols: I("Какао ликёр Bols", "Bols kakao likyori", "#5A3727", "liqueur", ["cocoa"]),
    tonka: I("Бобы тонка", "Tonka loviyasi", "#8A5A2E", "syrup", ["tonka"]),
    redWineThyme: I("Красное вино тимьян", "Tog'jambilli qizil vino", "#7A1630", "wine", ["redWine"]),
    raspSyrup: I("Сироп малины", "Malina siropi", "#D3245A", "syrup", ["raspberry"]),
    brandyImperia: I("Бренди Imperia", "Imperia brendisi", "#A5582A", "spirit", ["brandy"]),
    raspFoam: I("Пена малина", "Malina ko'pigi", "#F5A3BE", "foam", ["raspberry"]),
    jasmineWine: I("Вино жасмин", "Yasminli vino", "#EFE2B0", "wine", ["whiteWine", "jasmine"]),
    aloeGel: I("Гель алоэ", "Aloe geli", "#CFE9B3", "jam", ["aloe"]),
    greenAppleSyrup: I("Сироп зелёное яблоко", "Yashil olma siropi", "#8EDB5A", "syrup", ["apple"]),

    /* классика */
    aperol: I("Апероль", "Aperol", "#FF6B1A", "liqueur", ["aperol"]),
    soda: I("Вода с газом", "Gazli suv", "#CFE6F5", "soda", ["soda"]),
    grants: I("Виски Grant's", "Grant's viskisi", "#C98A2E", "spirit", ["whisky"]),
    lemonJuice: I("Сок лимона", "Limon sharbati", "#F6E06A", "juice", ["lemon"]),
    sugarSyrup: I("Сахарный сироп", "Shakar siropi", "#F3EBD3", "syrup", ["sugar"]),
    cinzanoRosso: I("Cinzano Rosso", "Cinzano Rosso", "#7A1A22", "vermouth", ["rosso"]),
    rumKingston: I("Ром Kingston White", "Kingston White romi", "#D9E4EC", "spirit", ["rum"]),
    olmeca: I("Текила Olmeca Blanco", "Olmeca Blanco tekilasi", "#E2EAD8", "spirit", ["tequila"]),
    cointreau: I("Cointreau", "Cointreau", "#F4EAD0", "liqueur", ["orangeLiqueur"]),
    limeJuice: I("Сок лайма", "Laym sharbati", "#C6E86A", "juice", ["lime"]),
    gin: I("Джин", "Jin", "#D3E3EC", "spirit", ["gin"]),
    tonic: I("Тоник", "Tonik", "#D8EEF7", "tonic", ["tonic"]),
    vodka: I("Водка", "Aroq", "#DCE6EE", "spirit", ["vodka"]),
    tequila: I("Текила", "Tekila", "#E4EBD9", "spirit", ["tequila"]),
    rum: I("Ром", "Rom", "#DFE3E8", "spirit", ["rum"]),
    lemonJus: I("Лимон джус", "Limon sharbati", "#F6E06A", "juice", ["lemon"]),
    sugar: I("Сахар", "Shakar", "#F2EBD6", "syrup", ["sugar"]),

    /* лимонады */
    mangoPuree: I("Пюре манго", "Mango pyuresi", "#FFB12E", "puree", ["mango"]),
    strawberrySyrup: I("Сироп клубники", "Qulupnay siropi", "#E8364F", "syrup", ["strawberry"]),
    orangeSyrup: I("Сироп апельсин", "Apelsin siropi", "#FF8A1F", "syrup", ["orange"]),
    grapefruitJuice: I("Сок грейпфрут", "Greypfrut sharbati", "#FF8C7C", "juice", ["grapefruit"]),
    passionSyrup: I("Сироп маракуйя", "Marakuyya siropi", "#F7A928", "syrup", ["passion"]),
    pistachioSyrup: I("Сироп фисташка", "Pista siropi", "#B5CF78", "syrup", ["pistachio"]),
    saganCordial: I("Кордиал саган яблоко", "Sagan-dayla va olma kordiali", "#D9E08A", "syrup", ["apple", "sagan"]),
    tonicDraft: I("Тоник разлив", "Quyma tonik", "#D8EEF7", "tonic", ["tonic"]),
    tigerVermouth: I("Тигриный вермут", "Yo'lbars vermuti", "#E7A54B", "vermouth", ["tiger"]),
    mintSyrup: I("Мятный сироп", "Yalpiz siropi", "#43C383", "syrup", ["mint"]),
    aloeJam: I("Джем алоэ", "Aloe jemi", "#C8E6A4", "jam", ["aloe"]),
    feijoaConc: I("Концентрат фейхоа", "Feyxoa konsentrati", "#9CCB5B", "conc", ["feijoa"]),

    /* Red Bull */
    rbClassic: I("Red Bull классический", "Red Bull klassik", "#F2C14E", "energy", ["rbClassic"]),
    vanillaSyrup: I("Сироп ваниль", "Vanil siropi", "#F3DFAE", "syrup", ["vanilla"]),
    pomJuice: I("Сок граната", "Anor sharbati", "#B5163F", "juice", ["pomegranate"]),
    pomSeeds: I("Зёрна граната", "Anor donalari", "#C2143C", "garnish", ["pomegranate"], { gar: "seeds" }),
    rbSugarFree: I("Red Bull без сахара", "Shakarsiz Red Bull", "#EAD27A", "energy", ["rbFree"]),
    mint: I("Мята", "Yalpiz", "#3FAE5E", "garnish", ["mint"], { gar: "leaf" }),
    grapefruit: I("Грейпфрут", "Greypfrut", "#F36F5F", "garnish", ["grapefruit"], { gar: "wheel" }),
    lime: I("Лайм", "Laym", "#9ACD32", "garnish", ["lime"], { gar: "wheel" }),

    /* авторский чай */
    gunpowder: I("Чай ганпаудер", "Ganpauder choyi", "#BFA94E", "tea", ["gunpowder"]),
    appleSyrup: I("Сироп яблоко", "Olma siropi", "#B9DB6A", "syrup", ["apple"]),
    aloeHoney: I("Мёд алоэ", "Aloe asali", "#E9C25A", "jam", ["aloe", "honey"]),
    eucalyptus: I("Эвкалипт", "Evkalipt", "#7DBFA8", "garnish", ["eucalyptus"], { gar: "leaf" }),
    puerh: I("Чай пуэр", "Puer choyi", "#5B2C17", "tea", ["puerh"]),
    karkade: I("Каркаде", "Karkade", "#A3123A", "tea", ["karkade"]),
    mountainMint: I("Мята горная", "Tog' yalpizi", "#4E9A5B", "garnish", ["mint"], { gar: "leaf" }),
    grenadine: I("Сироп гренадин", "Grenadin siropi", "#C3123E", "syrup", ["pomegranate"]),
    ginger: I("Фреш имбирь", "Zanjabil fresh", "#E8C873", "juice", ["ginger"]),
    rooibos: I("Ройбуш", "Roybush", "#B5532B", "tea", ["rooibos"]),
    richGrapefruit: I("Сок Rich грейпфрут", "Rich greypfrut sharbati", "#FF8676", "juice", ["grapefruit"]),
    cherrySyrup: I("Сироп вишня", "Olcha siropi", "#9E1232", "syrup", ["cherry"]),
    linden: I("Чай японская липа", "Yapon jo'ka choyi", "#D8B65C", "tea", ["linden"]),
    currantPuree: I("Пюре чёрная смородина", "Qora smorodina pyuresi", "#4A1238", "puree", ["currant"]),
    cherryPuree: I("Пюре вишня", "Olcha pyuresi", "#8E1030", "puree", ["cherry"]),
    juiceConc: I("Концентрат сока", "Sharbat konsentrati", "#C0505A", "conc", ["juiceConc"]),
    berryConc: I("Концентрат ягодный", "Rezavor konsentrati", "#8A2045", "conc", ["berryConc"]),
    blackTea: I("Чёрный чай", "Qora choy", "#7A3812", "tea", ["blackTea"]),
    saganDaylya: I("Саган дайля", "Sagan-dayla", "#C9B860", "tea", ["sagan"]),

    /* кофе */
    coffee: I("Кофе", "Qahva", "#3A2014", "coffee", ["coffee"]),
    water: I("Вода", "Suv", "#CFE3EF", "water", ["water"]),
    caneSugar: I("Сахар тростниковый", "Qamish shakari", "#C99A5B", "solid", ["sugar"]),
    olives: I("Оливки (десерт)", "Zaytun (desert)", "#6B7A2E", "garnish", ["olive"], { gar: "olives" }),
    espresso: I("Эспрессо", "Espresso", "#3B2116", "coffee", ["coffee"]),
    milk: I("Молоко 3,2%", "Sut 3,2%", "#F4EEE4", "milk", ["milk"]),
    pistachioCrushed: I("Дроблёная фисташка", "Maydalangan pista", "#9DBB5E", "garnish", ["pistachio"], { gar: "crumbs" }),
    halva: I("Халва", "Holva", "#D9B98A", "solid", ["halva"]),

    /* ловушки — в меню их нет */
    cola: I("Кола", "Kola", "#3A1A0E", "soda", ["cola"], { x: 1, d: "bar" }),
    angostura: I("Биттер Angostura", "Angostura bitteri", "#7A2A14", "drops", ["bitter"], { x: 1, d: "bar" }),
    lavenderSyrup: I("Сироп лаванда", "Lavanda siropi", "#A98BD8", "syrup", ["lavender"], { x: 1, d: "bar" }),
    pineappleJuice: I("Сок ананаса", "Ananas sharbati", "#F6D55C", "juice", ["pineapple"], { x: 1, d: "bar" }),
    bananaPuree: I("Пюре банан", "Banan pyuresi", "#F3E08A", "puree", ["banana"], { x: 1, d: "bar" }),
    basil: I("Базилик", "Rayhon", "#3E8E41", "garnish", ["basil"], { x: 1, d: "bar", gar: "leaf" }),
    cucumber: I("Огурец", "Bodring", "#7DB46C", "garnish", ["cucumber"], { x: 1, d: "bar", gar: "wheel" }),
    caramelSyrup: I("Сироп карамель", "Karamel siropi", "#C47A2C", "syrup", ["caramel"], { x: 1, d: "all" }),
    coconutSyrup: I("Сироп кокос", "Kokos siropi", "#F2EEE6", "syrup", ["coconut"], { x: 1, d: "all" }),
    orangeJuice: I("Сок апельсина", "Apelsin sharbati", "#FFA531", "juice", ["orange"], { x: 1, d: "all" }),
    cream: I("Сливки", "Qaymoq", "#F6F0E2", "milk", ["cream"], { x: 1, d: "hot" }),
    condensedMilk: I("Сгущённое молоко", "Quyultirilgan sut", "#EFE3C8", "milk", ["condensed"], { x: 1, d: "hot" }),
    cinnamon: I("Корица", "Dolchin", "#8B4A22", "solid", ["cinnamon"], { x: 1, d: "hot" }),
    cardamom: I("Кардамон", "Kardamon", "#8FA05A", "solid", ["cardamom"], { x: 1, d: "hot" }),
    honey: I("Мёд", "Asal", "#E3A92B", "jam", ["honey"], { x: 1, d: "hot" }),
    chamomile: I("Ромашка", "Moychechak", "#F1D77A", "tea", ["chamomile"], { x: 1, d: "hot" }),
    chocolateSyrup: I("Сироп шоколад", "Shokolad siropi", "#4B2A1C", "syrup", ["chocolate"], { x: 1, d: "hot" })
  };

  /* --- Разделы ----------------------------------------------------------- */
  N.SECTIONS = [
    { id: "sig", num: "I", ru: "Авторские коктейли", uz: "Mualliflik kokteyllari", dom: "bar", ml: true, hero: "nazar",
      desc: { ru: "Восемь фирменных коктейлей", uz: "Sakkizta firma kokteyli" } },
    { id: "cls", num: "II", ru: "Классические коктейли", uz: "Klassik kokteyllar", dom: "bar", ml: true, hero: "negroni",
      desc: { ru: "Семь классических рецептов", uz: "Yettita klassik retsept" } },
    { id: "lem", num: "III", ru: "Лимонады и моктейли", uz: "Limonadlar va mokteyllar", dom: "bar", hero: "strawberryMango",
      desc: { ru: "Шесть лимонадов и моктейлей", uz: "Oltita limonad va mokteyl" } },
    { id: "rb", num: "IV", ru: "Red Bull коктейли", uz: "Red Bull kokteyllari", dom: "bar", hero: "rbPomVanilla",
      desc: { ru: "Три микса на Red Bull", uz: "Red Bull asosidagi uchta miks" } },
    { id: "tea", num: "V", ru: "Авторский чай", uz: "Mualliflik choylari", dom: "hot", hero: "puerhGingerPom",
      desc: { ru: "Пять авторских чаёв", uz: "Beshta mualliflik choyi" } },
    { id: "cof", num: "VI", ru: "Кофе", uz: "Qahva", dom: "hot", hero: "pistachioLatte",
      desc: { ru: "Три фирменных кофе", uz: "Uchta firma qahvasi" } },
    { id: "teas", num: "VII", ru: "Виды чая", uz: "Choy turlari", dom: "hot", kind: "tea", hero: "daHongPao",
      desc: { ru: "Девять сортов: вкус и граммовки", uz: "To'qqiz nav: ta'm va grammovkalar" } }
  ];

  /* --- Напитки -----------------------------------------------------------
     ing: [ключ, количество, единица, примечание]
     единица: undefined = мл; "drop" = капли; "taste" = по вкусу; "top" = on top */
  function D(id, s, ru, uz, gl, y, ing, hookRu, hookUz) {
    return {
      id: id, s: s, ru: ru, uz: uz, gl: gl, y: y,
      ing: ing.map(function (a) { return { k: a[0], n: a[1], u: a[2], note: a[3] }; }),
      hook: { ru: hookRu, uz: hookUz }
    };
  }

  N.DRINKS = [
    /* I. Авторские */
    D("parfenon", "sig", "Парфенон", "Parfenon", "coupe", 90,
      [["grapefruitVodka", 20], ["whiteWine", 30], ["grapefruitSyrup", 25], ["lactic", 15], ["albumin", 15]],
      "Парфенон, белый мраморный храм: белое вино и белая пена альбумина. Грейпфрут дважды: водка и сироп.",
      "Parfenon, oq marmar ibodatxona: oq vino va albuminning oq ko'pigi. Greypfrut ikki marta: aroq va sirop."),
    D("kaliste", "sig", "Калистэ", "Kaliste", "nick", 110,
      [["ginBickens", 35], ["grapeConc", 15], ["peachBols", 30], ["bagizagan", 20], ["lactic", 20], ["brancaMenta", 2.5], ["grapeAroma", 2, "drop"]],
      "Калистэ, древнее имя Санторини, острова виноградников: виноград дважды (концентрат + ароматизатор) и белое вино Багизаган. Плюс персик Bols, джин и капля Бранки.",
      "Kaliste, uzumzorlar oroli Santorinining qadimiy nomi: uzum ikki marta (konsentrat + aromatizator) va Bag'izag'on oq vinosi. Yana Bols shaftoli, jin va bir tomchi Branca."),
    D("nazar", "sig", "Назар", "Nazar", "coupe", 90,
      [["ginBickens", 30], ["blueCuracao", 10], ["albumin", 15], ["paloSanto", 20], ["biancoVermouth", 10], ["lactic", 20], ["blueDye", null, "taste"]],
      "Назар, синий глаз-оберег: синий цвет от блю кюрасао и красителя. «Белок глаза»: альбумин и белый вермут бьянко. Пало санто: «святое дерево» для защиты.",
      "Nazar, ko'k ko'z tumor: rangi Blue Curaçao va bo'yoqdan. «Ko'z oqi»: albumin va oq bianco vermuti. Palo santo: himoya uchun «muqaddas daraxt»."),
    D("amfora", "sig", "Амфора", "Amfora", "amphora", 120,
      [["almondSyrup", 50], ["campari", 7], ["ginBickens", 30], ["lemonFresh", 35], ["albumin", 15]],
      "Амфора полна миндаля: миндального сиропа больше всего, 50 мл. Единственный авторский без молочной кислоты: кислинка от лимона фреш. Капля Campari даёт розовый оттенок.",
      "Amfora bodomga to'la: bodom siropi eng ko'p, 50 ml. Sut kislotasiz yagona mualliflik kokteyli: nordonlik limon freshdan. Bir oz Campari pushti tus beradi."),
    D("chayfendi", "sig", "Чайфенди", "Chayfendi", "flute", 90,
      [["mintSherry", 37.5], ["sparkling", 45], ["mangoHerbarista", 25], ["eucalyptSyrup", 4], ["lactic", 22.5]],
      "В названии «чай», но чая в составе нет! Это свежесть: мята (в хересе) и эвкалипт, манго и пузырьки игристого. Граммовки «с половинками»: 37,5 и 22,5.",
      "Nomida «choy» bor, lekin tarkibida choy yo'q! Bu tetiklik: yalpiz (xeresda) va evkalipt, mango va ko'pikli vino pufakchalari. Grammovkalar «yarimta» bilan: 37,5 va 22,5."),
    D("zevs", "sig", "Зевс", "Zevs", "rocks", 100,
      [["absolutKurant", 40], ["cocoaBols", 6.5], ["tonka", 20], ["peachBols", 30], ["lactic", 13]],
      "Зевс, тёмный громовержец: Absolut Kurant (чёрная смородина), какао и бобы тонка. Персик Bols: «нектар богов».",
      "Zevs, qorong'i momaqaldiroq xudosi: Absolut Kurant (qora smorodina), kakao va tonka loviyasi. Bols shaftoli: «xudolar nektari»."),
    D("skifos", "sig", "Скифос", "Skifos", "skyphos", 120,
      [["redWineThyme", 48], ["raspSyrup", 36], ["brancaMenta", 2.4], ["brandyImperia", 30], ["lactic", 12], ["raspFoam", null, "top"]],
      "Скифос, древнегреческая чаша для вина: внутри красное вино с тимьяном и бренди Imperia. Малина дважды: сироп и пена сверху. И капля мятной Бранки.",
      "Skifos, qadimgi yunon vino kosasi: ichida tog'jambilli qizil vino va Imperia brendisi. Malina ikki marta: sirop va ustidan ko'pik. Va bir tomchi yalpizli Branca."),
    D("ikram", "sig", "Икрам", "Ikram", "wine", 130,
      [["ginBickens", 30], ["jasmineWine", 50], ["aloeGel", 35], ["lactic", 20], ["biancoVermouth", 10], ["greenAppleSyrup", 10], ["brancaMenta", 2], ["blueDye", 3, "drop"]],
      "«Икрам» по-турецки значит «угощение»: самый большой выход (130 мл) и самый длинный состав (8). Зелёный сад: алоэ, зелёное яблоко, мятная Бранка, вино с жасмином. Джин, бьянко и синий краситель, как у Назара.",
      "Turkchada «Ikram» «mehmon siylash» degani: eng katta hajm (130 ml) va eng uzun tarkib (8). Yashil bog': aloe, yashil olma, yalpizli Branca, yasminli vino. Jin, bianco va ko'k bo'yoq, xuddi Nazardagidek."),

    /* II. Классика */
    D("aperol", "cls", "Aperol Spritz", "Aperol Spritz", "wine", 170,
      [["aperol", 40], ["soda", 30], ["sparkling", 100]],
      "Всего три: игристого больше всех (100), Апероль 40, содовая 30.",
      "Hammasi uchta: ko'pikli vino eng ko'p (100), Aperol 40, gazli suv 30."),
    D("whiskeySour", "cls", "Whiskey Sour", "Whiskey Sour", "rocks", 110,
      [["grants", 50], ["lemonJuice", 25], ["sugarSyrup", 20], ["albumin", 15]],
      "Близнец Дайкири: та же схема 50 / 25 / 20 (база, лимон, сахар), только база Grant's и сверху пена альбумина.",
      "Daiquirining egizagi: o'sha 50 / 25 / 20 sxemasi (asos, limon, shakar), faqat asosi Grant's va ustida albumin ko'pigi."),
    D("negroni", "cls", "Negroni", "Negroni", "rocks", 90,
      [["ginBickens", 30], ["campari", 30], ["cinzanoRosso", 30]],
      "Идеальная симметрия 1 : 1 : 1, по 30 мл джина, Campari и красного вермута Cinzano Rosso.",
      "Mukammal simmetriya 1 : 1 : 1, 30 ml dan jin, Campari va qizil Cinzano Rosso vermuti."),
    D("daiquiri", "cls", "Daiquiri", "Daiquiri", "coupe", 95,
      [["rumKingston", 50], ["lemonJuice", 25], ["sugarSyrup", 20]],
      "Ловушка: у нас Дайкири на соке ЛИМОНА, а не лайма. Ром Kingston White 50 / лимон 25 / сахар 20.",
      "Tuzoq: bizda Daiquiri LIMON sharbatida, laymda emas. Kingston White romi 50 / limon 25 / shakar 20."),
    D("margarita", "cls", "Margarita", "Margarita", "coupe", 75,
      [["olmeca", 40], ["cointreau", 20], ["limeJuice", 15]],
      "Единственная классика с лаймом. Olmeca Blanco 40 + Cointreau 20 + лайм 15: самый маленький выход в меню (75 мл).",
      "Laym bilan yagona klassika. Olmeca Blanco 40 + Cointreau 20 + laym 15: menyudagi eng kichik hajm (75 ml)."),
    D("ginTonic", "cls", "Gin tonic", "Gin tonic", "highball", 200,
      [["gin", 50], ["tonic", 150]],
      "Самый большой выход в меню, 200 мл: джин 50 + тоник 150 (один к трём).",
      "Menyudagi eng katta hajm, 200 ml: jin 50 + tonik 150 (birga uch)."),
    D("longIsland", "cls", "Long Island", "Long Island", "highball", 130,
      [["vodka", 15], ["gin", 15], ["tequila", 15], ["rum", 15], ["cointreau", 15], ["lemonJus", 25], ["sugar", 30]],
      "Пять крепких по 15 мл: водка, джин, текила, ром, Cointreau. Плюс лимон 25 и сахар 30. Колы в техкарте нет!",
      "Beshta kuchli ichimlik 15 ml dan: aroq, jin, tekila, rom, Cointreau. Yana limon 25 va shakar 30. Texkartada kola yo'q!"),

    /* III. Лимонады */
    D("strawberryMango", "lem", "Клубника манго", "Qulupnay-mango", "highball", null,
      [["mangoPuree"], ["strawberrySyrup"], ["lemonJuice"], ["soda"]],
      "Название = состав: манго (пюре) + клубника (сироп). Плюс база лимонада: лимон и газ.",
      "Nomi = tarkibi: mango (pyure) + qulupnay (sirop). Yana limonad asosi: limon va gaz."),
    D("citrusPassion", "lem", "Цитрус маракуйя", "Sitrus-marakuyya", "highball", null,
      [["orangeSyrup"], ["grapefruitJuice"], ["passionSyrup"], ["lemonJuice"], ["soda"]],
      "Три цитруса: апельсин (сироп), грейпфрут (сок), лимон (сок), плюс маракуйя и газ.",
      "Uchta sitrus: apelsin (sirop), greypfrut (sharbat), limon (sharbat), yana marakuyya va gaz."),
    D("raspPistachio", "lem", "Малина фисташка", "Malina-pista", "highball", null,
      [["raspSyrup"], ["pistachioSyrup"], ["lactic"], ["soda"]],
      "Два сиропа из названия + молочная кислота вместо лимона + газ.",
      "Nomidagi ikki sirop + limon o'rniga sut kislotasi + gaz."),
    D("saganApple", "lem", "Саган дайля яблоко", "Sagan-dayla olma", "highball", null,
      [["saganCordial"], ["tonicDraft"], ["soda"], ["lactic"], ["raspFoam", null, null, { ru: "кример", uz: "krimer" }]],
      "Кордиал саган-яблоко, тоник и газ: двойная шипучка. Сюрприз сверху: малиновая пена, хотя малины нет в названии.",
      "Sagan-olma kordiali, tonik va gaz: ikki karra gazli. Ustidagi syurpriz: malina ko'pigi, garchi nomida malina yo'q."),
    D("strawberryMintSour", "lem", "Клубника мята сауэр", "Qulupnay-yalpiz sauer", "rocks", null,
      [["strawberrySyrup"], ["tigerVermouth"], ["lactic"], ["mintSyrup"], ["albumin"]],
      "Сауэр = кислинка + пена: молочная кислота и альбумин. Единственный лимонад без газа. Не забудь тигриный вермут!",
      "Sauer = nordonlik + ko'pik: sut kislotasi va albumin. Gazsiz yagona limonad. Yo'lbars vermutini unutmang!"),
    D("aloeFeijoa", "lem", "Алоэ фейхоа спритц", "Aloe-feyxoa spritz", "highball", null,
      [["aloeJam"], ["feijoaConc"], ["lactic"], ["soda"]],
      "Спритц = газ. Алоэ здесь в виде джема (в Икраме это гель, в холодном чае мёд). Фейхоа: концентрат.",
      "Spritz = gaz. Aloe bu yerda jem shaklida (Ikramda gel, sovuq choyda asal). Feyxoa: konsentrat."),

    /* IV. Red Bull */
    D("rbPomVanilla", "rb", "Red Bull гранат ваниль", "Red Bull anor-vanil", "highball", null,
      [["rbClassic"], ["vanillaSyrup"], ["pomJuice"], ["pomSeeds"]],
      "Единственный на классическом (сладком) Red Bull. Ваниль + гранат дважды: сок и зёрна.",
      "Klassik (shirin) Red Bull'dagi yagona kokteyl. Vanil + anor ikki marta: sharbat va donalar."),
    D("rbGrapefruitMint", "rb", "Red Bull грейпфрут мята", "Red Bull greypfrut-yalpiz", "highball", null,
      [["rbSugarFree"], ["grapefruitJuice"], ["mint"], ["grapefruit"]],
      "Red Bull без сахара. Грейпфрут дважды: сок и долька, плюс мята.",
      "Shakarsiz Red Bull. Greypfrut ikki marta: sharbat va bo'lak, yana yalpiz."),
    D("gin97", "rb", "Gin 97", "Gin 97", "highball", null,
      [["rbSugarFree"], ["gin"], ["lime"]],
      "Единственный с алкоголем в разделе: джин + Red Bull без сахара + лайм.",
      "Bo'limda alkogolli yagona ichimlik: jin + shakarsiz Red Bull + laym."),

    /* V. Авторский чай */
    D("icedAloeApple", "tea", "Холодный чай алоэ яблоко", "Aloe-olma sovuq choyi", "highball", null,
      [["gunpowder"], ["lactic"], ["lemonJus"], ["appleSyrup"], ["aloeHoney"], ["eucalyptus"]],
      "Основа: зелёный ганпаудер. Яблоко в виде сиропа, алоэ в виде мёда, плюс эвкалипт. Кислинка двойная: молочная кислота + лимон.",
      "Asosi: ko'k ganpauder. Olma sirop holida, aloe asal holida, yana evkalipt. Nordonlik ikki karra: sut kislotasi + limon."),
    D("puerhGingerPom", "tea", "Чай пуэр с имбирём и гранатом", "Zanjabil va anorli puer choyi", "tulip", null,
      [["puerh"], ["karkade"], ["mountainMint"], ["grenadine"], ["ginger"]],
      "«Гранат» в названии означает сироп гренадин, а не сок! Пуэр + каркаде для рубинового цвета, горная мята и свежий имбирь.",
      "Nomidagi «anor» bu grenadin siropi, sharbat emas! Puer + yoqut rang uchun karkade, tog' yalpizi va yangi zanjabil."),
    D("rooibosGrapefruit", "tea", "Чай ройбуш грейпфрут", "Greypfrutli roybush choyi", "tulip", null,
      [["rooibos"], ["richGrapefruit"], ["lemonJus"], ["cherrySyrup"]],
      "Ройбуш + грейпфрут (сок Rich) + лимон. Неожиданная сладость: вишнёвый сироп.",
      "Roybush + greypfrut (Rich sharbati) + limon. Kutilmagan shirinlik: olcha siropi."),
    D("lindenCherryGrape", "tea", "Чай липа вишня-виноград со специями", "Ziravorli jo'ka choyi «olcha-uzum»", "tulip", null,
      [["linden"], ["currantPuree"], ["cherryPuree"], ["juiceConc"], ["berryConc"]],
      "Формула 1 + 2 + 2: японская липа, два пюре (чёрная смородина и вишня) и два концентрата (сока и ягодный).",
      "Formula 1 + 2 + 2: yapon jo'kasi, ikki pyure (qora smorodina va olcha) va ikki konsentrat (sharbat va rezavor)."),
    D("saganMix", "tea", "Микс саган дайля", "Sagan-dayla miksi", "tulip", null,
      [["blackTea"], ["saganDaylya"]],
      "Всего два: чёрный чай + трава саган-дайля.",
      "Hammasi ikkita: qora choy + sagan-dayla o'ti."),

    /* VI. Кофе */
    D("jezva", "cof", "Авторская джезва", "Mualliflik jezvasi", "demitasse", null,
      [["coffee"], ["water"], ["caneSugar"], ["olives"]],
      "Кофе в джезве: кофе + вода + тростниковый сахар. А на десерт: оливки, греческий акцент.",
      "Jezvadagi qahva: qahva + suv + qamish shakari. Desertga esa: zaytun, yunoncha urg'u."),
    D("pistachioLatte", "cof", "Латте фисташка с морской солью", "Dengiz tuzli pista latte", "latte", null,
      [["espresso"], ["milk"], ["pistachioSyrup"], ["pistachioCrushed"]],
      "Фисташка дважды: сироп внутри и дроблёная сверху. Эспрессо + молоко 3,2%.",
      "Pista ikki marta: ichida sirop va ustida maydalangan pista. Espresso + 3,2% sut."),
    D("rafHalva", "cof", "Раф арахисовая халва", "Yeryong'oqli holva raf", "latte", null,
      [["espresso"], ["halva"], ["milk"]],
      "Всего три: эспрессо + халва + молоко 3,2% (молоко, не сливки!).",
      "Hammasi uchta: espresso + holva + 3,2% sut (sut, qaymoq emas!).")
  ];

  /* --- VII. Виды чая ----------------------------------------------------- */
  function TEA(id, ru, uz, typeRu, typeUz, gr, decaf, color, descRu, descUz, notesRu, notesUz, hookRu, hookUz) {
    return {
      id: id, s: "teas", tea: true, ru: ru, uz: uz, gl: "tulip",
      type: { ru: typeRu, uz: typeUz }, gr: gr, decaf: decaf, color: color,
      desc: { ru: descRu, uz: descUz }, notes: { ru: notesRu, uz: notesUz },
      hook: { ru: hookRu, uz: hookUz }
    };
  }

  N.TEAS = [
    TEA("milkOolong", "Молочный улун", "Sutli ulun", "Китайский полуферментированный чай", "Xitoy yarim fermentlangan choyi", 15, false, "#D9B46A",
      "Мягкий, обволакивающий вкус с выраженным сливочно-карамельным ароматом и нежным цветочным послевкусием без горечи.",
      "Yumshoq, o'rab oluvchi ta'm: aniq qaymoq-karamel aromati va achchiqliksiz nozik gulli ta'm.",
      "сливки · карамель · цветы", "qaymoq · karamel · gullar",
      "«Молочный» → сливочно-карамельный вкус без горечи. Улун = полуферментированный.",
      "«Sutli» → achchiqsiz qaymoq-karamel ta'm. Ulun = yarim fermentlangan."),
    TEA("buckwheat", "Гречишный чай", "Marjumak choyi", "Напиток из семян татарской гречихи", "Tatar marjumagi urug'idan ichimlik", 7, true, "#C98C3A",
      "Натуральный напиток без кофеина со сладковатым вкусом домашнего овсяного печенья, ванили и жареных орехов.",
      "Kofeinsiz tabiiy ichimlik: uy suli pechenyesi, vanil va qovurilgan yong'oqlarning shirinroq ta'mi.",
      "печенье · ваниль · жареные орехи", "pechenye · vanil · qovurilgan yong'oq",
      "Гречка вообще не чай: без кофеина, вкус овсяного печенья и жареных орехов. 7 г.",
      "Marjumak umuman choy emas: kofeinsiz, suli pechenyesi va qovurilgan yong'oq ta'mi. 7 g."),
    TEA("rooibosTea", "Ройбуш", "Roybush", "Южноафриканский травяной настой", "Janubiy Afrika o'simlik damlamasi", 5, true, "#B5522A",
      "Мягкий, слегка сладковатый напиток без кофеина с нотами дерева, карамели, мёда и лёгкой ореховой терпкостью.",
      "Yumshoq, biroz shirin, kofeinsiz ichimlik: yog'och, karamel, asal notalari va yengil yong'oqli taxirlik.",
      "дерево · карамель · мёд", "yog'och · karamel · asal",
      "Ройбуш, «красный куст» из Африки: без кофеина, мягкий, медово-карамельный. 5 г.",
      "Roybush, Afrikadan «qizil buta»: kofeinsiz, yumshoq, asal-karamel ta'mli. 5 g."),
    TEA("daHongPao", "Да Хун Пао (Красный халат)", "Da Hong Pao (Qizil to'n)", "Уишаньский тёмный улун", "Uishan to'q uluni", 15, false, "#7A3419",
      "Глубокий, насыщенный вкус с нотами тёмного шоколада, сухофруктов, пряностей и лёгким дымным («прожаренным») ароматом.",
      "Chuqur, to'yingan ta'm: qora shokolad, quritilgan mevalar, ziravorlar notalari va yengil tutunli («qovurilgan») aromat.",
      "тёмный шоколад · сухофрукты · дымок", "qora shokolad · quritilgan mevalar · tutun",
      "«Красный халат», самый тёмный и глубокий: шоколад, сухофрукты, пряности, дымок.",
      "«Qizil to'n», eng to'q va chuqur: shokolad, quritilgan mevalar, ziravorlar, tutun."),
    TEA("herbal", "Травяной сбор", "O'simlik yig'masi", "Фитосбор без кофеина", "Kofeinsiz fitoyig'ma", 7, true, "#D7A63B",
      "Освежающий, яркий цитрусово-травяной настой с прохладными мятными нотами, лёгкой кислинкой шиповника и сладким фруктово-цветочным оттенком.",
      "Tetiklashtiruvchi, yorqin sitrus-o'tli damlama: salqin yalpiz notalari, na'matakning yengil nordonligi va shirin meva-gul ohangi.",
      "цитрус · мята · шиповник", "sitrus · yalpiz · na'matak",
      "Без кофеина. Цитрус + мята + кислинка шиповника. В составе шесть компонентов.",
      "Kofeinsiz. Sitrus + yalpiz + na'matak nordonligi. Tarkibida oltita komponent."),
    TEA("jasmine", "Жасмин", "Yasmin", "Зелёный чай с цветами жасмина", "Yasmin gullari bilan ko'k choy", 15, false, "#D8C46A",
      "Нежный и свежий вкус зелёного листа в сочетании с ярким, сладковатым цветочным ароматом жасмина.",
      "Yashil bargning nozik va yangi ta'mi hamda yasminning yorqin, shirinroq gul aromati.",
      "зелёный лист · цветы жасмина", "yashil barg · yasmin gullari",
      "Зелёный чай + цветы жасмина: свежий и цветочный.",
      "Ko'k choy + yasmin gullari: yangi va gulli."),
    TEA("gunpowderTea", "Ганпаудер", "Ganpauder", "Китайский скрученный зелёный чай", "Xitoy o'ralgan ko'k choyi", 5, false, "#B9A44C",
      "Плотный, терпкий и бодрящий настой с выраженной травянистой свежестью и лёгкими дымными нотами.",
      "Quyuq, taxir va tetiklashtiruvchi damlama: aniq o'tli yangilik va yengil tutunli notalar.",
      "травы · терпкость · дымок", "o'tlar · taxirlik · tutun",
      "Gunpowder = «порох»: листья скручены в шарики, как порох. Терпкий, бодрящий, с дымком. 5 г.",
      "Gunpowder = «porox»: barglar porox kabi sharchalarga o'ralgan. Taxir, tetiklashtiruvchi, tutunli. 5 g."),
    TEA("earlGrey", "Бергамот (Эрл Грей)", "Bergamot (Earl Grey)", "Чёрный чай с ароматом бергамота", "Bergamot aromatli qora choy", 15, false, "#6E3414",
      "Классический крепкий чёрный чай с ярким, освежающим цитрусово-пряным ароматом бергамота.",
      "Klassik kuchli qora choy: bergamotning yorqin, tetiklashtiruvchi sitrus-ziravorli aromati bilan.",
      "цитрус · бергамот · пряность", "sitrus · bergamot · ziravorlar",
      "Эрл Грей = крепкий чёрный чай + цитрусовый бергамот.",
      "Earl Grey = kuchli qora choy + sitrusli bergamot."),
    TEA("assam", "Ассам", "Assam", "Индийский чёрный крупнолистовой чай", "Hind yirik bargli qora choyi", 15, false, "#5E2A0E",
      "Крепкий, насыщенный и бархатистый чай с характерными солодовыми нотами, лёгкой пряностью и медовым оттенком.",
      "Kuchli, to'yingan va baxmaldek choy: xarakterli solod notalari, yengil ziravorlik va asalli ohang.",
      "солод · пряность · мёд", "solod · ziravorlar · asal",
      "Ассам, Индия: самый «бархатный» чёрный чай, солод и мёд.",
      "Assam, Hindiston: eng «baxmal» qora choy, solod va asal.")
  ];

  /* Состав травяного сбора (из меню) и ловушки для вопроса */
  N.HERBAL = [
    { ru: "Лемонграсс", uz: "Limono't (lemongrass)" },
    { ru: "Цедра шиповника (сушёная)", uz: "Quritilgan na'matak po'sti" },
    { ru: "Цедра апельсина (сушёная)", uz: "Quritilgan apelsin po'sti" },
    { ru: "Лепестки календулы и василька", uz: "Tirnoqgul va bo'tako'z gulbarglari" },
    { ru: "Цукаты цитрусовые (апельсин, лимон, ананас)", uz: "Sitrus tsukatlari (apelsin, limon, ananas)" },
    { ru: "Перечная мята", uz: "Qalampir yalpiz" }
  ];
  N.HERBAL_X = [
    { ru: "Ромашка", uz: "Moychechak" },
    { ru: "Гибискус", uz: "Gibiskus" },
    { ru: "Лаванда", uz: "Lavanda" },
    { ru: "Имбирь", uz: "Zanjabil" },
    { ru: "Корица", uz: "Dolchin" },
    { ru: "Липовый цвет", uz: "Jo'ka guli" },
    { ru: "Мелисса", uz: "Melissa" },
    { ru: "Лепестки розы", uz: "Atirgul gulbarglari" }
  ];

  /* --- Шпаргалки разделов (закономерности, выведенные из техкарты) ------- */
  function P(ru, uz) { return { ru: ru, uz: uz }; }
  N.CHEAT = {
    sig: [
      P("Молочная кислота: во всех, кроме Амфоры (там лимон фреш).", "Sut kislotasi: Amforadan tashqari hammasida (u yerda limon fresh)."),
      P("Джин бикенс: Калистэ, Назар, Амфора, Икрам.", "Bickens jini: Kaliste, Nazar, Amfora, Ikram."),
      P("Альбумин (пена): Парфенон, Назар, Амфора.", "Albumin (ko'pik): Parfenon, Nazar, Amfora."),
      P("Бранка мента: Калистэ, Скифос, Икрам.", "Branca Menta: Kaliste, Skifos, Ikram."),
      P("Синий краситель и вермут бьянко: Назар и Икрам.", "Ko'k bo'yoq va bianco vermuti: Nazar va Ikram."),
      P("Ликёр Bols персик: Калистэ и Зевс.", "Bols shaftoli likyori: Kaliste va Zevs."),
      P("Вино: Парфенон (белое), Калистэ (Багизаган), Чайфенди (игристое), Скифос (красное с тимьяном), Икрам (жасмин).",
        "Vino: Parfenon (oq), Kaliste (Bag'izag'on), Chayfendi (ko'pikli), Skifos (tog'jambilli qizil), Ikram (yasminli).")
    ],
    cls: [
      P("Схема 50 / 25 / 20: Whiskey Sour и Daiquiri (база / лимон / сахар).", "50 / 25 / 20 sxemasi: Whiskey Sour va Daiquiri (asos / limon / shakar)."),
      P("Лайм: только в Margarita. А в Daiquiri лимон!", "Laym: faqat Margaritada. Daiquirida esa limon!"),
      P("Джин бикенс в Negroni, просто «джин» в Gin tonic и Long Island.", "Bickens jini Negronida, oddiy «jin» Gin tonic va Long Islandda."),
      P("Cointreau: Margarita и Long Island.", "Cointreau: Margarita va Long Island."),
      P("Альбумин: только Whiskey Sour.", "Albumin: faqat Whiskey Sour."),
      P("Выход: максимум у Gin tonic (200), минимум у Margarita (75).", "Hajm: eng kattasi Gin tonic (200), eng kichigi Margarita (75).")
    ],
    lem: [
      P("Вода с газом: во всех, кроме Клубника мята сауэр.", "Gazli suv: Qulupnay-yalpiz sauerdan tashqari hammasida."),
      P("Сок лимона: Клубника манго и Цитрус маракуйя.", "Limon sharbati: Qulupnay-mango va Sitrus-marakuyya."),
      P("Молочная кислота: Малина фисташка, Саган дайля, Клубника мята сауэр, Алоэ фейхоа.", "Sut kislotasi: Malina-pista, Sagan-dayla olma, Qulupnay-yalpiz sauer, Aloe-feyxoa."),
      P("Сироп клубники: Клубника манго и Клубника мята сауэр.", "Qulupnay siropi: Qulupnay-mango va Qulupnay-yalpiz sauer."),
      P("Пена сверху: Саган дайля (малиновая) и Клубника мята сауэр (альбумин).", "Ustida ko'pik: Sagan-dayla olma (malinali) va Qulupnay-yalpiz sauer (albumin).")
    ],
    rb: [
      P("Классический Red Bull: только в «гранат ваниль». В двух других Red Bull без сахара.", "Klassik Red Bull: faqat «anor-vanil»da. Qolgan ikkitasida shakarsiz."),
      P("Фрукт дважды: гранат (сок + зёрна), грейпфрут (сок + долька).", "Meva ikki marta: anor (sharbat + donalar), greypfrut (sharbat + bo'lak)."),
      P("Алкоголь: только в Gin 97.", "Alkogol: faqat Gin 97 da.")
    ],
    tea: [
      P("Основа: ганпаудер (холодный), пуэр, ройбуш, японская липа, чёрный чай (саган).", "Asos: ganpauder (sovuq), puer, roybush, yapon jo'kasi, qora choy (sagan)."),
      P("Лимон джус: холодный чай и ройбуш.", "Limon sharbati: sovuq choy va roybush."),
      P("«Гранат» в пуэре означает сироп гренадин.", "Puerdagi «anor» bu grenadin siropi."),
      P("Алоэ в холодном чае: мёд алоэ.", "Sovuq choydagi aloe: aloe asali.")
    ],
    cof: [
      P("Молоко везде 3,2%.", "Sut hamma joyda 3,2%."),
      P("Эспрессо идёт в латте и раф. В джезве кофе и вода.", "Espresso latte va rafda. Jezvada qahva va suv."),
      P("Фисташка в латте дважды: сироп + дроблёная.", "Lattedagi pista ikki marta: sirop + maydalangan.")
    ],
    teas: [
      P("Без кофеина: Гречишный, Ройбуш, Травяной сбор.", "Kofeinsiz: Marjumak, Roybush, O'simlik yig'masi."),
      P("5 г: Ройбуш и Ганпаудер; 7 г: Гречишный и Травяной сбор; остальные: 15 г.", "5 g: Roybush va Ganpauder; 7 g: Marjumak va O'simlik yig'masi; qolganlari: 15 g."),
      P("Улуны: Молочный (полуферментированный) и Да Хун Пао (тёмный).", "Ulunlar: Sutli (yarim fermentlangan) va Da Hong Pao (to'q)."),
      P("Зелёные: Жасмин и Ганпаудер. Чёрные: Бергамот и Ассам.", "Ko'k choylar: Yasmin va Ganpauder. Qora choylar: Bergamot va Assam."),
      P("С дымком: Да Хун Пао и Ганпаудер.", "Tutunli: Da Hong Pao va Ganpauder.")
    ]
  };

  /* --- Индексы ----------------------------------------------------------- */
  N.ALL = N.DRINKS.concat(N.TEAS);
  N.BY_ID = {};
  N.ALL.forEach(function (it) { N.BY_ID[it.id] = it; });
  N.SEC = {};
  N.SECTIONS.forEach(function (s) { N.SEC[s.id] = s; s.items = N.ALL.filter(function (it) { return it.s === s.id; }); });
  N.DRINKS.forEach(function (d) {
    d.keys = d.ing.map(function (x) { return x.k; });
    var g = {};
    d.keys.forEach(function (k) { N.ING[k].g.forEach(function (x) { g[x] = 1; }); });
    d.groups = g;
  });
})();
