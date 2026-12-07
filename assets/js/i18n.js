/* NIKA. Бар-академия: тексты интерфейса (RU и UZ латиницей) */
(function () {
  "use strict";
  var N = (window.NIKA = window.NIKA || {});

  function plRu(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }
  N.plRu = plRu;

  N.T = {
    brandSub: { ru: "Бар-академия", uz: "Bar akademiyasi" },
    heroOver: { ru: "Подготовка к приёмке", uz: "Qabulga tayyorgarlik" },
    heroTitle1: { ru: "Барное меню", uz: "Bar menyusi" },
    heroTitle2: { ru: "наизусть", uz: "yoddan" },
    heroText: {
      ru: "Составы, граммовки и чайная карта бара. Каждая ошибка возвращается, пока не запомнишь.",
      uz: "Bar tarkiblari, grammovkalari va choy kartasi. Har bir xato esda qolmaguncha qaytib keladi."
    },
    mastered: { ru: "освоено", uz: "o'zlashtirildi" },
    ofPositions: {
      ru: function (n, t) { return n + " из " + t + " " + plRu(t, "позиции", "позиций", "позиций"); },
      uz: function (n, t) { return t + " tadan " + n + " ta pozitsiya"; }
    },
    ofTotalMastered: {
      ru: function (t) { return "из " + t + " " + plRu(t, "позиции", "позиций", "позиций") + " освоено"; },
      uz: function (t) { return t + " tadan o'zlashtirildi"; }
    },
    statErrors: { ru: "ждут повтора", uz: "takrorni kutmoqda" },
    statBest: { ru: "итоговый экзамен", uz: "yakuniy imtihon" },
    ctaStart: { ru: "Начать обучение", uz: "O'rganishni boshlash" },
    ctaContinue: { ru: "Продолжить обучение", uz: "O'rganishni davom ettirish" },
    ctaFinal: { ru: "Итоговый экзамен", uz: "Yakuniy imtihon" },
    ctaHint: { ru: "Умная тренировка подбирает то, что ты знаешь хуже всего", uz: "Aqlli mashq eng kam bilganingizni tanlaydi" },
    ctaDue: { ru: function (n) { return "Повторить: " + n; }, uz: function (n) { return "Takrorlash: " + n; } },
    ctaNew: { ru: "Учить дальше", uz: "Davom etish" },
    ctaKeep: { ru: "Закрепить", uz: "Mustahkamlash" },
    hintStart: { ru: "Начнём с 4 позиций: посмотришь, как собирается, и сразу соберёшь сам", uz: "4 ta pozitsiyadan boshlaymiz: qanday yig'ilishini ko'rasiz va darhol o'zingiz yig'asiz" },
    hintDue: { ru: "Эти позиции пора вспомнить, пока не забылись. Потом добавим новые", uz: "Bu pozitsiyalarni unutmasdan eslash vaqti keldi. Keyin yangilarini qo'shamiz" },
    hintNew: { ru: function (s) { return "Дальше по меню: " + s + ". Новое идёт порциями по 4, старое возвращается само"; }, uz: function (s) { return "Menyu bo'yicha keyingisi: " + s + ". Yangilari 4 tadan, eskilari o'zi qaytadi"; } },
    hintKeep: { ru: "Всё меню пройдено. Короткая тренировка по самым слабым местам", uz: "Butun menyu o'tildi. Eng zaif joylar bo'yicha qisqa mashq" },
    statDue: { ru: "пора повторить", uz: "takrorlash vaqti" },
    q_intro: { ru: "Новая позиция", uz: "Yangi pozitsiya" },
    introTip: { ru: "Посмотри, как собирается, и проговори состав про себя. Сейчас соберёшь сам", uz: "Qanday yig'ilishini ko'ring va tarkibni ichingizda ayting. Hozir o'zingiz yig'asiz" },
    introTipTea: { ru: "Прочитай и перескажи про себя. Сейчас будет вопрос", uz: "O'qing va ichingizda aytib bering. Hozir savol bo'ladi" },
    introNext: { ru: "Запомнил, проверь меня", uz: "Esladim, tekshiring" },
    comeBack: { ru: function (x) { return "Следующее повторение через " + x + ". С перерывом запоминается надолго"; }, uz: function (x) { return "Keyingi takrorlash " + x + "dan keyin. Tanaffus bilan uzoq esda qoladi"; } },
    comeNow: { ru: function (n) { return "Уже пора повторить: " + n + ". Хватит одной короткой тренировки"; }, uz: function (n) { return "Takrorlash vaqti keldi: " + n + ". Bitta qisqa mashq yetarli"; } },
    durMin: { ru: function (n) { return n + " мин"; }, uz: function (n) { return n + " daqiqa"; } },
    durHour: { ru: function (n) { return n + " ч"; }, uz: function (n) { return n + " soat"; } },
    durDay: { ru: function (n) { return n + " дн"; }, uz: function (n) { return n + " kun"; } },
    sections: { ru: "Разделы меню", uz: "Menyu bo'limlari" },
    positions: {
      ru: function (n) { return n + " " + plRu(n, "позиция", "позиции", "позиций"); },
      uz: function (n) { return n + " ta pozitsiya"; }
    },
    expertTitle: { ru: "Граммовки", uz: "Grammovkalar" },
    expertSub: { ru: "Миллилитры и выход коктейлей", uz: "Kokteyllar millilitri va hajmi" },
    expertLevel: { ru: "Эксперт", uz: "Ekspert" },
    expertDesc: { ru: "Авторские и классические коктейли", uz: "Mualliflik va klassik kokteyllar" },
    errorsTitle: { ru: "Работа над ошибками", uz: "Xatolar ustida ishlash" },
    errorsSub: {
      ru: function (n) { return n ? n + " " + plRu(n, "позиция ждёт", "позиции ждут", "позиций ждут") + " повтора" : "Ошибок пока нет"; },
      uz: function (n) { return n ? n + " ta pozitsiya takrorni kutmoqda" : "Hozircha xato yo'q"; }
    },
    back: { ru: "Назад", uz: "Orqaga" },
    sectionWord: { ru: "Раздел", uz: "Bo'lim" },
    study: { ru: "Изучить", uz: "O'rganish" },
    studyDesc: { ru: "Карточки с наливом, составом и подсказкой", uz: "Quyish, tarkib va maslahatli kartochkalar" },
    train: { ru: "Тренировка", uz: "Mashq" },
    trainDescNew: { ru: "Начни отсюда: новое по 4 позиции, сразу собираешь сам", uz: "Shu yerdan boshlang: yangilari 4 tadan, darhol o'zingiz yig'asiz" },
    trainDesc: { ru: "Вопросы вперемешку, ошибки возвращаются", uz: "Aralash savollar, xatolar qaytib keladi" },
    exam: { ru: "Экзамен", uz: "Imtihon" },
    examDesc: { ru: "Без подсказок, как на приёмке", uz: "Maslahatsiz, xuddi qabuldagidek" },
    build: { ru: "Конструктор", uz: "Konstruktor" },
    buildDesc: { ru: "Собери напиток: верные ингредиенты наливаются в бокал", uz: "Ichimlikni yig'ing: to'g'ri ingredientlar bokalga quyiladi" },
    buildMode: { ru: "Конструктор", uz: "Konstruktor" },
    best: { ru: "лучший", uz: "eng yaxshi" },
    cheat: { ru: "Шпаргалка раздела", uz: "Bo'lim shpargalkasi" },
    cheatHint: { ru: "Закономерности, которые упрощают запоминание", uz: "Eslab qolishni osonlashtiradigan qonuniyatlar" },
    itemsTitle: { ru: "Позиции", uz: "Pozitsiyalar" },
    ingCount: {
      ru: function (n) { return n + " " + plRu(n, "ингредиент", "ингредиента", "ингредиентов"); },
      uz: function (n) { return n + " ta ingredient"; }
    },
    yield: { ru: "Выход", uz: "Hajmi" },
    ml: { ru: "мл", uz: "ml" },
    gr: { ru: "г", uz: "g" },
    drops: { ru: "кап", uz: "tomchi" },
    taste: { ru: "по вкусу", uz: "ta'bga ko'ra" },
    onTop: { ru: "on top", uz: "ustidan" },
    decaf: { ru: "Без кофеина", uz: "Kofeinsiz" },
    perServing: { ru: "на порцию", uz: "bir porsiya" },
    notes: { ru: "Ноты", uz: "Notalar" },
    howRemember: { ru: "Как запомнить", uz: "Qanday eslab qolish" },
    hookTag: { ru: "учебная ассоциация", uz: "o'quv assotsiatsiyasi" },
    checkBuild: { ru: "Собрать в конструкторе", uz: "Konstruktorda yig'ish" },
    composition: { ru: "Состав", uz: "Tarkibi" },
    buildThis: { ru: "Собрать этот напиток", uz: "Shu ichimlikni yig'ish" },
    practiceThis: { ru: "Потренировать эту позицию", uz: "Shu pozitsiyani mashq qilish" },
    checkYourself: { ru: "Проверить себя", uz: "O'zingizni tekshiring" },
    swipeHint: { ru: "Листай карточки", uz: "Kartochkalarni suring" },
    next: { ru: "Дальше", uz: "Keyingisi" },
    toResults: { ru: "К результатам", uz: "Natijalarga" },
    check: { ru: "Проверить", uz: "Tekshirish" },
    pour: { ru: "Налить", uz: "Quyish" },
    hint: { ru: "Подсказка", uz: "Yordam" },
    hintNote: { ru: "Подсказка считается ошибкой, позиция вернётся на повтор", uz: "Yordam xato hisoblanadi, pozitsiya takrorga qaytadi" },
    okWords: { ru: ["Верно!", "Точно!", "Браво!", "Отлично!", "Именно так!"], uz: ["To'g'ri!", "Aynan!", "Barakalla!", "Zo'r!", "Ofarin!"] },
    badWords: { ru: ["Не совсем", "Почти", "Запомним"], uz: ["Unchalik emas", "Deyarli", "Eslab qolamiz"] },
    correctAnswer: { ru: "Правильный ответ", uz: "To'g'ri javob" },
    yourAnswer: { ru: "Твой ответ", uz: "Sizning javobingiz" },
    missed: { ru: "забыл", uz: "unutildi" },
    extra: { ru: "лишнее", uz: "ortiqcha" },
    yesHas: { ru: "Да, есть", uz: "Ha, bor" },
    noHas: { ru: "Нет", uz: "Yo'q" },
    severalAnswers: { ru: "Ответов несколько, отметь все", uz: "Javoblar bir nechta, hammasini belgilang" },
    selectedN: {
      ru: function (n) { return "Выбрано: " + n; },
      uz: function (n) { return "Tanlandi: " + n; }
    },
    buildOverCocktail: { ru: "Собери коктейль", uz: "Kokteylni yig'ing" },
    buildOverDrink: { ru: "Собери напиток", uz: "Ichimlikni yig'ing" },
    buildHintTrain: {
      ru: function (n) { return "Выбери все " + n + " " + plRu(n, "ингредиент", "ингредиента", "ингредиентов") + ". Верные сразу наливаются в бокал"; },
      uz: function (n) { return "Barcha " + n + " ta ingredientni tanlang. To'g'rilari darhol bokalga quyiladi"; }
    },
    buildHintExam: { ru: "Отметь весь состав и нажми «Налить». Количество не подсказываем", uz: "Butun tarkibni belgilang va «Quyish»ni bosing. Soni aytilmaydi" },
    ready: {
      ru: function (n) { return n + " готов!"; },
      uz: function (n) { return n + " tayyor!"; }
    },
    mixFail: { ru: "Состав не совпал", uz: "Tarkib mos kelmadi" },
    pouring: { ru: "Наливаем", uz: "Quyilmoqda" },
    streak: { ru: "серия", uz: "seriya" },
    quitTitle: { ru: "Выйти из квиза?", uz: "Kvizdan chiqasizmi?" },
    quitText: { ru: "Все ответы уже сохранены в прогрессе.", uz: "Barcha javoblar progressda saqlangan." },
    quitYes: { ru: "Выйти", uz: "Chiqish" },
    quitNo: { ru: "Остаться", uz: "Qolish" },
    results: { ru: "Результат", uz: "Natija" },
    gradeA: { ru: "Отличный результат", uz: "A'lo natija" },
    gradeAText: { ru: "С таким результатом приёмка не страшна. Ника, богиня победы, на твоей стороне.", uz: "Bunday natija bilan qabul qo'rqinchli emas. G'alaba ma'budasi Nika siz tomonda." },
    gradeB: { ru: "Хороший результат", uz: "Yaxshi natija" },
    gradeBText: { ru: "Осталось чуть-чуть: прогони ошибки, и будет идеально.", uz: "Ozgina qoldi: xatolarni takrorlang, hammasi a'lo bo'ladi." },
    gradeC: { ru: "Нужно повторить", uz: "Takrorlash kerak" },
    gradeCText: { ru: "Открой «Изучить», потом «Конструктор». Ошибки будут возвращаться, пока не запомнишь.", uz: "«O'rganish»ni, keyin «Konstruktor»ni oching. Xatolar esda qolmaguncha qaytib keladi." },
    correctCount: { ru: "верных", uz: "to'g'ri" },
    bestStreak: { ru: "лучшая серия", uz: "eng uzun seriya" },
    timeSpent: { ru: "время", uz: "vaqt" },
    review: { ru: "Разбор ошибок", uz: "Xatolar tahlili" },
    noMistakes: { ru: "Ни одной ошибки.", uz: "Birorta ham xato yo'q." },
    retryErrors: { ru: "Прогнать ошибки", uz: "Xatolarni takrorlash" },
    again: { ru: "Ещё раз", uz: "Yana bir bor" },
    home: { ru: "На главную", uz: "Bosh sahifa" },
    namePrompt: { ru: "Как тебя зовут?", uz: "Ismingiz nima?" },
    nameHint: { ru: "Имя появится в сертификате, его можно показать на приёмке.", uz: "Ism sertifikatda chiqadi, uni qabulda ko'rsatish mumkin." },
    namePh: { ru: "Имя и фамилия", uz: "Ism va familiya" },
    startExam: { ru: "Начать экзамен", uz: "Imtihonni boshlash" },
    finalDesc: { ru: "30 вопросов по всем разделам, без подсказок", uz: "Barcha bo'limlar bo'yicha 30 ta savol, maslahatsiz" },
    certificate: { ru: "Сертификат", uz: "Sertifikat" },
    certText: { ru: "Итоговый экзамен по барному меню", uz: "Bar menyusi bo'yicha yakuniy imtihon" },
    certScreen: { ru: "Сделай скриншот и отправь руководителю", uz: "Skrinshot qiling va rahbarga yuboring" },
    sound: { ru: "Звук", uz: "Ovoz" },
    reset: { ru: "Сбросить прогресс", uz: "Progressni o'chirish" },
    resetConfirm: { ru: "Удалить весь прогресс и ошибки на этом устройстве?", uz: "Ushbu qurilmadagi barcha progress va xatolar o'chirilsinmi?" },
    resetYes: { ru: "Сбросить", uz: "O'chirish" },
    cancel: { ru: "Отмена", uz: "Bekor qilish" },
    langLabel: { ru: "Язык", uz: "Til" },
    toHome: { ru: "На главную", uz: "Bosh sahifaga" },
    close: { ru: "Закрыть", uz: "Yopish" },
    prev: { ru: "Предыдущая", uz: "Oldingi" },
    nextCard: { ru: "Следующая", uz: "Keyingi" },
    replay: { ru: "Налить заново", uz: "Qayta quyish" },
    progress: { ru: "Прогресс", uz: "Progress" },
    question: { ru: "Вопрос", uz: "Savol" },
    ofN: {
      ru: function (a, b) { return a + " из " + b; },
      uz: function (a, b) { return b + " tadan " + a; }
    },
    garnish: { ru: "гарнир", uz: "bezak" },
    sectionsCount: {
      ru: function (n) { return n + " " + plRu(n, "раздел", "раздела", "разделов"); },
      uz: function (n) { return n + " ta bo'lim"; }
    },
    allPositions: {
      ru: function (n) { return n + " " + plRu(n, "позиция", "позиции", "позиций") + " в меню"; },
      uz: function (n) { return "Menyuda " + n + " ta pozitsiya"; }
    },
    endlessTitle: { ru: "Бесконечный квиз", uz: "Cheksiz kviz" },
    endlessSub: { ru: "Весь бар подряд, пока сам не остановишь. Слабые места выпадают чаще", uz: "Butun bar ketma-ket, o'zingiz to'xtatmaguncha. Zaif joylar tez-tez chiqadi" },
    endlessBest: { ru: function (n) { return "Рекорд серии: " + n; }, uz: function (n) { return "Seriya rekordi: " + n; } },
    endlessMode: { ru: "Бесконечный квиз", uz: "Cheksiz kviz" },
    endlessStop: { ru: "Закончить и посмотреть итог", uz: "Tugatish va natijani ko'rish" },
    endlessQuit: { ru: "Закончить квиз?", uz: "Kvizni tugatasizmi?" },
    endlessQuitText: { ru: "Покажу итог: сколько ответов, точность и лучшая серия.", uz: "Natijani ko'rsataman: javoblar soni, aniqlik va eng yaxshi seriya." },
    endlessYes: { ru: "К итогу", uz: "Natijaga" },
    pathTitle: { ru: "Как выучить меню", uz: "Menyuni qanday o'rganish" },
    pathNow: { ru: "ты здесь", uz: "siz shu yerdasiz" },
    path1: { ru: "Познакомься", uz: "Tanishing" },
    path1d: { ru: function (a, b) { return "Новые позиции идут по 4: смотришь налив и сразу собираешь сам. Пройдено " + a + " из " + b; }, uz: function (a, b) { return "Yangi pozitsiyalar 4 tadan: quyilishini ko'rasiz va darhol o'zingiz yig'asiz. O'tildi: " + a + " / " + b; } },
    path2: { ru: "Закрепи", uz: "Mustahkamlang" },
    path2d: { ru: function (a, b) { return "Позиции сами возвращаются через 10 минут, 6 часов, день, 3 дня и неделю. Освоено " + a + " из " + b; }, uz: function (a, b) { return "Pozitsiyalar 10 daqiqa, 6 soat, 1 kun, 3 kun va bir haftadan keyin o'zi qaytadi. O'zlashtirildi: " + a + " / " + b; } },
    path3: { ru: "Сдай", uz: "Topshiring" },
    path3d: { ru: function (p) { return "Итоговый экзамен по всему бару, без цветных подсказок." + (p != null ? " Лучший результат " + p + "%" : " Нужно от 90%"); }, uz: function (p) { return "Butun bar bo'yicha yakuniy imtihon, rangli maslahatlarsiz." + (p != null ? " Eng yaxshi natija " + p + "%" : " 90% dan yuqori kerak"); } },
    madeFor: { ru: "Сделано для моей любимой девочки", uz: "Mening sevgilim uchun yaratildi" },
    madeName: { ru: "Саши", uz: "Sasha" },
    loveHer: { ru: "Люблю её", uz: "Uni sevaman" },
    tourSkip: { ru: "Пропустить", uz: "O'tkazib yuborish" },
    tourNext: { ru: "Дальше", uz: "Keyingi" },
    tourBack: { ru: "Назад", uz: "Orqaga" },
    tourDone: { ru: "Начать", uz: "Boshlash" },
    tourReplay: { ru: "Как тут всё устроено", uz: "Bu yerda nima qayerda" },
    tour0t: { ru: "Здесь учат руками", uz: "Bu yerda qo'l bilan o'rganiladi" },
    tour0d: { ru: "Выбираешь ингредиент, и он наливается в бокал. Состав запоминают глаза и руки, зубрить не придётся.", uz: "Ingredientni tanlaysiz, u qadahga quyiladi. Tarkibni ko'z va qo'l eslab qoladi, yodlash shart emas." },
    tour1t: { ru: "Одна кнопка на каждый день", uz: "Har kun uchun bitta tugma" },
    tour1d: { ru: "Она сама решает, что сейчас полезнее: новые позиции, повторение или слабые места. Не знаешь, с чего начать, жми её.", uz: "U hozir nima foydaliroq ekanini o'zi tanlaydi: yangi pozitsiyalar, takrorlash yoki zaif joylar. Nimadan boshlashni bilmasangiz, shuni bosing." },
    tour2t: { ru: "Сколько уже в голове", uz: "Qancha yodda qoldi" },
    tour2d: { ru: "Освоено, пора повторить и лучший экзамен. Позиция освоена, когда ты вспомнил её несколько раз с паузами, а не подряд.", uz: "O'zlashtirilgan, takrorlash vaqti va eng yaxshi imtihon. Pozitsiya ketma-ket emas, tanaffuslar bilan bir necha marta eslanganda o'zlashtiriladi." },
    tour3t: { ru: "Три шага до приёмки", uz: "Qabulgacha uch qadam" },
    tour3d: { ru: "Познакомься, закрепи, сдай. Синяя метка показывает, где ты сейчас и что осталось.", uz: "Tanishing, mustahkamlang, topshiring. Ko'k belgi hozir qayerda ekaningizni va nima qolganini ko'rsatadi." },
    tour4t: { ru: "Когда есть пять минут", uz: "Besh daqiqa bo'lsa" },
    tour4d: { ru: "Весь бар подряд, без конца. Останавливаешься сам, рекорд серии сохраняется.", uz: "Butun bar ketma-ket, cheksiz. O'zingiz to'xtatasiz, seriya rekordi saqlanadi." },
    tour5t: { ru: "Меню по разделам", uz: "Bo'limlar bo'yicha menyu" },
    tour5d: { ru: "Внутри каждого: учить, собрать коктейль, экзамен и карточки. Язык, звук и эта подсказка живут наверху.", uz: "Har birida: o'rganish, kokteyl yig'ish, imtihon va kartochkalar. Til, ovoz va shu yordam yuqorida." },
    bookTitle: { ru: "Карта бара", uz: "Bar xaritasi" },
    bookSub: { ru: function (n) { return "Все " + n + " позиций на одной странице: состав и что рассказать гостю"; }, uz: function (n) { return "Barcha " + n + " pozitsiya bitta sahifada: tarkib va mehmonga nima aytish"; } },
    bookLead: { ru: function (n) { return "Все " + n + " позиций подряд. Состав, выход и короткая история, которую можно рассказать гостю."; }, uz: function (n) { return "Barcha " + n + " pozitsiya ketma-ket. Tarkib, hajm va mehmonga aytib berish mumkin bo'lgan qisqa hikoya."; } },
    bookSearch: { ru: "Название или ингредиент: джин, мята", uz: "Nomi yoki ingredient: jin, yalpiz" },
    bookTest: { ru: "Проверь себя", uz: "O'zingizni sinang" },
    bookVeil: { ru: "Вспомни состав, потом нажми", uz: "Tarkibni eslang, keyin bosing" },
    bookStory: { ru: "Рассказать гостю", uz: "Mehmonga aytish" },
    bookOpen: { ru: "Смотреть налив", uz: "Quyilishini ko'rish" },
    bookEmpty: { ru: "Ничего не нашлось. Попробуй другое слово.", uz: "Hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring." },
    bookFound: { ru: function (n) { return "Найдено: " + n; }, uz: function (n) { return "Topildi: " + n; } },
    bookNote: { ru: "Истории: общеизвестные факты и легенды о напитках. В техкарту бара они не входят, состав и граммовки взяты из неё.", uz: "Hikoyalar: ichimliklar haqidagi mashhur faktlar va rivoyatlar. Ular bar texkartasiga kirmaydi, tarkib va grammovkalar esa undan olingan." },
    wrongFrom: { ru: function (n) { return "это из: " + n; }, uz: function (n) { return n + " tarkibidan"; } },
    wrongNone: { ru: "такого в нашем баре нет", uz: "barimizda bunday narsa yo'q" },
    recall: { ru: "Устный ответ", uz: "Og'zaki javob" },
    recallDesc: { ru: "Как на приёмке: называешь состав вслух, открываешь и оцениваешь себя", uz: "Qabuldagidek: tarkibni ovoz chiqarib aytasiz, ochasiz va o'zingizni baholaysiz" },
    rcAsk: { ru: function (n) { return "Назови вслух все ингредиенты: их " + n + ". Потом открой и сверь."; }, uz: function (n) { return "Barcha ingredientlarni ovoz chiqarib ayting: ular " + n + " ta. Keyin oching va solishtiring."; } },
    rcAskMl: { ru: function (n) { return "Назови вслух все ингредиенты с граммовками и выход. Ингредиентов: " + n + ". Потом открой и сверь."; }, uz: function (n) { return "Barcha ingredientlarni grammovkasi bilan va chiqishini ovoz chiqarib ayting. Ingredientlar: " + n + " ta. Keyin oching va solishtiring."; } },
    rcAskTea: { ru: "Назови вслух тип чая, граммовку и вкус. Потом открой и сверь.", uz: "Choy turi, grammovkasi va ta'mini ovoz chiqarib ayting. Keyin oching va solishtiring." },
    rcShow: { ru: "Показать ответ", uz: "Javobni ko'rsatish" },
    rcHow: { ru: "Как ответил?", uz: "Qanday javob berdingiz?" },
    rc0: { ru: "Не вспомнил", uz: "Eslolmadim" },
    rc1: { ru: "С ошибками", uz: "Xato bilan" },
    rc2: { ru: "Без ошибок", uz: "Xatosiz" },
    rcWhy: { ru: "Оценивай честно: от этого зависит, когда позиция вернётся на повторение.", uz: "Halol baholang: pozitsiya qachon takrorlashga qaytishi shunga bog'liq." },
    rcDone: { ru: "Круг пройден", uz: "Davra tugadi" },
    rcNoteWeak: { ru: "Слабые позиции уже стоят в очереди на повторение. Пройди их ещё раз, пока свежо.", uz: "Zaif pozitsiyalar takrorlash navbatida turibdi. Yodda turganida ularni yana bir bor o'ting." },
    rcNoteOk: { ru: "Всё названо без ошибок. Позиции вернутся позже, чтобы закрепить.", uz: "Hammasi xatosiz aytildi. Mustahkamlash uchun pozitsiyalar keyinroq qaytadi." },
    rcAgain: { ru: function (n) { return "Ещё круг по слабым: " + n; }, uz: function (n) { return "Zaiflar bo'yicha yana davra: " + n; } },
    rcBack: { ru: "К разделу", uz: "Bo'limga qaytish" },
    introSkip: { ru: "Коснись, чтобы войти", uz: "Kirish uchun bosing" },
    dedicNote: { ru: "Каждый бокал здесь налит с любовью", uz: "Bu yerdagi har bir qadah muhabbat bilan quyilgan" },
    footer: {
      ru: "Составы и граммовки взяты из техкарты бара (Menu Drinks v8). Блок «Как запомнить» содержит учебные ассоциации и не входит в рецептуру.",
      uz: "Tarkib va grammovkalar bar texkartasidan olingan (Menu Drinks v8). «Qanday eslab qolish» bloki o'quv assotsiatsiyalari, retsepturaga kirmaydi."
    },
    errorsScreenTitle: { ru: "Что стоит повторить", uz: "Nimani takrorlash kerak" },
    errorsScreenText: { ru: "Позиция уходит из списка после двух верных ответов подряд.", uz: "Pozitsiya ketma-ket ikki to'g'ri javobdan keyin ro'yxatdan chiqadi." },
    confuses: { ru: "Путаешь с", uz: "Adashtirasiz" },
    forgets: { ru: "Забываешь", uz: "Unutasiz" },
    addsExtra: { ru: "Добавляешь лишнее", uz: "Ortiqcha qo'shasiz" },
    errTimes: {
      ru: function (n) { return n + " " + plRu(n, "ошибка", "ошибки", "ошибок"); },
      uz: function (n) { return n + " ta xato"; }
    },
    startErrors: { ru: "Начать повтор", uz: "Takrorlashni boshlash" },
    errorsEmptyTitle: { ru: "Чисто!", uz: "Toza!" },
    errorsEmptyText: { ru: "Пройди тренировку или экзамен. Если где-то ошибёшься, позиция появится здесь.", uz: "Mashq yoki imtihondan o'ting. Xato qilsangiz, pozitsiya shu yerda paydo bo'ladi." },
    smartTitle: { ru: "Умная тренировка", uz: "Aqlli mashq" },
    expertMode: { ru: "Граммовки", uz: "Grammovkalar" },
    finalMode: { ru: "Итоговый экзамен", uz: "Yakuniy imtihon" },
    errorsMode: { ru: "Работа над ошибками", uz: "Xatolar ustida ishlash" },

    /* типы вопросов (надзаголовки) */
    q_pickDrink: { ru: "Узнай по составу", uz: "Tarkibidan toping" },
    q_hasIngredient: { ru: "Состав", uz: "Tarkib" },
    q_notIngredient: { ru: "Найди лишнее", uz: "Ortiqchasini toping" },
    q_multi: { ru: "Весь состав", uz: "Butun tarkib" },
    q_where: { ru: "Где это есть?", uz: "Bu qayerda bor?" },
    q_tf: { ru: "Да или нет", uz: "Ha yoki yo'q" },
    q_build: { ru: "Конструктор", uz: "Konstruktor" },
    q_mlOf: { ru: "Граммовка", uz: "Grammovka" },
    q_yieldOf: { ru: "Выход", uz: "Hajm" },
    q_mostOf: { ru: "Пропорции", uz: "Nisbatlar" },
    q_whichMl: { ru: "Граммовка", uz: "Grammovka" },
    q_teaByDesc: { ru: "Чайная карта", uz: "Choy kartasi" },
    q_teaType: { ru: "Чайная карта", uz: "Choy kartasi" },
    q_teaGrams: { ru: "Граммовка чая", uz: "Choy grammovkasi" },
    q_teaNotes: { ru: "Вкус", uz: "Ta'm" },
    q_teaDecaf: { ru: "Без кофеина", uz: "Kofeinsiz" },
    q_teaHerbal: { ru: "Травяной сбор", uz: "O'simlik yig'masi" },

    /* формулировки вопросов */
    p_pickDrink: { ru: "Какой это напиток?", uz: "Bu qaysi ichimlik?" },
    p_hasIngredient: {
      ru: function (d) { return "Что входит в «" + d + "»?"; },
      uz: function (d) { return "«" + d + "» tarkibiga nima kiradi?"; }
    },
    p_notIngredient: {
      ru: function (d) { return "Чего НЕТ в «" + d + "»?"; },
      uz: function (d) { return "«" + d + "» tarkibida nima YO'Q?"; }
    },
    p_multi: {
      ru: function (d) { return "Отметь весь состав «" + d + "»"; },
      uz: function (d) { return "«" + d + "»: butun tarkibni belgilang"; }
    },
    p_where: {
      ru: function (i) { return "В каких напитках есть «" + i + "»?"; },
      uz: function (i) { return "Qaysi ichimliklarda «" + i + "» bor?"; }
    },
    p_tf: {
      ru: function (d, i) { return "В «" + d + "» есть «" + i + "»?"; },
      uz: function (d, i) { return "«" + d + "» tarkibida «" + i + "» bormi?"; }
    },
    p_mlOf: {
      ru: function (d, i) { return "Сколько «" + i + "» в «" + d + "»?"; },
      uz: function (d, i) { return "«" + d + "» tarkibida «" + i + "» qancha?"; }
    },
    p_yieldOf: {
      ru: function (d) { return "Какой выход у «" + d + "»?"; },
      uz: function (d) { return "«" + d + "» hajmi qancha?"; }
    },
    p_mostOf: {
      ru: function (d) { return "Чего больше всего в «" + d + "»?"; },
      uz: function (d) { return "«" + d + "» tarkibida nima eng ko'p?"; }
    },
    p_whichMl: {
      ru: function (d, n) { return "Что идёт в «" + d + "» в объёме " + n + " мл?"; },
      uz: function (d, n) { return "«" + d + "» tarkibida qaysi ingredient " + n + " ml?"; }
    },
    p_teaByDesc: { ru: "Какой чай так описан?", uz: "Qaysi choy shunday ta'riflangan?" },
    p_teaType: {
      ru: function (t) { return "Что такое «" + t + "»?"; },
      uz: function (t) { return "«" + t + "» nima?"; }
    },
    p_teaGrams: {
      ru: function (t) { return "Сколько грамм на порцию «" + t + "»?"; },
      uz: function (t) { return "«" + t + "» bir porsiyasi necha gramm?"; }
    },
    p_teaNotes: {
      ru: function (t) { return "Какие ноты у «" + t + "»?"; },
      uz: function (t) { return "«" + t + "» qanday ta'm notalariga ega?"; }
    },
    p_teaDecaf: { ru: "Отметь все сорта без кофеина", uz: "Kofeinsiz barcha navlarni belgilang" },
    p_teaHerbal: { ru: "Что входит в травяной сбор?", uz: "O'simlik yig'masiga nimalar kiradi?" },

    /* пояснения в разборе */
    x_isDrink: {
      ru: function (d) { return "Это «" + d + "»."; },
      uz: function (d) { return "Bu «" + d + "»."; }
    },
    x_has: {
      ru: function (d, i) { return "«" + i + "» есть в составе «" + d + "»."; },
      uz: function (d, i) { return "«" + i + "» «" + d + "» tarkibida bor."; }
    },
    x_hasNot: {
      ru: function (d, i) { return "«" + i + "» в «" + d + "» нет."; },
      uz: function (d, i) { return "«" + d + "» tarkibida «" + i + "» yo'q."; }
    },
    x_where: {
      ru: function (i) { return "«" + i + "» есть в:"; },
      uz: function (i) { return "«" + i + "» quyidagilarda bor:"; }
    },
    x_ml: {
      ru: function (d, i, v) { return "В «" + d + "» идёт " + v + " «" + i + "»."; },
      uz: function (d, i, v) { return "«" + d + "» tarkibida " + v + " «" + i + "»."; }
    },
    x_yield: {
      ru: function (d, v) { return "Выход «" + d + "»: " + v + "."; },
      uz: function (d, v) { return "«" + d + "» hajmi: " + v + "."; }
    },
    x_decaf: { ru: "Без кофеина: Гречишный, Ройбуш, Травяной сбор.", uz: "Kofeinsiz: Marjumak, Roybush, O'simlik yig'masi." }
  };
})();
