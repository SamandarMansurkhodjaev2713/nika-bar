/* =========================================================================
   NIKA · Карта бара: что рассказать гостю
   Короткие истории о названии, происхождении и вкусе. Это общие факты
   и легенды о напитках, а не часть техкарты: в рецептуру не входят.
   ========================================================================= */
(function () {
  "use strict";
  var N = window.NIKA;
  function S(ru, uz) { return { ru: ru, uz: uz }; }

  N.STORY = {
    /* I. Авторские */
    parfenon: S(
      "Парфенон, храм богини Афины на афинском Акрополе, построен из белого мрамора в V веке до нашей эры. Коктейль такой же светлый: белое вино, грейпфрут и плотная шапка пены.",
      "Parfenon Afina akropolidagi ma'buda Afina ibodatxonasi, miloddan avvalgi V asrda oq marmardan qurilgan. Kokteyl ham shunday oqish: oq vino, greypfrut va qalin ko'pik."),
    kaliste: S(
      "Каллисте, «прекраснейшая»: так в древности называли остров Санторини, знаменитый виноградниками на вулканической почве. Во вкусе виноград, персик и травяная свежесть джина.",
      "Kalliste, «eng go'zal»: qadimda vulqon tuprog'idagi uzumzorlari bilan mashhur Santorini oroli shunday atalgan. Ta'mida uzum, shaftoli va jinning o'tli tetikligi."),
    nazar: S(
      "Назар, синий стеклянный «глаз»: оберег от сглаза, который вешают у входа в дом в Турции и Греции. Коктейль повторяет его цвета: глубокий синий под белой пеной.",
      "Nazar, ko'k shisha «ko'z»: Turkiya va Gretsiyada uy eshigiga osiladigan ko'zmunchoq. Kokteyl uning ranglarini takrorlaydi: oq ko'pik ostida to'q ko'k."),
    amfora: S(
      "Амфора, глиняный сосуд с двумя ручками: в таких древние греки хранили и перевозили вино и оливковое масло. Вкус: миндаль, лимонная кислинка и лёгкая горчинка Campari.",
      "Amfora, ikki dastali sopol idish: qadimgi yunonlar unda vino va zaytun moyini saqlagan va tashigan. Ta'mi: bodom, limon nordonligi va Campari'ning yengil achchiqligi."),
    chayfendi: S(
      "Название созвучно турецкому «эфенди», вежливому обращению «господин». Чая внутри нет: это игристый коктейль с мятой, манго и холодком эвкалипта.",
      "Nomi turkcha «afandi», ya'ni hurmatli «janob» murojaatiga ohangdosh. Ichida choy yo'q: bu yalpiz, mango va evkalipt salqinligi bilan ko'pikli kokteyl."),
    zevs: S(
      "Зевс, верховный бог древних греков: повелитель грома и молний, правил с вершины Олимпа. Коктейль под стать: крепкий и тёмный, с чёрной смородиной, какао и бобами тонка.",
      "Zevs, qadimgi yunonlarning oliy xudosi: momaqaldiroq va chaqmoq hukmdori, Olimp cho'qqisidan hukm surgan. Kokteyl ham shunga mos: kuchli va to'q, qora smorodina, kakao va tonka bilan."),
    skifos: S(
      "Скифос, глубокая древнегреческая чаша для вина с двумя ручками. Коктейль подаётся в такой же чаше: красное вино с тимьяном, бренди и малина.",
      "Skifos, ikki dastali chuqur qadimgi yunon vino kosasi. Kokteyl xuddi shunday kosada beriladi: tog'jambilli qizil vino, brendi va malina."),
    ikram: S(
      "Икрам по-турецки значит «угощение»: то, чем хозяин от души встречает гостя. Самый щедрый коктейль карты, светлый и свежий: жасмин, алоэ и зелёное яблоко.",
      "Ikram turkchada «siylov» degani: mezbon mehmonni chin dildan kutib oladigan narsa. Kartadagi eng saxiy kokteyl, yorug' va tetik: yasmin, aloe va yashil olma."),

    /* II. Классика */
    aperol: S(
      "Апероль придумали братья Барбьери в Падуе в 1919 году. А «шприц» пошёл от австрийцев, которые в XIX веке разбавляли венецианское вино: spritzen по-немецки значит «брызнуть».",
      "Aperolni 1919 yilda Paduyada aka-uka Barbyerilar yaratgan. «Shprits» esa XIX asrda Venetsiya vinosini suyultirgan avstriyaliklardan qolgan: nemischa spritzen «sachratmoq» degani."),
    whiskeySour: S(
      "Один из старейших коктейлей: рецепт напечатан ещё в 1862 году в книге американского бармена Джерри Томаса. Формула «крепкое, кислое, сладкое» с тех пор не менялась.",
      "Eng qadimgi kokteyllardan biri: retsepti 1862 yildayoq amerikalik barmen Jerri Tomas kitobida bosilgan. «Kuchli, nordon, shirin» formulasi o'shandan beri o'zgarmagan."),
    negroni: S(
      "По легенде, Флоренция, 1919 год: граф Камилло Негрони попросил бармена сделать его «Американо» покрепче и налить джин вместо содовой. Так появился коктейль с его именем.",
      "Rivoyatga ko'ra, Florensiya, 1919 yil: graf Kamillo Negroni barmendan «Amerikano»sini kuchliroq qilishni, gazli suv o'rniga jin quyishni so'ragan. Uning nomidagi kokteyl shunday paydo bo'lgan."),
    daiquiri: S(
      "Назван по имени шахтёрского посёлка Дайкири на Кубе. По легенде, около 1898 года его смешал американский инженер Дженнингс Кокс. Любимый коктейль Эрнеста Хемингуэя.",
      "Kubadagi Daykiri konchilar qishlog'i nomi bilan atalgan. Rivoyatga ko'ra, taxminan 1898 yilda uni amerikalik muhandis Jennings Koks aralashtirgan. Ernest Xemingueyning sevimli kokteyli."),
    margarita: S(
      "Родом из Мексики 1930–40-х годов, автора точно не знает никто: легенд не меньше пяти. Margarita по-испански значит «маргаритка».",
      "Vatani 1930–40-yillar Meksikasi, muallifini aniq hech kim bilmaydi: rivoyatlar beshtadan kam emas. Margarita ispanchada «moychechak» degani."),
    ginTonic: S(
      "Родился в британской Индии XIX века: офицеры пили горький хинин от малярии и смягчали его джином. Лекарство давно в прошлом, а сочетание осталось.",
      "XIX asrda Britaniya Hindistonida tug'ilgan: zobitlar bezgakka qarshi achchiq xinin ichib, uni jin bilan yumshatgan. Dori allaqachon o'tmishda qoldi, uyg'unlik esa saqlanib qoldi."),
    longIsland: S(
      "Назван в честь острова Лонг-Айленд в штате Нью-Йорк. Самая известная версия: в 1972 году его придумал бармен Роберт Батт для конкурса коктейлей. Чая в составе нет.",
      "Nyu-York shtatidagi Long-Aylend oroli sharafiga atalgan. Eng mashhur talqin: 1972 yilda uni barmen Robert Batt kokteyllar tanlovi uchun o'ylab topgan. Tarkibida choy yo'q."),

    /* III. Лимонады */
    strawberryMango: S(
      "Самый понятный лимонад карты: сладкая клубника, спелое манго и лимонная кислинка. Его удобно предлагать, когда гость не знает, что выбрать.",
      "Kartadagi eng tushunarli limonad: shirin qulupnay, pishgan mango va limon nordonligi. Mehmon nima tanlashni bilmaganda taklif qilish qulay."),
    citrusPassion: S(
      "Три цитруса и маракуйя: яркий, кисло-сладкий, хорошо освежает. Маракуйя родом из Южной Америки, её ещё называют «фруктом страсти».",
      "Uchta sitrus va marakuyya: yorqin, nordon-shirin, yaxshi tetiklashtiradi. Marakuyyaning vatani Janubiy Amerika, uni «ehtiros mevasi» ham deyishadi."),
    raspPistachio: S(
      "Малина и ореховая фисташка: десертный лимонад с мягкой кислинкой. Подойдёт тем, кто любит сладкое, но не приторное.",
      "Malina va yong'oqli pista: yumshoq nordonlikka ega desert limonadi. Shirinni yoqtiradigan, lekin haddan ziyod shirinni xohlamaydiganlarga mos."),
    saganApple: S(
      "Саган-дайля, ароматная горная трава из Сибири: в Бурятии её издавна заваривают как бодрящий чай. Здесь она с яблоком и под малиновой пеной.",
      "Sagan-dayla, Sibirning xushbo'y tog' o'ti: Buryatiyada uni azaldan tetiklashtiruvchi choy sifatida damlashadi. Bu yerda u olma bilan va malina ko'pigi ostida."),
    strawberryMintSour: S(
      "Сауэр, от английского sour, «кислый»: стиль «кислое со сладким» под шапкой пены. Здесь клубника, мята и травяной вермут.",
      "Sauer, inglizcha sour, «nordon» so'zidan: ko'pik ostidagi «nordon-shirin» uslub. Bu yerda qulupnay, yalpiz va o'tli vermut."),
    aloeFeijoa: S(
      "Фейхоа, зелёная ягода родом из Южной Америки: по вкусу что-то между клубникой и ананасом. С алоэ получается свежий, не приторный спритц.",
      "Feyxoa, vatani Janubiy Amerika bo'lgan yashil meva: ta'mi qulupnay va ananas oralig'ida. Aloe bilan tetik, haddan ziyod shirin bo'lmagan spritz chiqadi."),

    /* IV. Red Bull */
    rbPomVanilla: S(
      "Red Bull появился в Австрии в 1987 году, а идею его создатель привёз из Таиланда. Здесь энергетик с гранатом и ванилью, зёрна граната ложатся на дно.",
      "Red Bull 1987 yilda Avstriyada paydo bo'lgan, g'oyasini esa yaratuvchisi Tailanddan olib kelgan. Bu yerda energetik anor va vanil bilan, anor donalari tubiga cho'kadi."),
    rbGrapefruitMint: S(
      "На Red Bull без сахара: горьковатый грейпфрут и свежая мята. Самый лёгкий и освежающий из трёх.",
      "Shakarsiz Red Bull asosida: achchiqroq greypfrut va yangi yalpiz. Uchtasi ichida eng yengil va tetiklashtiruvchisi."),
    gin97: S(
      "Джин с энергетиком и лаймом. Единственный напиток с алкоголем в этом разделе: об этом стоит сказать гостю заранее.",
      "Energetik va laymli jin. Bu bo'limdagi yagona alkogolli ichimlik: buni mehmonga oldindan aytgan ma'qul."),

    /* V. Авторский чай */
    icedAloeApple: S(
      "Ганпаудер, «порох»: китайский зелёный чай, листья которого скручены в тугие шарики, похожие на дробь. Подаётся холодным, с яблоком и алоэ.",
      "Ganpauder, «porox»: barglari sochma o'qqa o'xshash zich sharchalarga o'ralgan Xitoy ko'k choyi. Sovuq holda, olma va aloe bilan beriladi."),
    puerhGingerPom: S(
      "Пуэр, выдержанный чай из китайской провинции Юньнань: его прессуют в «блины» и хранят годами. Здесь он с имбирём, мятой и каркаде: согревает.",
      "Puer, Xitoyning Yunnan viloyatidan yillantirilgan choy: uni «kulcha» qilib presslab, yillab saqlashadi. Bu yerda zanjabil, yalpiz va karkade bilan: isitadi."),
    rooibosGrapefruit: S(
      "Ройбуш, «красный куст», растёт только в горах Седерберг в ЮАР. В самом ройбуше нет кофеина, поэтому его часто выбирают на вечер.",
      "Roybush, «qizil buta», faqat JARdagi Sederberg tog'larida o'sadi. Roybushning o'zida kofein yo'q, shuning uchun uni ko'pincha kechqurunga tanlashadi."),
    lindenCherryGrape: S(
      "Липовый цвет веками заваривают как согревающий напиток. Здесь к нему добавлены вишня, чёрная смородина и специи: ягодный, пряный, для прохладного вечера.",
      "Jo'ka gulini asrlar davomida isituvchi ichimlik sifatida damlashadi. Bu yerda unga olcha, qora smorodina va ziravorlar qo'shilgan: rezavorli, xushbo'y, salqin oqshom uchun."),
    saganMix: S(
      "Название саган-дайля переводят с бурятского как «белое крыло». Траву собирают в горах Сибири и добавляют к чёрному чаю щепоткой: аромат яркий, ягодный.",
      "Sagan-dayla nomini buryat tilidan «oq qanot» deb tarjima qilishadi. O'tni Sibir tog'larida terib, qora choyga chimdim qo'shishadi: hidi yorqin, rezavorli."),

    /* VI. Кофе */
    jezva: S(
      "Кофе в джезве варят на Востоке больше пяти веков, а турецкая кофейная традиция внесена в список наследия ЮНЕСКО. Оливки рядом: греческий акцент.",
      "Jezvada qahva Sharqda besh asrdan ortiq qaynatiladi, turk qahva an'anasi esa YUNESKO merosi ro'yxatiga kiritilgan. Yonidagi zaytun: yunoncha urg'u."),
    pistachioLatte: S(
      "Latte по-итальянски просто «молоко». Морская соль не делает кофе солёным: она подчёркивает сладость фисташки.",
      "Latte italyanchada shunchaki «sut» degani. Dengiz tuzi qahvani sho'r qilmaydi: u pistaning shirinligini ta'kidlaydi."),
    rafHalva: S(
      "Раф придумали в Москве в 1990-е: по легенде, в кофейне Coffee Bean гость по имени Рафаэль попросил взбить эспрессо со сливками. У нас раф на молоке и с арахисовой халвой.",
      "Rafni 1990-yillarda Moskvada o'ylab topishgan: rivoyatga ko'ra, Coffee Bean qahvaxonasida Rafael ismli mehmon espressoni qaymoq bilan ko'pirtirishni so'ragan. Bizda raf sutda va yeryong'oq holvasi bilan."),

    /* VII. Виды чая */
    milkOolong: S(
      "Улун, чай «между» зелёным и чёрным. Родиной молочного улуна считают Тайвань и сорт Цзинь Сюань: за мягкую сливочную ноту его и полюбили.",
      "Ulun, ko'k va qora choy «orasidagi» choy. Sutli ulunning vatani Tayvan va Szin Syuan navi hisoblanadi: uni aynan yumshoq qaymoqli notasi uchun sevishadi."),
    buckwheat: S(
      "Гречишный чай любят в Китае, Корее и Японии. Это обжаренные зёрна татарской гречихи: кофеина нет, поэтому его часто берут на вечер.",
      "Marjumak choyini Xitoy, Koreya va Yaponiyada yaxshi ko'rishadi. Bu tatar marjumagining qovurilgan donlari: kofein yo'q, shuning uchun ko'pincha kechqurunga olishadi."),
    rooibosTea: S(
      "Ройбуш на языке африкаанс значит «красный куст». Растёт только в ЮАР, в горах Седерберг. Кофеина в нём нет.",
      "Roybush afrikaans tilida «qizil buta» degani. Faqat JARda, Sederberg tog'larida o'sadi. Unda kofein yo'q."),
    daHongPao: S(
      "«Большой красный халат» с гор Уишань. По одной из легенд, чиновник вылечился этим чаем и в благодарность укрыл чайные кусты своим красным халатом.",
      "Uishan tog'laridan «Katta qizil to'n». Rivoyatlardan biriga ko'ra, amaldor shu choy bilan tuzalib, minnatdorchilik sifatida choy butalarini qizil to'ni bilan yopgan."),
    herbal: S(
      "Травяной сбор без чайного листа: мята, шиповник и цитрусовые ноты. Кофеина нет, поэтому хорошо подходит после ужина.",
      "Choy bargisiz o'simlik yig'masi: yalpiz, na'matak va sitrus notalari. Kofein yo'q, shuning uchun kechki ovqatdan keyin juda mos."),
    jasmine: S(
      "Жасминовый чай делают в Китае около тысячи лет: зелёный чай несколько ночей перекладывают свежими цветами, пока лист не впитает аромат.",
      "Yasmin choyi Xitoyda ming yilga yaqin tayyorlanadi: ko'k choy bir necha kecha yangi gullar bilan qatlanadi, barg hidni shimib olguncha."),
    gunpowderTea: S(
      "Ганпаудер, «порох»: листья скручены в плотные шарики, похожие на старинную дробь. Именно на нём заваривают знаменитый марокканский мятный чай.",
      "Ganpauder, «porox»: barglari qadimgi sochma o'qqa o'xshash zich sharchalarga o'ralgan. Mashhur Marokash yalpizli choyi aynan shu choyda damlanadi."),
    earlGrey: S(
      "Назван в честь графа Чарльза Грея, премьер-министра Великобритании 1830-х годов. Чёрный чай с маслом бергамота, цитруса из Южной Италии.",
      "1830-yillardagi Buyuk Britaniya bosh vaziri graf Charlz Grey sharafiga atalgan. Janubiy Italiya sitrusi bo'lgan bergamot moyi qo'shilgan qora choy."),
    assam: S(
      "Ассам, штат на северо-востоке Индии в долине реки Брахмапутры. Крепкий солодовый чай, основа «английского завтрака»: хорош с молоком.",
      "Assam, Hindiston shimoli-sharqida, Braxmaputra daryosi vodiysidagi shtat. Kuchli, solodli choy, «ingliz nonushtasi»ning asosi: sut bilan yaxshi ketadi.")
  };
})();
