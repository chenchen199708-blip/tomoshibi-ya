/* ==========================================================================
   燈下屋 Tomoshibi-ya | Complete Trilingual Menu (32 Items), Sake Gauges,
   Blackboard Limited Specials, Pairing Presets, Seating Zones & Gallery
   ========================================================================== */

window.TomoshibiData = (function () {
  const categories = [
    { id: 'yakitori', label: { 'zh-TW': '炭火串燒', ja: '備長炭串焼き', en: 'Binchotan Yakitori' } },
    { id: 'sashimi', label: { 'zh-TW': '刺身冷盤', ja: '旬鮮お造り・冷菜', en: 'Sashimi & Cold Plates' } },
    { id: 'agemono', label: { 'zh-TW': '酥炸揚物', ja: '揚げ物', en: 'Crispy Agemono' } },
    { id: 'mains', label: { 'zh-TW': '深夜主食', ja: '〆の食事', en: 'Midnight Mains' } },
    { id: 'sake', label: { 'zh-TW': '清酒與特調', ja: '地酒・ドリンク', en: 'Sake & Drinks' } },
    { id: 'dessert', label: { 'zh-TW': '深夜甜點', ja: '甘味', en: 'Late-Night Sweets' } }
  ];

  // Shared customization option schemas (trilingual)
  const customPresets = {
    yakitori: [
      {
        key: 'seasoning',
        label: { 'zh-TW': '燒烤風味', ja: '味付け', en: 'Seasoning' },
        type: 'single',
        options: [
          { id: 'salt', label: { 'zh-TW': '職人鹽烤', ja: '職人の塩', en: 'Artisan Sea Salt' }, price: 0 },
          { id: 'tare', label: { 'zh-TW': '秘製老醬', ja: '秘伝タレ', en: 'House Tare Glaze' }, price: 0 }
        ]
      },
      {
        key: 'toppings',
        label: { 'zh-TW': '辛香客製（可複選）', ja: '薬味カスタム（複数可）', en: 'Add-ons (Multi)' },
        type: 'multi',
        options: [
          { id: 'shichimi', label: { 'zh-TW': '撒京都七味粉', ja: '京都七味かけ', en: 'Kyoto Shichimi Spice' }, price: 0 },
          { id: 'no-scallion', label: { 'zh-TW': '去蔥花', ja: 'ネギ抜き', en: 'No Scallions' }, price: 0 },
          { id: 'yuzu-kosho', label: { 'zh-TW': '附大分柚子胡椒 (+NT$20)', ja: '柚子胡椒添え (+NT$20)', en: 'Yuzu Kosho (+NT$20)' }, price: 20 }
        ]
      }
    ],
    yakitoriFixed: [
      {
        key: 'toppings',
        label: { 'zh-TW': '辛香客製（可複選）', ja: '薬味カスタム（複数可）', en: 'Preferences (Multi)' },
        type: 'multi',
        options: [
          { id: 'shichimi', label: { 'zh-TW': '附京都七味粉', ja: '京都七味添え', en: 'Kyoto Shichimi' }, price: 0 },
          { id: 'no-scallion', label: { 'zh-TW': '去蔥花', ja: 'ネギ抜き', en: 'No Scallions' }, price: 0 },
          { id: 'less-salt', label: { 'zh-TW': '鹽度減淡', ja: '薄味仕上げ', en: 'Light Salt' }, price: 0 }
        ]
      }
    ],
    sakeTemp: [
      {
        key: 'temp',
        label: { 'zh-TW': '品飲溫度', ja: '飲み方・温度帯', en: 'Serving Temp' },
        type: 'single',
        options: [
          { id: 'chilled', label: { 'zh-TW': '花冷冷飲 (10°C)', ja: '花冷え (10°C)', en: 'Chilled (10°C)' }, price: 0 },
          { id: 'room', label: { 'zh-TW': '常溫細品 (18°C)', ja: '常温 (18°C)', en: 'Room Temp (18°C)' }, price: 0 },
          { id: 'warm', label: { 'zh-TW': '微溫溫燗 (42°C)', ja: 'ぬる燗 (42°C)', en: 'Warm Nurukan (42°C)' }, price: 0 }
        ]
      }
    ],
    drinkStyle: [
      {
        key: 'style',
        label: { 'zh-TW': '飲法選擇', ja: '割り方', en: 'Serving Style' },
        type: 'single',
        options: [
          { id: 'rocks', label: { 'zh-TW': '手鑿老冰加冰塊', ja: 'オンザロック', en: 'On the Rocks' }, price: 0 },
          { id: 'soda', label: { 'zh-TW': '氣泡蘇打特調', ja: 'ソーダ割り', en: 'With Soda Fizz' }, price: 0 },
          { id: 'less-ice', label: { 'zh-TW': '少冰微涼', ja: '氷少なめ', en: 'Less Ice' }, price: 0 }
        ]
      }
    ],
    none: []
  };

  // 32 Signature Izakaya Items across 6 Categories
  const items = [
    // ========== 1. 炭火串燒 (Yakitori - 8 items) ==========
    {
      id: 'yk-tsukune',
      category: 'yakitori',
      price: 150,
      image: 'assets/images/dish-yakitori.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['蛋', '大豆'], ja: ['卵', '大豆'], en: ['Egg', 'Soy'] },
      customType: 'yakitoriFixed',
      name: { 'zh-TW': '月見手打雞肉丸', ja: '月見手ごねつくね', en: 'Tsukune Meatball & Egg Yolk' },
      desc: {
        'zh-TW': '每日手剁桂丁雞腿肉拌入雞軟骨，刷上三年熟成秘製老醬直火炙烤，蘸裹生食級土雞蛋黃，濃郁滑順。',
        ja: '軟骨入り自家製つくねを秘伝ダレで香ばしく焼き上げ、濃厚な生卵黄を絡めて。',
        en: 'Hand-minced chicken & soft cartilage glazed in aged tare, paired with a silky raw golden egg yolk.'
      }
    },
    {
      id: 'yk-mentaiko-chicken',
      category: 'yakitori',
      price: 140,
      image: 'assets/images/dish-yakitori.jpg',
      signature: true,
      spicy: true,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['魚卵', '蛋'], ja: ['魚卵', '卵'], en: ['Fish Roe', 'Egg'] },
      customType: 'yakitoriFixed',
      name: { 'zh-TW': '博多明太子雞腿肉串', ja: '博多明太子もも串', en: 'Hakata Mentaiko Chicken Thigh' },
      desc: {
        'zh-TW': '備長炭烤至外皮微酥的去骨雞腿，厚抹福岡微辣炙燒明太子醬，鹹香與炭火香氣交織。',
        ja: '皮目をパリッと焼いた鶏ももに、ピリ辛の博多明太子ソースをたっぷり炙り乗せ。',
        en: 'Char-grilled boneless chicken thigh generously crowned with torched spicy Fukuoka mentaiko cream.'
      }
    },
    {
      id: 'yk-beef-tongue',
      category: 'yakitori',
      price: 220,
      image: 'assets/images/dish-yakitori.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'yakitoriFixed',
      blackboard: true,
      initialStock: 3,
      name: { 'zh-TW': '厚切鹽烤蔥鹽牛舌', ja: '厚切りネギ塩牛タン', en: 'Thick-Cut Salted Beef Tongue' },
      desc: {
        'zh-TW': '取牛舌最柔嫩中後段厚切直火鎖汁，搭佐手作麻油蔥鹽與黃檸檬，脆彈多汁。',
        ja: '希少なタン元を厚切りにし備長炭で一気に焼き上げ。特製ネギ塩とレモンで。',
        en: 'Prime tender beef tongue cut thick over roaring binchotan, topped with sesame-scallion salt.'
      }
    },
    {
      id: 'yk-pork-chili',
      category: 'yakitori',
      price: 130,
      image: 'assets/images/dish-yakitori.jpg',
      signature: true,
      spicy: true,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['大豆'], ja: ['大豆'], en: ['Soy'] },
      customType: 'yakitori',
      name: { 'zh-TW': '剝皮辣椒豬五花捲', ja: '花蓮青唐辛子豚バラ巻き', en: 'Hualien Chili Pork Belly Roll' },
      desc: {
        'zh-TW': '台灣溫體究好豬五花緊緊包覆微辣甘甜的剝皮辣椒，油脂被炭火逼出後脆口解膩，下酒必點。',
        ja: '甘辛い台湾名物青唐辛子を豚バラ肉で巻いて炭火焼き。脂の旨味と辛味が絶品。',
        en: 'Crisp-seared pork belly wrapped around sweet-spicy pickled green chili — an izakaya crowd favorite.'
      }
    },
    {
      id: 'yk-negima',
      category: 'yakitori',
      price: 110,
      image: 'assets/images/dish-yakitori.jpg',
      signature: false,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'yakitori',
      name: { 'zh-TW': '炭火三星蔥雞肉串', ja: '炭火ねぎま串', en: 'Classic Negima Chicken & Scallion' },
      desc: {
        'zh-TW': '宜蘭三星蔥白與去骨雞腿肉交錯串起，炭烤逼出蔥白焦糖甜香，最考驗火候的經典王道。',
        ja: '甘い白ねぎと地鶏ももを交互に刺した王道の一本。職人の火入れが光ります。',
        en: 'Timeless skewered thigh alternating with sweet charred Yilan scallions.'
      }
    },
    {
      id: 'yk-chicken-oyster',
      category: 'yakitori',
      price: 160,
      image: 'assets/images/dish-yakitori.jpg',
      signature: false,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'yakitoriFixed',
      blackboard: true,
      initialStock: 2,
      name: { 'zh-TW': '稀少部位・炭烤雞生蠔', ja: '希少部位・ソリレス炭火焼き', en: 'Rare Cut Chicken Oyster (Soriresu)' },
      desc: {
        'zh-TW': '每隻雞僅有兩塊的腿骨內側精華，皮脆如紙、咬下瞬間肉汁爆發，每日限量供應。',
        ja: '一羽から二個しか取れない究極の希少部位。パリッとした皮目と溢れる肉汁。',
        en: 'Only two morsels per bird — extraordinarily juicy dark meat seared to crackly skin perfection.'
      }
    },
    {
      id: 'yk-king-mushroom',
      category: 'yakitori',
      price: 95,
      image: 'assets/images/dish-yakitori.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['大豆'], ja: ['大豆'], en: ['Soy'] },
      customType: 'yakitori',
      name: { 'zh-TW': '炭烤味噌奶油杏鮑菇', ja: 'エリンギの味噌バター炭火焼き', en: 'Miso Butter Grilled King Oyster Mushroom' },
      desc: {
        'zh-TW': '鮮厚杏鮑菇劃花直火炙烤，刷上西京白味噌與發酵奶油，鮮嫩多汁的蔬食首選。',
        ja: '肉厚エリンギに西京味噌バターを塗り、香ばしく焼き上げたベジタブル串。',
        en: 'Plump king oyster mushrooms brushed with sweet Kyoto white miso butter over embers.'
      }
    },
    {
      id: 'yk-yam-mentaiko',
      category: 'yakitori',
      price: 120,
      image: 'assets/images/dish-yakitori.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'yakitoriFixed',
      name: { 'zh-TW': '海苔鹽烤日本山藥', ja: '長芋の磯辺炭火焼き', en: 'Nori & Sea Salt Grilled Japanese Yam' },
      desc: {
        'zh-TW': '北海道鬆脆長芋薄刷昆布醬油，以備長炭烤至外乾內脆，撒上海苔絲清爽開胃。',
        ja: 'シャキシャキ食感の北海道産長芋を昆布醤油と刻み海苔でさっぱりと。',
        en: 'Crisp Hokkaido mountain yam roasted with kombu glaze and roasted seaweed strips.'
      }
    },

    // ========== 2. 刺身冷盤 (Sashimi & Cold Plates - 5 items) ==========
    {
      id: 'ss-platter',
      category: 'sashimi',
      price: 580,
      image: 'assets/images/dish-sashimi.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['魚類', '甲殼類'], ja: ['魚類', '甲殻類'], en: ['Fish', 'Shellfish'] },
      customType: 'none',
      name: { 'zh-TW': '燈下屋・當季極上刺身盛合', ja: '燈下屋・旬の極上お造り五種盛り', en: 'Tomoshibi Seasonal Sashimi Platter (5 Cuts)' },
      desc: {
        'zh-TW': '主廚精選五款當日漁港旬魚：黑鮪中腹、鮭魚肚、北海道生食干貝、甜蝦與季節白身魚，附現磨阿里山山葵。',
        ja: '本鮪中トロ・サーモン腹・北海道帆立・甘海老・旬の白身魚の豪華五種盛り。本わさび添え。',
        en: 'Chef\'s daily five-cut selection: chutoro tuna, salmon belly, Hokkaido scallop, sweet shrimp & whitefish with fresh wasabi.'
      }
    },
    {
      id: 'ss-engawa',
      category: 'sashimi',
      price: 340,
      image: 'assets/images/dish-sashimi.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['魚類', '大豆'], ja: ['魚類', '大豆'], en: ['Fish', 'Soy'] },
      customType: 'none',
      name: { 'zh-TW': '炙燒比目魚鰭邊肉', ja: '炙りえんがわ・ポン酢仕立て', en: 'Torched Fluke Fin (Engawa)' },
      desc: {
        'zh-TW': '豐腴比目魚鰭邊以噴槍微炙逼出油脂焦香，點綴紫蘇花穗、蘿蔔泥與清爽桔醋，入口即化。',
        ja: '脂の乗ったえんがわを香ばしく炙り、おろしポン酢と穂紫蘇でさっぱりと。',
        en: 'Rich melt-in-your-mouth halibut fin lightly flame-seared, finished with grated daikon and citrus ponzu.'
      }
    },
    {
      id: 'ss-uni-scallop',
      category: 'sashimi',
      price: 420,
      image: 'assets/images/dish-sashimi.jpg',
      signature: false,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['貝類'], ja: ['貝類'], en: ['Shellfish'] },
      customType: 'none',
      blackboard: true,
      initialStock: 2,
      name: { 'zh-TW': '北海道馬糞海膽干貝漢堡', ja: '北海道生雲丹と帆立の海苔包み', en: 'Hokkaido Uni & Scallop Nori Bite' },
      desc: {
        'zh-TW': '厚切炙燒生食級大干貝夾入鮮甜北海道馬糞海膽與魚子醬，以炭烤海苔包裹一口品嚐極致奢華。',
        ja: '肉厚帆立に濃厚な北海道バフン雲丹を重ね、パリパリの焼き海苔で包む極上の一口。',
        en: 'Seared Hokkaido scallop layered with creamy sweet sea urchin wrapped in crisp toasted nori.'
      }
    },
    {
      id: 'ss-tako-wasabi',
      category: 'sashimi',
      price: 160,
      image: 'assets/images/dish-sashimi.jpg',
      signature: false,
      spicy: true,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['頭足類', '大豆'], ja: ['イカ・タコ', '大豆'], en: ['Octopus', 'Soy'] },
      customType: 'none',
      name: { 'zh-TW': '山葵漬鮮章魚', ja: '自家製たこわさび', en: 'House Wasabi Marinated Octopus' },
      desc: {
        'zh-TW': '爽脆生章魚丁與京都山葵莖低溫熟成，嗆辣回甘，清酒開胃第一道不二之選。',
        ja: 'コリコリ食感の生タコと刻み茎わさびの爽やかな辛味。日本酒の最高のお供。',
        en: 'Crisp raw octopus cubes marinated with fresh chopped wasabi stems — bright, zesty, sake-ready.'
      }
    },
    {
      id: 'ss-sesame-tofu',
      category: 'sashimi',
      price: 140,
      image: 'assets/images/dish-sashimi.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['芝麻', '大豆'], ja: ['ごま', '大豆'], en: ['Sesame', 'Soy'] },
      customType: 'none',
      name: { 'zh-TW': '胡麻涼拌翡翠水蓮豆腐', ja: '胡麻香る冷奴と水蓮菜', en: 'Chilled Silken Tofu & Sesame Greens' },
      desc: {
        'zh-TW': '京都手工絹豆腐淋上焙煎白胡麻醬與清脆水蓮，清爽解膩的純素冷菜。',
        ja: '滑らかな手作り絹豆腐に焙煎胡麻ダレとシャキシャキ水蓮菜を添えて。',
        en: 'Artisan silken tofu drizzled with roasted white sesame dressing and crisp water lily stems.'
      }
    },

    // ========== 3. 酥炸揚物 (Agemono - 5 items) ==========
    {
      id: 'ag-karaage',
      category: 'agemono',
      price: 210,
      image: 'assets/images/dish-agemono.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['麩質', '大豆'], ja: ['小麦', '大豆'], en: ['Gluten', 'Soy'] },
      customType: 'none',
      name: { 'zh-TW': '秘製柚子胡椒唐揚嫩雞', ja: '秘伝柚子胡椒の若鶏唐揚げ', en: 'Yuzu-Kosho Crispy Chicken Karaage' },
      desc: {
        'zh-TW': '去骨雞腿以清酒、薑泥與淡口醬油醃漬 12 小時，二段高溫酥炸至金黃爆汁，佐柚子胡椒美乃滋。',
        ja: '日本酒と生姜ダレに12時間漬け込んだ若鶏を二度揚げ。特製柚子胡椒マヨ添え。',
        en: '12-hour sake-ginger marinated chicken thigh double-fried golden, served with yuzu-kosho mayo.'
      }
    },
    {
      id: 'ag-oyster',
      category: 'agemono',
      price: 260,
      image: 'assets/images/dish-agemono.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['貝類', '蛋', '麩質'], ja: ['貝類', '卵', '小麦'], en: ['Shellfish', 'Egg', 'Gluten'] },
      customType: 'none',
      name: { 'zh-TW': '酥炸廣島大牡蠣（3入）', ja: '広島産大粒カキフライ（3個）', en: 'Crispy Hiroshima Oysters (3 pcs)' },
      desc: {
        'zh-TW': '肥美飽滿的日本廣島直送牡蠣裹上生麵包粉現炸，外酥內爆鮮甜海奶，附主廚手作酸豆塔塔醬。',
        ja: 'ぷりぷりの広島産大粒牡蠣を生パン粉でサクッと揚げ、自家製タルタルソースで。',
        en: 'Plump Hiroshima oysters crusted in fresh panko, fried crisp with house caper tartar sauce.'
      }
    },
    {
      id: 'ag-cartilage',
      category: 'agemono',
      price: 170,
      image: 'assets/images/dish-agemono.jpg',
      signature: false,
      spicy: true,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['麩質'], ja: ['小麦'], en: ['Gluten'] },
      customType: 'none',
      name: { 'zh-TW': '七味椒鹽酥炸雞軟骨', ja: 'やげん軟骨の七味唐揚げ', en: 'Spiced Crispy Chicken Cartilage' },
      desc: {
        'zh-TW': '帶肉三角軟骨酥炸至咔滋脆響，拌入花椒鹽與京都七味粉，生啤與沙瓦的絕配。',
        ja: 'コリコリ食感の鶏軟骨を香ばしく揚げ、山椒塩と七味で仕上げた酒肴の定番。',
        en: 'Crunchy triangular chicken cartilage tossed in Sansho pepper salt and Kyoto shichimi.'
      }
    },
    {
      id: 'ag-agedashi',
      category: 'agemono',
      price: 150,
      image: 'assets/images/dish-agemono.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['大豆', '麩質'], ja: ['大豆', '小麦'], en: ['Soy', 'Gluten'] },
      customType: 'none',
      name: { 'zh-TW': '昆布出汁揚出豆腐', ja: '昆布出汁の揚げ出し豆腐', en: 'Kombu Dashi Agedashi Tofu' },
      desc: {
        'zh-TW': '輕裹片栗粉酥炸的嫩豆腐浸泡於溫熱昆布香菇高湯中，點綴蘿蔔泥與薑末（蔬食可食）。',
        ja: '外はカリッと中はとろける揚げ豆腐に、香り高い昆布出汁と大根おろしを添えて。',
        en: 'Lightly dusted crispy silken tofu resting in warm kombu-shiitake broth with grated daikon.'
      }
    },
    {
      id: 'ag-corn-tempura',
      category: 'agemono',
      price: 160,
      image: 'assets/images/dish-agemono.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['麩質'], ja: ['小麦'], en: ['Gluten'] },
      customType: 'none',
      name: { 'zh-TW': '水果玉米松露鹽天婦羅', ja: 'フルーツコーンのトリュフ塩天ぷら', en: 'Sweet Corn Tempura w/ Truffle Salt' },
      desc: {
        'zh-TW': '清甜多汁的水果玉米裹上薄脆冰水麵衣酥炸，撒上義大利黑松露雪花鹽，甜鹹迷人。',
        ja: 'みずみずしい甘みのフルーツコーンを薄衣で揚げ、香り豊かなトリュフ塩で。',
        en: 'Juicy sweet corn fritters fried in airy tempura batter and dusted with black truffle salt.'
      }
    },

    // ========== 4. 深夜主食 (Midnight Mains - 4 items) ==========
    {
      id: 'mn-ochazuke',
      category: 'mains',
      price: 240,
      image: 'assets/images/dish-mains.jpg',
      signature: true,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['魚類', '魚卵'], ja: ['魚類', '魚卵'], en: ['Fish', 'Fish Roe'] },
      customType: 'none',
      name: { 'zh-TW': '炭炙鮭魚親子茶泡飯', ja: '炙り鮭といくらの出汁茶漬け', en: 'Charred Salmon & Ikura Ochazuke' },
      desc: {
        'zh-TW': '備長炭微炙鮭魚菲力鋪上晶瑩北海道鮭魚卵，現沖靜岡玄米茶與柴魚昆布高湯，微醺後的暖胃救贖。',
        ja: '炭火で炙った鮭と北海道産いくらを乗せ、香り高い玄米茶出汁をかけて味わう極上の〆。',
        en: 'Flame-charred salmon and glistening Hokkaido ikura steeped in fragrant roasted-rice dashi tea.'
      }
    },
    {
      id: 'mn-mentaiko-udon',
      category: 'mains',
      price: 260,
      image: 'assets/images/dish-mains.jpg',
      signature: true,
      spicy: true,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['麩質', '乳製品', '魚卵'], ja: ['小麦', '乳成分', '魚卵'], en: ['Gluten', 'Dairy', 'Fish Roe'] },
      customType: 'none',
      name: { 'zh-TW': '濃厚明太子奶油讚岐烏龍', ja: '濃厚明太子クリーム讃岐うどん', en: 'Creamy Hakata Mentaiko Sanuki Udon' },
      desc: {
        'zh-TW': '彈牙讚岐烏龍麵緊裹鮮奶油與博多辣味明太子醬，拌入溫泉蛋與海苔絲，深夜罪惡感第一名。',
        ja: 'もちもちの讃岐うどんに博多明太子クリームと温泉卵がとろけ合う、深夜の人気No.1。',
        en: 'Chewy Sanuki udon coated in velvety spiced mentaiko cream, finished with onsen egg and nori.'
      }
    },
    {
      id: 'mn-yaki-onigiri',
      category: 'mains',
      price: 130,
      image: 'assets/images/dish-mains.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['大豆', '芝麻'], ja: ['大豆', 'ごま'], en: ['Soy', 'Sesame'] },
      customType: 'none',
      name: { 'zh-TW': '備長炭焦香醬油烤飯糰', ja: '備長炭・香ばし焼きおにぎり', en: 'Binchotan Soy-Glazed Yaki Onigiri' },
      desc: {
        'zh-TW': '越光米捏製飯糰反覆刷上昆布溜醬油慢火炭烤至鍋巴焦香，附醃漬紫蘇蘿蔔。',
        ja: 'コシヒカリに特製たまり醤油を重ね塗りし、備長炭でカリッと焼き上げた逸品。',
        en: 'Koshihikari rice triangle repeatedly brushed with aged tamari and charred to a crispy crust.'
      }
    },
    {
      id: 'mn-wagyu-don',
      category: 'mains',
      price: 460,
      image: 'assets/images/dish-mains.jpg',
      signature: false,
      spicy: false,
      veg: false,
      alcohol: false,
      allergens: { 'zh-TW': ['蛋', '大豆'], ja: ['卵', '大豆'], en: ['Egg', 'Soy'] },
      customType: 'none',
      blackboard: true,
      initialStock: 2,
      name: { 'zh-TW': '炭烤 A5 和牛月見迷你丼', ja: '炭火A5黒毛和牛の月見ミニ丼', en: 'Char-Grilled A5 Wagyu & Egg Yolk Don' },
      desc: {
        'zh-TW': '日本宮崎 A5 和牛翼板炭烤五分熟切片，佐黑松露燒肉醬與金黃生蛋黃，每日限量。',
        ja: '宮崎県産A5和牛を炭火ミディアムレアで焼き上げ、黒トリュフダレと卵黄を乗せた贅沢丼。',
        en: 'Medium-rare Miyazaki A5 wagyu slices over warm rice with truffle yakiniku glaze and golden yolk.'
      }
    },

    // ========== 5. 清酒與特調 (Sake & Drinks - 7 items) ==========
    {
      id: 'sk-daiginjo',
      category: 'sake',
      price: 380,
      image: 'assets/images/dish-sake.jpg',
      signature: true,
      spicy: false,
      veg: true,
      alcohol: true,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'sakeTemp',
      sakeProfile: { sweetness: 68, richness: 45, riceRatio: '35%', abv: '16%' },
      name: { 'zh-TW': '燈下嚴選・純米大吟釀（一合）', ja: '燈下厳選・純米大吟醸（一合）', en: 'House Reserve Junmai Daiginjo (180ml)' },
      desc: {
        'zh-TW': '精米步合 35% 山田錦釀造，開瓶散發白桃與哈密瓜吟釀芳醇，尾韻乾淨俐落，極適合佐刺身與鹽烤串燒。',
        ja: '山田錦35%精米。白桃やメロンの華やかな吟醸香と透明感ある余韻。刺身や塩焼きと好相性。',
        en: '35%-polished Yamada Nishiki sake with white peach aromatics and a crisp, crystalline finish.'
      }
    },
    {
      id: 'sk-karakuchi',
      category: 'sake',
      price: 290,
      image: 'assets/images/dish-sake.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: true,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'sakeTemp',
      sakeProfile: { sweetness: 88, richness: 62, riceRatio: '55%', abv: '15.5%' },
      name: { 'zh-TW': '新潟超辛口・特別純米酒（一合）', ja: '新潟超辛口・特別純米（一合）', en: 'Niigata Super-Dry Tokubetsu Junmai (180ml)' },
      desc: {
        'zh-TW': '淡麗辛口經典派，米旨扎實、收口爽脆俐落，不論冷飲或溫燗都能完美襯托醬烤雞肉丸與牛舌油脂。',
        ja: 'キレのある超辛口。冷やでもぬる燗でも旨味が広がり、タレ焼きや牛タンの脂をすっと流します。',
        en: 'Crisp, razor-clean dry Junmai from Niigata that cuts effortlessly through rich tare skewers and wagyu.'
      }
    },
    {
      id: 'sk-junmai-rich',
      category: 'sake',
      price: 340,
      image: 'assets/images/dish-sake.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: true,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'sakeTemp',
      sakeProfile: { sweetness: 34, richness: 82, riceRatio: '50%', abv: '16.5%' },
      name: { 'zh-TW': '京都伏見・濃醇生原酒（一合）', ja: '京都伏見・濃醇生原酒（一合）', en: 'Kyoto Fushimi Rich Nama-Genshu (180ml)' },
      desc: {
        'zh-TW': '未加水稀釋的濃醇甘旨酒體，帶有熟果與溫潤米香，推薦溫燗品飲，深夜微醺極具層次。',
        ja: '無濾過生原酒ならではの芳醇な甘みと厚み。ぬる燗でさらにふくよかな香りに。',
        en: 'Undiluted unpasteurized Kyoto sake with luscious fruit sweetness and full-bodied warmth.'
      }
    },
    {
      id: 'sk-yuzu',
      category: 'sake',
      price: 240,
      image: 'assets/images/dish-sake.jpg',
      signature: true,
      spicy: false,
      veg: true,
      alcohol: true,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'drinkStyle',
      sakeProfile: { sweetness: 22, richness: 55, riceRatio: '柚子原汁', abv: '8%' },
      name: { 'zh-TW': '高知完熟柚子利口酒', ja: '高知産完熟ゆず酒', en: 'Kochi Ripe Yuzu Liqueur' },
      desc: {
        'zh-TW': '嚴選高知馬路村完熟柚子原汁與純米酒調和，酸甜清香、果香撲鼻，微醺入門人氣冠軍。',
        ja: '高知産完熟ゆず果汁を贅沢に使用。爽やかな酸味と優しい甘さで女性にも大人気。',
        en: 'Fragrant Kochi yuzu juice blended with Junmai sake — bright, aromatic, and effortlessly refreshing.'
      }
    },
    {
      id: 'sk-peach',
      category: 'sake',
      price: 250,
      image: 'assets/images/dish-sake.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: true,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'drinkStyle',
      sakeProfile: { sweetness: 16, richness: 70, riceRatio: '白桃果泥', abv: '7%' },
      name: { 'zh-TW': '和歌山あらごし完熟白桃酒', ja: '和歌山あらごし完熟白桃酒', en: 'Wakayama Pulpy White Peach Sake' },
      desc: {
        'zh-TW': '滿滿和歌山白桃果泥口感，香甜柔滑宛如現榨果汁，加老冰或蘇打都令人著迷。',
        ja: 'とろりとした白桃果肉たっぷりの贅沢リキュール。ロックでもソーダ割りでも。',
        en: 'Luscious Wakayama white peach puree infused with Japanese sake — velvety and juicy.'
      }
    },
    {
      id: 'sk-grapefruit-sour',
      category: 'sake',
      price: 220,
      image: 'assets/images/dish-sake.jpg',
      signature: true,
      spicy: false,
      veg: true,
      alcohol: true,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'drinkStyle',
      name: { 'zh-TW': '現榨紅寶石葡萄柚沙瓦', ja: '生搾りルビーグレープフルーツサワー', en: 'Fresh Ruby Grapefruit Sour' },
      desc: {
        'zh-TW': '現點現榨半顆紅肉葡萄柚搭配甲類燒酎與強氣泡水，微苦果皮清香完美解膩。',
        ja: '注文ごとに生搾りするルビーグレープフルーツと強炭酸の爽快サワー。',
        en: 'Freshly hand-squeezed ruby grapefruit with crisp shochu and sparkling soda over clear ice.'
      }
    },
    {
      id: 'sk-plum-soda',
      category: 'sake',
      price: 150,
      image: 'assets/images/dish-sake.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': [], ja: [], en: [] },
      customType: 'drinkStyle',
      name: { 'zh-TW': '紀州南高梅紫蘇氣泡飲（無酒精）', ja: '紀州南高梅と赤紫蘇ソーダ（ノンアル）', en: 'Kishu Plum & Shiso Fizz (Zero-Proof)' },
      desc: {
        'zh-TW': '自家熬煮紀州梅露與紅紫蘇葉，酸甜氣泡層次媲美調酒，開車或不飲酒也能盡興舉杯。',
        ja: '自家製紀州梅シロップと赤紫蘇の爽やかノンアルコール。お車の方も安心。',
        en: 'House-steeped Kishu plum syrup with red shiso and sparkling water — bright and completely alcohol-free.'
      }
    },

    // ========== 6. 深夜甜點 (Late-Night Sweets - 3 items) ==========
    {
      id: 'ds-dango',
      category: 'dessert',
      price: 140,
      image: 'assets/images/dish-dessert.jpg',
      signature: true,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['大豆'], ja: ['大豆'], en: ['Soy'] },
      customType: 'none',
      name: { 'zh-TW': '炭烤糯米糰子佐黑糖黃豆粉', ja: '備長炭焼き団子・黒蜜きな粉', en: 'Charcoal-Grilled Dango w/ Kuromitsu & Kinako' },
      desc: {
        'zh-TW': '白玉糰子以備長炭烤至外脆微焦、內裡軟糯拉絲，淋上沖繩黑糖蜜與京焙黃豆粉。',
        ja: '備長炭で外カリ中モチに焼き上げた白玉団子に、沖縄黒蜜と焙煎きな粉をたっぷり。',
        en: 'Mochi skewers toasted crisp over binchotan, draped in Okinawa brown sugar syrup and roasted kinako.'
      }
    },
    {
      id: 'ds-hojicha-pudding',
      category: 'dessert',
      price: 150,
      image: 'assets/images/dish-dessert.jpg',
      signature: true,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['蛋', '乳製品'], ja: ['卵', '乳成分'], en: ['Egg', 'Dairy'] },
      customType: 'none',
      name: { 'zh-TW': '京都極上焙茶手工布丁', ja: '京都一番茶・濃厚ほうじ茶プリン', en: 'Kyoto Roasted Hojicha Custard Pudding' },
      desc: {
        'zh-TW': '宇治一番茶深焙茶葉與北海道十勝鮮乳低溫慢蒸，滑嫩茶香與微苦焦糖收尾零負擔。',
        ja: '京都焙じ茶と北海道生クリームで仕立てた滑らかプリン。ほろ苦カラメル添え。',
        en: 'Silky Hokkaido-cream custard infused with deeply roasted Kyoto hojicha and bittersweet caramel.'
      }
    },
    {
      id: 'ds-matcha-monaka',
      category: 'dessert',
      price: 160,
      image: 'assets/images/dish-dessert.jpg',
      signature: false,
      spicy: false,
      veg: true,
      alcohol: false,
      allergens: { 'zh-TW': ['乳製品', '麩質'], ja: ['乳成分', '小麦'], en: ['Dairy', 'Gluten'] },
      customType: 'none',
      name: { 'zh-TW': '宇治抹茶十勝紅豆最中餅', ja: '宇治抹茶アイスと十勝小豆の最中', en: 'Uji Matcha Ice Cream & Red Bean Monaka' },
      desc: {
        'zh-TW': '炭火輕烘的酥脆糯米最中殼，夾入濃厚小山園宇治抹茶冰淇淋、蜜紅豆與白玉，冷熱交融。',
        ja: '炭火で軽く炙った香ばしい最中皮に、濃厚宇治抹茶アイスと十勝粒あんを挟んで。',
        en: 'Warm toasted crisp wafer shell filled with rich Uji matcha gelato and sweet Tokachi azuki beans.'
      }
    }
  ];

  // Tonight's Pairing Recommender Presets
  const pairings = [
    {
      id: 'classic',
      mood: { 'zh-TW': '經典炭火初體驗', ja: '王道の炭火入門', en: 'Classic Charcoal Intro' },
      sub: { 'zh-TW': '焦香濃郁 × 清爽吟釀', ja: '香ばし串 × 華やか吟醸', en: 'Savory glaze × Floral Daiginjo' },
      note: {
        'zh-TW': '店長推薦：以滑順月見雞肉丸與明太子雞腿揭開序幕，搭配果香清透的純米大吟釀，最能體會燈下屋的炭火層次。',
        ja: '店主より：濃厚な月見つくねと明太子もも串に、華やかな純米大吟醸を合わせる王道の組み合わせです。',
        en: 'Chef\'s Note: Start with our iconic tare tsukune and mentaiko thigh lifted by crisp, floral Junmai Daiginjo.'
      },
      itemIds: ['yk-tsukune', 'yk-mentaiko-chicken', 'sk-daiginjo']
    },
    {
      id: 'umami-spicy',
      mood: { 'zh-TW': '重口微辣下酒夜', ja: 'ピリ辛・お酒が進む夜', en: 'Bold & Zesty Night' },
      sub: { 'zh-TW': '辛香脆口 × 超辛口／沙瓦', ja: '旨辛 × 爽快サワー', en: 'Spicy crunch × Citrus Fizz' },
      note: {
        'zh-TW': '店長推薦：剝皮辣椒豬五花與七味雞軟骨帶出痛快辛香，再來一大口現榨紅寶石葡萄柚沙瓦，壓力瞬間歸零！',
        ja: '店主より：青唐辛子豚バラと七味軟骨のキレある辛味に、生搾りグレープフルーツサワーが最高に合います。',
        en: 'Chef\'s Note: Fiery Hualien chili pork belly and spiced cartilage cut cleanly with fresh ruby grapefruit sour.'
      },
      itemIds: ['yk-pork-chili', 'ag-cartilage', 'sk-grapefruit-sour']
    },
    {
      id: 'luxury-midnight',
      mood: { 'zh-TW': '奢華犒賞自己', ja: '自分へのご褒美', en: 'Midnight Indulgence' },
      sub: { 'zh-TW': '炙燒海味 × 完熟柚子酒', ja: '極上魚介 × 完熟ゆず酒', en: 'Torched seafood × Kochi Yuzu' },
      note: {
        'zh-TW': '店長推薦：入口即化的炙燒比目魚鰭邊，配上暖胃鮭魚親子茶泡飯與清香高知柚子酒，溫柔收尾一整週的辛勞。',
        ja: '店主より：とろける炙りえんがわと鮭いくら茶漬けに、香り高い高知ゆず酒で至福の深夜時間。',
        en: 'Chef\'s Note: Melt-in-your-mouth torched engawa and steaming salmon-ikura ochazuke paired with aromatic yuzu.'
      },
      itemIds: ['ss-engawa', 'mn-ochazuke', 'sk-yuzu']
    },
    {
      id: 'zero-proof',
      mood: { 'zh-TW': '不喝酒也超滿足', ja: 'ノンアル深夜食堂', en: 'Zero-Proof Feast' },
      sub: { 'zh-TW': '暖胃烏龍 × 梅紫蘇氣泡 × 糰子', ja: '明太うどん × 梅ソーダ × 団子', en: 'Udon × Plum Fizz × Dango' },
      note: {
        'zh-TW': '店長推薦：濃厚明太子奶油烏龍配清爽紀州梅紫蘇氣泡飲，最後用炭烤黑糖糰子畫下完美句點，無酒精一樣微醺療癒！',
        ja: '店主より：濃厚明太子うどんに爽やかな梅紫蘇ソーダ、〆は炭火焼き団子で大満足のノンアルコース。',
        en: 'Chef\'s Note: Creamy mentaiko udon, sparkling Kishu plum-shiso fizz, and smoky grilled dango — zero alcohol, 100% cozy.'
      },
      itemIds: ['mn-mentaiko-udon', 'sk-plum-soda', 'ds-dango']
    }
  ];

  // Seating Zones for Reservation & Space Showcase
  const zones = [
    {
      id: 'counter',
      image: 'assets/images/space-counter.jpg',
      capacity: '1–2',
      name: { 'zh-TW': '主廚炭火吧台區', ja: '職人カウンター席', en: 'Chef\'s Charcoal Counter' },
      short: { 'zh-TW': '1–2 人推薦・近距賞炭火', ja: '1〜2名推奨・臨場感特等席', en: 'Best for 1–2 • Grill-side view' },
      desc: {
        'zh-TW': '整塊日本檜木打造的 L 型板前吧台，零距離欣賞師傅扇火翻烤的職人節奏，獨酌或兩人約會最具深夜氛圍。',
        ja: '無垢の檜カウンターで職人の火入れを間近に堪能。お一人様やデートに一番人気の特等席です。',
        en: 'Solid hinoki wood L-counter facing our glowing binchotan grill — ideal for solo sipping or intimate dates.'
      }
    },
    {
      id: 'table',
      image: 'assets/images/space-table.jpg',
      capacity: '2–4',
      name: { 'zh-TW': '溫馨胡桃木桌區', ja: '温もりの木製テーブル席', en: 'Warm Walnut Booth' },
      short: { 'zh-TW': '2–4 人聚餐・暖燈私語', ja: '2〜4名様・ゆったり歓談', en: 'For 2–4 • Cozy amber lighting' },
      desc: {
        'zh-TW': '暖黃和紙吊燈籠映照深色胡桃木桌，格柵微隔出舒適間距，適合下班後與三五好友舉杯暢談。',
        ja: '柔らかな提灯の灯りが包むウォールナット席。仕事帰りのご友人との語らいに最適です。',
        en: 'Dark walnut booths beneath glowing paper lanterns with slatted wooden privacy for relaxed evenings with friends.'
      }
    },
    {
      id: 'private',
      image: 'assets/images/space-private.jpg',
      capacity: '4–8',
      name: { 'zh-TW': '格柵半開放包廂', ja: '組子格子の半個室', en: 'Cedar Lattice Semi-Private Room' },
      short: { 'zh-TW': '4–8 人團體・包廂低消 $3,200', ja: '4〜8名様・最低消費 NT$3,200', en: 'For 4–8 • Min. spend NT$3,200' },
      desc: {
        'zh-TW': '以日式組子細木格柵圍塑的靜謐半包廂，兼具通透感與隱密性，適合慶生聚會、部門小酌或商務款待。',
        ja: '繊細な木格子で仕切られた落ち着いた半個室。お誕生日会や接待、グループ宴会にどうぞ。',
        en: 'Intimate enclave framed by fine cedar kumiko screens — crafted for birthdays, team gatherings, and private toasts.'
      }
    }
  ];

  // Realistic Time Slots
  const timeSlots = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00'];

  // Gallery for About page
  const gallery = [
    { image: 'assets/images/hero-izakaya.jpg', caption: { 'zh-TW': '台北大安巷弄・每晚 17:30 亮起的暖燈門面', ja: '台北大安の路地裏・毎晩17:30に灯る提灯', en: 'Lantern-lit Da\'an alley facade glowing from 17:30 nightly' } },
    { image: 'assets/images/chef-craft.jpg', caption: { 'zh-TW': '紀州備長炭 800 度直火炙烤瞬間', ja: '紀州備長炭800度の直火火入れ', en: 'Searing skewers over 800°C Kishu binchotan embers' } },
    { image: 'assets/images/space-counter.jpg', caption: { 'zh-TW': '溫潤檜木吧台與恆溫地酒藏酒牆', ja: '檜カウンターと厳選地酒の壁', en: 'Solid hinoki chef\'s counter & artisan sake collection' } },
    { image: 'assets/images/space-private.jpg', caption: { 'zh-TW': '靜謐優雅的木格柵半開放包廂', ja: '組子格子が美しい半個室空間', en: 'Quiet cedar-lattice semi-private alcove' } },
    { image: 'assets/images/dish-yakitori.jpg', caption: { 'zh-TW': '招牌串燒盛合：月見雞肉丸、明太子雞腿與厚切牛舌', ja: '名物串盛り：月見つくね・明太子もも・厚切り牛タン', en: 'Signature yakitori platter with tsukune, mentaiko thigh & beef tongue' } },
    { image: 'assets/images/dish-sashimi.jpg', caption: { 'zh-TW': '當日漁港直送極上刺身與炙燒比目魚鰭邊', ja: '漁港直送の旬鮮お造りと炙りえんがわ', en: 'Daily harbor sashimi selection & torched engawa' } }
  ];

  function getItemById(id) {
    return items.find((i) => i.id === id) || null;
  }

  return {
    categories,
    customPresets,
    items,
    pairings,
    zones,
    timeSlots,
    gallery,
    getItemById
  };
})();
