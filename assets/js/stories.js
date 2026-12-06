/* =========================================================================
   NIKA · Карта бара: что рассказать гостю
   Короткие истории о названии, происхождении и вкусе. Это общеизвестные
   факты и легенды о напитках, а не часть техкарты: в рецептуру не входят.
   ========================================================================= */
(function () {
  "use strict";
  var N = window.NIKA;
  function S(ru, uz) { return { ru: ru, uz: uz }; }

  N.STORY = {
    /* I. Авторские */
    parfenon: S(
      "Две с половиной тысячи лет назад афиняне построили на скале храм из белого мрамора, а внутри поставили двенадцатиметровую Афину из золота и слоновой кости. Наш Парфенон такой же светлый и торжественный: белое вино, грейпфрут и мраморная шапка пены.",
      "Ikki yarim ming yil avval afinaliklar qoya ustida oq marmardan ibodatxona qurib, ichiga oltin va fil suyagidan o'n ikki metrli Afina haykalini o'rnatishgan. Bizning Parfenon ham shunday yorug' va tantanali: oq vino, greypfrut va marmardek ko'pik."),
    kaliste: S(
      "Каллисте, «прекраснейшая»: так древние греки звали Санторини, остров на краю затопленного вулкана. Лозу там до сих пор сплетают в корзины прямо на земле, чтобы спрятать ягоды от ветра. Этот остров и в бокале: виноград, персик и свежесть джина.",
      "Kalliste, «eng go'zal»: qadimgi yunonlar suv bosgan vulqon chetidagi Santorini orolini shunday atashgan. U yerda tokni hozir ham yerda savat qilib o'rashadi, mevani shamoldan yashirish uchun. O'sha orol qadahda: uzum, shaftoli va jin tetikligi."),
    nazar: S(
      "Синий стеклянный «глаз» тысячи лет висит над дверями от Стамбула до Афин и смотрит на каждого входящего. Говорят, если назар треснул, значит, он принял чужой недобрый взгляд на себя. Этот оберег можно выпить: глубокий синий под белой пеной.",
      "Ko'k shisha «ko'z» ming yillardan beri Istanbuldan Afinagacha eshiklar tepasida osilib, har bir kiruvchiga qarab turadi. Aytishlaricha, nazar darz ketsa, demak yomon ko'zni o'ziga olgan. Bu tumorni ichish mumkin: oq ko'pik ostida to'q ko'k."),
    amfora: S(
      "В амфорах древний мир возил всё самое ценное: вино, оливковое масло, мёд. Острое дно втыкали в песок или плотно ставили в трюме корабля, и по этим сосудам археологи до сих пор находят затонувшие суда. Наша Амфора полна миндаля с лимонной кислинкой и каплей горького Campari.",
      "Qadimgi dunyo eng qimmatli narsalarini amforada tashigan: vino, zaytun moyi, asal. O'tkir tubini qumga sanchishgan yoki kema tryumiga zich terishgan, arxeologlar cho'kkan kemalarni hozir ham shu idishlardan topadi. Bizning Amfora bodomga to'la, limon nordonligi va bir tomchi achchiq Campari bilan."),
    chayfendi: S(
      "В названии слышится «эфенди»: так на Востоке уважительно обращались к образованному господину. Чая внутри нет, и это любимая ловушка для гостей. Зато есть праздник: пузырьки игристого, мята, манго и холодок эвкалипта.",
      "Nomida «afandi» eshitiladi: Sharqda o'qimishli janobga hurmat bilan shunday murojaat qilishgan. Ichida choy yo'q, bu mehmonlar uchun sevimli tuzoq. Lekin bayram bor: ko'pikli vino pufakchalari, yalpiz, mango va evkalipt salqinligi."),
    zevs: S(
      "Зевс правил миром с вершины Олимпа, а молнии для него ковали циклопы. Боги пили нектар и потому не старели. Наш Зевс тоже не для робких: тёмный и крепкий, чёрная смородина, какао, бобы тонка и персик, тот самый «нектар».",
      "Zevs dunyoni Olimp cho'qqisidan boshqargan, chaqmoqlarini esa sikloplar yasab bergan. Xudolar nektar ichgani uchun qarimagan. Bizning Zevs ham qo'rqoqlar uchun emas: to'q va kuchli, qora smorodina, kakao, tonka va shaftoli, o'sha «nektar»."),
    skifos: S(
      "Из скифоса, глубокой чаши с двумя ручками, греки пили на пирах-симпосиях, где спорили о философии до рассвета. Вино они всегда разбавляли водой: пить неразбавленное считалось варварством. Наш Скифос подаётся в такой же чаше: красное вино с тимьяном, бренди и малина.",
      "Skifosdan, ikki dastali chuqur kosadan, yunonlar tong otguncha falsafa haqida bahslashadigan simposion bazmlarida ichishgan. Vinoni doim suv bilan suyultirishgan: suyultirilmaganini ichish varvarlik sanalgan. Bizning Skifos xuddi shunday kosada beriladi: tog'jambilli qizil vino, brendi va malina."),
    ikram: S(
      "Икрам по-турецки «угощение». На Востоке гостя не спрашивают, голоден ли он: ему просто несут лучшее, что есть в доме. Поэтому Икрам самый щедрый коктейль карты: восемь ингредиентов и целый сад во вкусе, жасмин, алоэ и зелёное яблоко.",
      "Ikram turkchada «siylov». Sharqda mehmondan qorni ochmi deb so'rashmaydi: unga shunchaki uydagi eng yaxshisini olib kelishadi. Shuning uchun Ikram kartadagi eng saxiy kokteyl: sakkiz ingredient va ta'mida butun bir bog', yasmin, aloe va yashil olma."),

    /* II. Классика */
    aperol: S(
      "В 1919 году братья Барбьери привезли на ярмарку в Падуе оранжевый биттер, рецепт которого до сих пор держат в секрете. А «шприц» придумали австрийские солдаты: местное вино казалось им слишком крепким, и они просили «брызнуть» в него воды. Сегодня это вкус итальянского заката.",
      "1919 yilda aka-uka Barbyerilar Paduya yarmarkasiga to'q sariq bitter olib kelishgan, uning retsepti hozir ham sir saqlanadi. «Shprits»ni esa avstriyalik askarlar o'ylab topgan: mahalliy vino ularga juda kuchli tuyulgan va unga suv «sachratishni» so'rashgan. Bugun bu italyan shafag'ining ta'mi."),
    whiskeySour: S(
      "Один из старейших коктейлей мира: его рецепт напечатан ещё в 1862 году в первой книге для барменов Джерри Томаса. Говорят, формулу подсказали моряки, которые в долгих плаваниях смешивали крепкое с цитрусом, чтобы спастись от цинги. Шёлковая пена сверху смягчает кислинку.",
      "Dunyodagi eng qadimgi kokteyllardan biri: retsepti 1862 yildayoq Jerri Tomasning barmenlar uchun birinchi kitobida bosilgan. Aytishlaricha, formulani dengizchilar topgan: uzoq safarlarda singa kasalidan saqlanish uchun kuchli ichimlikni sitrus bilan aralashtirishgan. Ustidagi ipakdek ko'pik nordonlikni yumshatadi."),
    negroni: S(
      "Флоренция, 1919 год. Граф Камилло Негрони, который успел побывать ковбоем в Америке, просит бармена: «Сделай мой Американо покрепче, вместо содовой налей джин». Чтобы не путать бокалы, бармен положил в него дольку апельсина. Так, по легенде, родился коктейль с идеальной формулой один к одному к одному.",
      "Florensiya, 1919 yil. Amerikada kovboy bo'lib ulgurgan graf Kamillo Negroni barmenga aytadi: «Amerikanomni kuchliroq qil, gazli suv o'rniga jin quy». Qadahlarni adashtirmaslik uchun barmen unga apelsin bo'lagini solgan. Rivoyatga ko'ra, birga bir va yana bir degan mukammal formulali kokteyl shunday tug'ilgan."),
    daiquiri: S(
      "Куба, конец XIX века. По легенде, у американского инженера Дженнингса Кокса перед приёмом гостей закончился джин, и он смешал местный ром с цитрусом и сахаром. Коктейль назвали в честь соседнего посёлка Дайкири. Его обожал Хемингуэй: в гаванском баре «Флоридита» писатель до сих пор стоит у стойки, отлитый в бронзе.",
      "Kuba, XIX asr oxiri. Rivoyatga ko'ra, amerikalik muhandis Jennings Koksning mehmonlar kelishi oldidan jini tugab qolgan va u mahalliy romni sitrus va shakar bilan aralashtirgan. Kokteyl qo'shni Daykiri qishlog'i nomi bilan atalgan. Uni Xeminguey juda yaxshi ko'rgan: Gavanadagi «Floridita» barida yozuvchi hozir ham peshtaxta yonida bronza haykal bo'lib turibdi."),
    margarita: S(
      "У Маргариты столько родителей, что правду уже не узнать. По одной легенде, бармен из Тихуаны придумал её для танцовщицы, которая не переносила ничего, кроме текилы. По другой, светская дама Маргарита Сеймс смешала коктейль для друзей на вилле в Акапулько. По-испански margarita значит «маргаритка».",
      "Margaritaning «ota-onasi» shu qadar ko'pki, haqiqatni endi bilib bo'lmaydi. Bir rivoyatga ko'ra, Tixuanalik barmen uni tekiladan boshqa hech narsani ko'tara olmaydigan raqqosa uchun o'ylab topgan. Boshqasiga ko'ra, Margarita Seyms ismli xonim uni Akapulkodagi villada do'stlariga aralashtirgan. Ispanchada margarita «moychechak» degani."),
    ginTonic: S(
      "Коктейль, который начинался как лекарство. В Индии XIX века британские офицеры пили горький хинин от малярии и, чтобы проглотить его, добавляли джин и сахар. Черчиллю приписывают слова, что джин-тоник спас больше английских жизней, чем все врачи империи.",
      "Dori sifatida boshlangan kokteyl. XIX asr Hindistonida britaniyalik zobitlar bezgakka qarshi achchiq xinin ichishgan va yutish oson bo'lsin deb jin bilan shakar qo'shishgan. Cherchillga shunday so'zlar nisbat beriladi: jin-tonik imperiyadagi barcha shifokorlardan ko'ra ko'proq ingliz hayotini saqlab qolgan."),
    longIsland: S(
      "Самый коварный коктейль карты: пять крепких напитков, а пьётся легко. Назван в честь острова Лонг-Айленд под Нью-Йорком, где в 1972 году бармен Роберт Батт придумал его для конкурса. Есть и легенда постарше: во времена сухого закона крепкое маскировали под безобидный холодный чай. Чая в нём нет.",
      "Kartadagi eng ayyor kokteyl: beshta kuchli ichimlik, lekin oson ichiladi. Nyu-York yaqinidagi Long-Aylend oroli sharafiga atalgan, 1972 yilda barmen Robert Batt uni o'sha yerda tanlov uchun o'ylab topgan. Eskiroq rivoyat ham bor: quruq qonun davrida kuchli ichimlikni beozor sovuq choy qilib ko'rsatishgan. Ichida choy yo'q."),

    /* III. Лимонады */
    strawberryMango: S(
      "Манго в Индии называют королём фруктов и выращивают больше четырёх тысяч лет. Здесь его бархатная сладость встречается с клубникой и лимонной кислинкой. Самый солнечный лимонад карты: его легко предложить, когда гость не может выбрать.",
      "Hindistonda mangoni mevalar shohi deyishadi va to'rt ming yildan ortiq yetishtirishadi. Bu yerda uning baxmaldek shirinligi qulupnay va limon nordonligi bilan uchrashadi. Kartadagi eng quyoshli limonad: mehmon tanlay olmaganda taklif qilish oson."),
    citrusPassion: S(
      "Маракуйю называют «фруктом страсти», но любовь тут ни при чём: испанские миссионеры увидели в её цветке символы страстей Христовых. Вкус у неё дерзкий, тропический. Вместе с апельсином, грейпфрутом и лимоном получается самый яркий и бодрый лимонад.",
      "Marakuyyani «ehtiros mevasi» deyishadi, lekin bu sevgi haqida emas: ispan missionerlari uning gulida Iso azoblari ramzlarini ko'rishgan. Ta'mi dadil, tropik. Apelsin, greypfrut va limon bilan birga eng yorqin va tetik limonad chiqadi."),
    raspPistachio: S(
      "В Иране фисташку зовут «смеющимся орехом»: спелая скорлупа раскрывается, будто улыбается. Здесь её сливочная ореховая нота смягчает яркую малину. Получается десерт в бокале: сладкий, но с лёгкой кислинкой, чтобы не было приторно.",
      "Eronda pistani «kulayotgan yong'oq» deyishadi: pishgan po'chog'i xuddi jilmaygandek ochiladi. Bu yerda uning qaymoqli yong'oq notasi yorqin malinani yumshatadi. Qadahdagi desert chiqadi: shirin, lekin bemaza bo'lmasligi uchun yengil nordon."),
    saganApple: S(
      "Саган-дайля растёт высоко в горах Сибири, там, где уже почти нет деревьев. Буряты издавна заваривают эту траву, когда нужны силы: её называют «продлевающей жизнь». Здесь её ягодный аромат соединён с яблоком и спрятан под малиновой пеной.",
      "Sagan-dayla Sibir tog'larining balandida, daraxtlar deyarli o'smaydigan joyda o'sadi. Buryatlar bu o'tni azaldan kuch kerak bo'lganda damlaydi: uni «umrni uzaytiruvchi» deyishadi. Bu yerda uning rezavorli hidi olma bilan qo'shilib, malina ko'pigi ostiga yashiringan."),
    strawberryMintSour: S(
      "Сауэр, от английского sour, «кислый»: один из самых старых стилей в баре, кислое со сладким под шапкой пены. Пена здесь не украшение, она делает вкус мягким и бархатным. Клубника даёт сладость, мята прохладу, вермут травяную глубину.",
      "Sauer, inglizcha sour, «nordon» so'zidan: bardagi eng qadimgi uslublardan biri, ko'pik ostidagi nordon-shirin. Ko'pik bu yerda bezak emas, u ta'mni yumshoq va baxmaldek qiladi. Qulupnay shirinlik, yalpiz salqinlik, vermut o'tli chuqurlik beradi."),
    aloeFeijoa: S(
      "Фейхоа родом из гор Южной Америки и названа в честь натуралиста Жуана да Силва Фейжо. По вкусу это клубника, ананас и чуть-чуть мяты в одной ягоде. С алоэ и пузырьками получается лёгкий зелёный спритц, который освежает, а не насыщает.",
      "Feyxoaning vatani Janubiy Amerika tog'lari, u tabiatshunos Juan da Silva Feyjo sharafiga atalgan. Ta'mi bitta mevadagi qulupnay, ananas va ozgina yalpiz. Aloe va pufakchalar bilan yengil yashil spritz chiqadi, u to'ydirmaydi, tetiklashtiradi."),

    /* IV. Red Bull */
    rbPomVanilla: S(
      "В 1982 году австриец Дитрих Матешиц прилетел в Таиланд, выпил местный тоник «Красный бык» и забыл про усталость после перелёта. Через пять лет он запустил Red Bull. Здесь энергетик смягчён ванилью, а гранат звучит дважды: соком и зёрнами, которые ложатся на дно как рубины.",
      "1982 yilda avstriyalik Ditrix Mateshits Tailandga uchib kelib, mahalliy «Qizil buqa» tonigini ichgan va parvozdan keyingi charchoqni unutgan. Besh yildan so'ng u Red Bull'ni chiqargan. Bu yerda energetik vanil bilan yumshatilgan, anor esa ikki marta: sharbat va tubiga yoqutdek cho'kadigan donalar."),
    rbGrapefruitMint: S(
      "Грейпфрут появился на Барбадосе триста лет назад, когда случайно скрестились апельсин и помело. Название значит «виноградный фрукт»: его плоды висят гроздьями. Здесь его горчинка, свежая мята и Red Bull без сахара: самый лёгкий и бодрый микс из трёх.",
      "Greypfrut uch yuz yil avval Barbadosda apelsin va pomelo tasodifan chatishganda paydo bo'lgan. Nomi «uzum mevasi» degani: mevalari shingil bo'lib osilib turadi. Bu yerda uning achchiqligi, yangi yalpiz va shakarsiz Red Bull: uchtasi ichida eng yengil va tetik miks."),
    gin97: S(
      "Джин начинался в Голландии как аптечная можжевеловая настойка, а потом покорил Лондон. Здесь он встречается с энергетиком и лаймом: бодро, сухо, цитрусово. Это единственный напиток с алкоголем в разделе, об этом стоит сказать гостю заранее.",
      "Jin Gollandiyada dorixonadagi archa damlamasi sifatida boshlangan, keyin Londonni zabt etgan. Bu yerda u energetik va laym bilan uchrashadi: tetik, quruq, sitrusli. Bu bo'limdagi yagona alkogolli ichimlik, buni mehmonga oldindan aytgan ma'qul."),

    /* V. Авторский чай */
    icedAloeApple: S(
      "Ганпаудер, «порох»: листья этого китайского чая скручены в тугие шарики, похожие на старинную дробь, а в воде они раскрываются, как маленькие цветы. Мы подаём его холодным, с зелёным яблоком, мёдом алоэ и холодком эвкалипта. Чай, который освежает лучше лимонада.",
      "Ganpauder, «porox»: bu Xitoy choyining barglari qadimgi sochma o'qqa o'xshash zich sharchalarga o'ralgan, suvda esa mitti gullardek ochiladi. Biz uni sovuq holda, yashil olma, aloe asali va evkalipt salqinligi bilan beramiz. Limonaddan ham yaxshiroq tetiklashtiradigan choy."),
    puerhGingerPom: S(
      "Пуэр веками везли из Юньнани в Тибет по Чайно-конному пути: его прессовали в плотные «блины», и в дороге чай только взрослел, как хорошее вино. Плитками пуэра даже платили вместо денег. Здесь он с имбирём, горной мятой и рубиновым каркаде: согревает с первого глотка.",
      "Puerni asrlar davomida Yunnandan Tibetga Choy-ot yo'li bo'ylab tashishgan: uni zich «kulcha» qilib presslashgan va yo'lda choy yaxshi vino kabi yetilgan. Puer plitkalari bilan hatto pul o'rnida to'lashgan. Bu yerda u zanjabil, tog' yalpizi va yoqutdek karkade bilan: birinchi qultumdan isitadi."),
    rooibosGrapefruit: S(
      "Ройбуш растёт только в одном месте на планете: в горах Седерберг на юге Африки. Его зелёные иголочки становятся красными на солнце, отсюда имя «красный куст». Кофеина в ройбуше нет, поэтому этот чай с грейпфрутом и вишней можно смело советовать на вечер.",
      "Roybush sayyorada faqat bir joyda o'sadi: Afrika janubidagi Sederberg tog'larida. Uning yashil ignachalari quyoshda qizaradi, «qizil buta» nomi shundan. Roybushda kofein yo'q, shuning uchun greypfrut va olchali bu choyni kechqurunga bemalol tavsiya qilish mumkin."),
    lindenCherryGrape: S(
      "Липовый цвет заваривали ещё наши прабабушки, когда за окном холодало. Мы добавили к нему вишню, чёрную смородину и специи. Получился чай, который пахнет как тёплый ягодный пирог: для долгого разговора в прохладный вечер.",
      "Jo'ka gulini momolarimiz ham tashqarida sovuq tushganda damlashgan. Biz unga olcha, qora smorodina va ziravorlar qo'shdik. Iliq rezavorli pirogdek hid taratadigan choy chiqdi: salqin oqshomdagi uzoq suhbat uchun."),
    saganMix: S(
      "По бурятской легенде, воины, возвращаясь с победой, втыкали копья в склоны Саян, чтобы отдать силу земле, и на этих местах выросла саган-дайля, «белое крыло». Щепотки этой травы хватает, чтобы чёрный чай запах лесными ягодами.",
      "Buryat rivoyatiga ko'ra, g'alaba bilan qaytgan jangchilar kuchini yerga berish uchun nayzalarini Sayan tog' yonbag'irlariga sanchishgan va o'sha joylarda sagan-dayla, «oq qanot» o'sib chiqqan. Qora choy o'rmon rezavorlari hidini berishi uchun bu o'tdan bir chimdim yetadi."),

    /* VI. Кофе */
    jezva: S(
      "В Турции говорят: «Чашка кофе помнится сорок лет». Кофе в джезве варят на Востоке больше пяти веков, эта традиция внесена в список наследия ЮНЕСКО, а по гуще на дне чашки до сих пор гадают. Оливки рядом добавляют греческий акцент.",
      "Turkiyada shunday deyishadi: «Bir finjon qahvaning qirq yillik xotirasi bor». Jezvada qahva Sharqda besh asrdan ortiq qaynatiladi, bu an'ana YUNESKO merosi ro'yxatiga kiritilgan, finjon tubidagi quyqaga qarab esa hozir ham fol ochishadi. Yonidagi zaytun yunoncha urg'u beradi."),
    pistachioLatte: S(
      "Если в Италии попросить «латте», вам принесут стакан молока: слово значит именно это. А щепотка морской соли здесь работает как у кондитеров: кофе не становится солёным, зато фисташка звучит слаще и глубже.",
      "Italiyada «latte» so'rasangiz, sizga bir stakan sut olib kelishadi: so'z aynan shuni anglatadi. Bir chimdim dengiz tuzi esa bu yerda qandolatchilardagidek ishlaydi: qahva sho'r bo'lmaydi, lekin pista shirinroq va chuqurroq seziladi."),
    rafHalva: S(
      "Москва, девяностые. Постоянный гость кофейни Coffee Bean по имени Рафаэль не любил обычный кофе, и бариста взбили для него эспрессо со сливками. Другие гости стали просить «как Рафу», так напиток получил имя. У нас раф готовят на молоке и с арахисовой халвой.",
      "Moskva, to'qsoninchi yillar. Coffee Bean qahvaxonasining doimiy mehmoni Rafael oddiy qahvani yoqtirmagan va baristalar unga espressoni qaymoq bilan ko'pirtirib berishgan. Boshqa mehmonlar «Rafnikidek» so'ray boshlagan, ichimlik nomini shunday olgan. Bizda raf sutda va yeryong'oq holvasi bilan tayyorlanadi."),

    /* VII. Виды чая */
    milkOolong: S(
      "Улун живёт между зелёным и чёрным чаем. Сорт Цзинь Сюань вывели на Тайване в 1980-е, и он покорил всех нежным сливочным ароматом. Мягкий, без горечи: идеальный чай для тех, кто говорит «я не люблю крепкий».",
      "Ulun ko'k va qora choy o'rtasida yashaydi. Szin Syuan navi 1980-yillarda Tayvanda yaratilgan va nozik qaymoqli hidi bilan hammani maftun etgan. Yumshoq, achchiqsiz: «men kuchli choyni yoqtirmayman» deydiganlar uchun ideal choy."),
    buckwheat: S(
      "Это вообще не чай, а обжаренные зёрна татарской гречихи. В Японии его называют соба-ча и подают вместо воды. Пахнет свежим печеньем и жареными орехами. Кофеина нет, поэтому его часто берут на вечер.",
      "Bu umuman choy emas, tatar marjumagining qovurilgan donlari. Yaponiyada uni soba-cha deyishadi va suv o'rnida berishadi. Yangi pechenye va qovurilgan yong'oq hidini beradi. Kofein yo'q, shuning uchun ko'pincha kechqurunga olishadi."),
    rooibosTea: S(
      "«Красный куст» растёт только в горах Седерберг в Южной Африке: вырастить его в других местах так и не получилось. Вкус мягкий, медово-карамельный. Кофеина в нём нет совсем.",
      "«Qizil buta» faqat Janubiy Afrikadagi Sederberg tog'larida o'sadi: uni boshqa joyda yetishtirish hech kimga nasib qilmagan. Ta'mi yumshoq, asal-karamelli. Unda kofein umuman yo'q."),
    daHongPao: S(
      "«Большой красный халат». По легенде, чиновник вылечился этим чаем и в благодарность укрыл кусты своей красной мантией. Материнские кусты до сих пор растут на отвесной скале в горах Уишань, а их чай продавали на аукционах дороже золота. Вкус глубокий: тёмный шоколад, сухофрукты, дымок.",
      "«Katta qizil to'n». Rivoyatga ko'ra, amaldor shu choy bilan tuzalib, minnatdorchilik sifatida butalarni qizil to'ni bilan yopgan. Ona butalar hozir ham Uishan tog'laridagi tik qoyada o'sadi, ularning choyi auksionlarda oltindan qimmatga sotilgan. Ta'mi chuqur: qora shokolad, quritilgan mevalar, tutun."),
    herbal: S(
      "Чайного листа здесь нет: только травы, мята, шиповник и цитрусовые ноты. Освежает и успокаивает одновременно. Кофеина нет, поэтому это лучший финал плотного ужина.",
      "Bu yerda choy bargi yo'q: faqat o'tlar, yalpiz, na'matak va sitrus notalari. Bir vaqtda ham tetiklashtiradi, ham tinchlantiradi. Kofein yo'q, shuning uchun to'yimli kechki ovqatning eng yaxshi yakuni."),
    jasmine: S(
      "Цветы жасмина собирают днём, пока бутоны закрыты, а ночью они раскрываются прямо на чайном листе и отдают ему аромат. Для лучших сортов это повторяют до семи ночей подряд. В Китае так делают уже около тысячи лет.",
      "Yasmin gullari kunduzi, g'unchalar yopiq paytida teriladi, kechasi esa ular choy bargi ustida ochilib, hidini beradi. Eng yaxshi navlar uchun buni ketma-ket yetti kechagacha takrorlashadi. Xitoyda ming yilga yaqin shunday qilishadi."),
    gunpowderTea: S(
      "«Порох»: листья скручены в тугие шарики, похожие на дробь, а в кипятке они с лёгким треском раскрываются. Именно на ганпаудере в Марокко заваривают знаменитый мятный чай и льют его в стакан с высоты, чтобы получилась пенка.",
      "«Porox»: barglari sochma o'qqa o'xshash zich sharchalarga o'ralgan, qaynoq suvda esa yengil chirsillab ochiladi. Marokashda mashhur yalpizli choy aynan ganpauderda damlanadi va ko'pik hosil bo'lishi uchun stakanga balanddan quyiladi."),
    earlGrey: S(
      "Назван в честь графа Чарльза Грея, премьер-министра Великобритании. По легенде, рецепт ему подарил китайский мандарин в благодарность за спасение сына. Секрет в масле бергамота, цитруса с побережья Южной Италии.",
      "Buyuk Britaniya bosh vaziri graf Charlz Grey sharafiga atalgan. Rivoyatga ko'ra, retseptni unga xitoylik mandarin o'g'lini qutqargani uchun minnatdorchilik sifatida sovg'a qilgan. Siri bergamot moyida, bu Janubiy Italiya sohilining sitrusi."),
    assam: S(
      "В 1823 году шотландец Роберт Брюс нашёл в джунглях индийского Ассама дикие чайные деревья, и у Китая появился соперник. Чай из долины Брахмапутры крепкий, солодовый, с густым янтарным цветом. Это основа «английского завтрака», и он отлично дружит с молоком.",
      "1823 yilda shotlandiyalik Robert Bryus Hindistonning Assam changalzorlarida yovvoyi choy daraxtlarini topgan va Xitoyga raqib paydo bo'lgan. Braxmaputra vodiysi choyi kuchli, solodli, quyuq qahrabo rangli. Bu «ingliz nonushtasi»ning asosi va sut bilan juda yaxshi kelishadi.")
  };
})();
