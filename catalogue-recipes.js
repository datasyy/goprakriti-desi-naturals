/* GoPrakriti recipes for the catalogue. "shop" = GoPrakriti products, matched by product name (and size when given).
   The catalogue checks these against live DATASYY stock: a recipe shows only when every shop item is in stock,
   and the first 5 that pass are shown. "home" = things the customer has at home (not sold here). */
window.GP_RECIPES = [
  { id: 'millet-upma', img: 'images/catalogue/c/millets.jpg', mins: 20, serves: 3,
    en: { t: 'Millet upma', tag: 'Breakfast', home: ['1 onion', '2 green chillies', 'Curry leaves', 'Salt'],
      steps: ['Heat oil and ghee, add mustard seeds, curry leaves, onion and chilli.', 'Add 2½ cups water and salt, bring to a boil.', 'Add the millet ravva slowly, stir, cover and cook 8 minutes.'] },
    te: { t: 'చిరుధాన్యాల ఉప్మా', tag: 'అల్పాహారం', home: ['1 ఉల్లిపాయ', '2 పచ్చిమిర్చి', 'కరివేపాకు', 'ఉప్పు'],
      steps: ['నూనె, నెయ్యి వేడి చేసి ఆవాలు, కరివేపాకు, ఉల్లి, మిర్చి వేయండి.', '2½ కప్పుల నీరు, ఉప్పు వేసి మరిగించండి.', 'రవ్వ నెమ్మదిగా వేసి కలిపి, మూత పెట్టి 8 నిమిషాలు ఉడికించండి.'] },
    shop: [{ n: 'Millet upma Ravva', use: '1 cup' }, { n: 'Peanut oil', use: '2 tbsp' }, { n: 'Tribal mustard', use: '1 tsp' }, { n: 'Kankrej Cow Ghee', u: '250 g', use: '1 tsp' }] },

  { id: 'ragi-dosa', img: 'images/catalogue/c/flours.jpg', mins: 25, serves: 4,
    en: { t: 'Ragi dosa', tag: 'Breakfast', home: ['1 onion, chopped', 'Salt', 'Water'],
      steps: ['Mix ragi flour, ravva, cumin and salt with water into a thin batter. Rest 15 minutes.', 'Add onion. Pour on a hot tawa from the edges in.', 'Drizzle oil, cook till crisp. Serve hot.'] },
    te: { t: 'రాగి దోశ', tag: 'అల్పాహారం', home: ['1 ఉల్లిపాయ తరుగు', 'ఉప్పు', 'నీరు'],
      steps: ['రాగి పిండి, రవ్వ, జీలకర్ర, ఉప్పు నీటితో పలుచగా కలిపి 15 నిమిషాలు ఉంచండి.', 'ఉల్లి వేసి, వేడి పెనంపై అంచుల నుండి పోయండి.', 'నూనె చల్లి కరకరలాడే వరకు కాల్చండి.'] },
    shop: [{ n: 'Ragi Flour', use: '1 cup' }, { n: 'Bahuroopi ravva for idli and upma', use: '¼ cup' }, { n: 'Tribal cumin', use: '1 tsp' }, { n: 'Peanut oil', use: 'for the tawa' }] },

  { id: 'foxtail-pongal', img: 'images/catalogue/c/millets.jpg', mins: 30, serves: 3,
    en: { t: 'Foxtail millet pongal', tag: 'Lunch', home: ['1 inch ginger', 'Curry leaves', 'Salt'],
      steps: ['Wash millet and moong dal, cook with 3½ cups water till soft.', 'Heat ghee, fry pepper, cumin, ginger, curry leaves and cashews.', 'Pour over the pongal, add salt, mix and serve.'] },
    te: { t: 'కొర్రల పొంగలి', tag: 'భోజనం', home: ['1 అంగుళం అల్లం', 'కరివేపాకు', 'ఉప్పు'],
      steps: ['కొర్రలు, పెసరపప్పు కడిగి 3½ కప్పుల నీటితో మెత్తగా ఉడికించండి.', 'నెయ్యిలో మిరియాలు, జీలకర్ర, అల్లం, కరివేపాకు, జీడిపప్పు వేయించండి.', 'పొంగలిపై పోసి ఉప్పు కలిపి వడ్డించండి.'] },
    shop: [{ n: 'Korralu (Foxtail millets)', use: '1 cup' }, { n: 'Green gram split with husk roasted', use: '½ cup' }, { n: 'Pepper', use: '1 tsp' }, { n: 'Tribal cumin', use: '1 tsp' }, { n: 'Kankrej Cow Ghee', u: '250 g', use: '2 tbsp' }, { n: 'Cashew', use: '10 pieces' }] },

  { id: 'atukulu-upma', img: 'images/catalogue/c/desi-rice-poha.jpg', mins: 15, serves: 2,
    en: { t: 'Desi atukulu upma (poha)', tag: 'Breakfast', home: ['1 onion', '2 green chillies', 'Curry leaves', '½ lemon', 'Salt'],
      steps: ['Rinse the atukulu and drain. Keep aside 5 minutes.', 'Heat oil, fry groundnuts, mustard, curry leaves, onion, chilli and turmeric.', 'Add atukulu and salt, mix gently, squeeze lemon.'] },
    te: { t: 'దేశీ అటుకుల ఉప్మా', tag: 'అల్పాహారం', home: ['1 ఉల్లిపాయ', '2 పచ్చిమిర్చి', 'కరివేపాకు', '½ నిమ్మకాయ', 'ఉప్పు'],
      steps: ['అటుకులు కడిగి నీరు వంపి 5 నిమిషాలు ఉంచండి.', 'నూనెలో వేరుశెనగ, ఆవాలు, కరివేపాకు, ఉల్లి, మిర్చి, పసుపు వేయించండి.', 'అటుకులు, ఉప్పు వేసి మెల్లగా కలిపి నిమ్మరసం పిండండి.'] },
    shop: [{ n: 'Bahuroopi Atukulu', use: '2 cups' }, { n: 'Groundnut', use: '2 tbsp' }, { n: 'Tribal mustard', use: '1 tsp' }, { n: 'Selam turmeric', use: '¼ tsp' }, { n: 'Peanut oil', use: '2 tbsp' }] },

  { id: 'black-rice-kheer', img: 'images/catalogue/c/desi-rice.jpg', mins: 50, serves: 4,
    en: { t: 'Black rice kheer', tag: 'Sweet', home: ['1 litre milk'],
      steps: ['Soak black rice 2 hours. Cook in milk on low heat, stirring, till thick (about 40 minutes).', 'Fry cashews in ghee, add with crushed cardamom.', 'Let it cool a little, then stir in honey.'] },
    te: { t: 'నల్ల బియ్యం పాయసం', tag: 'తీపి', home: ['1 లీటర్ పాలు'],
      steps: ['నల్ల బియ్యం 2 గంటలు నానబెట్టి, పాలలో సన్న మంటపై చిక్కబడే వరకు ఉడికించండి.', 'నెయ్యిలో జీడిపప్పు వేయించి, యాలకుల పొడితో కలపండి.', 'కొంచెం చల్లారాక తేనె కలపండి.'] },
    shop: [{ n: 'Kalavathi black rice (West Bengal)', use: '½ cup' }, { n: 'Forest wild raw honey', use: '4 tbsp' }, { n: 'Cardamom', use: '4 pods' }, { n: 'Cashew', use: '10 pieces' }, { n: 'Badri Cow Ghee', use: '1 tbsp' }] },

  { id: 'toor-dal', img: '', mins: 30, serves: 4,
    en: { t: 'Andhra toor dal (pappu)', tag: 'Lunch', home: ['2 tomatoes', 'Salt'],
      steps: ['Cook toor dal with turmeric and tomatoes till soft. Mash.', 'Heat ghee, add cumin and dried chillies.', 'Pour over the dal, add salt and serve with rice.'] },
    te: { t: 'కంది పప్పు', tag: 'భోజనం', home: ['2 టమాటాలు', 'ఉప్పు'],
      steps: ['కందిపప్పు, పసుపు, టమాటాలతో మెత్తగా ఉడికించి మెదపండి.', 'నెయ్యిలో జీలకర్ర, ఎండుమిర్చి వేయించండి.', 'పప్పుపై పోసి ఉప్పు కలిపి అన్నంతో వడ్డించండి.'] },
    shop: [{ n: 'Pigeon pea white husk (Toor dal, Raw)', use: '1 cup' }, { n: 'Selam turmeric', use: '¼ tsp' }, { n: 'Tribal cumin', use: '1 tsp' }, { n: 'Native variety dried chilies', use: '3' }, { n: 'Kankrej Cow Ghee', u: '250 g', use: '1 tbsp' }] },

  { id: 'jowar-roti', img: 'images/catalogue/p/jowar-flour-1-kg.jpg', mins: 25, serves: 3,
    en: { t: 'Jowar roti with ghee', tag: 'Dinner', home: ['Warm water', 'Salt'],
      steps: ['Knead jowar flour with warm water and salt into soft dough.', 'Pat into thin rotis, cook on a hot tawa both sides.', 'Spread ghee and serve hot.'] },
    te: { t: 'జొన్న రొట్టె, నెయ్యి', tag: 'రాత్రి భోజనం', home: ['గోరువెచ్చని నీరు', 'ఉప్పు'],
      steps: ['జొన్న పిండిని గోరువెచ్చని నీరు, ఉప్పుతో మెత్తగా కలపండి.', 'పలుచని రొట్టెలుగా ఒత్తి వేడి పెనంపై రెండు వైపులా కాల్చండి.', 'నెయ్యి రాసి వేడిగా వడ్డించండి.'] },
    shop: [{ n: 'Jowar Flour', use: '2 cups' }, { n: 'Sahiwal Cow Ghee', use: '2 tbsp' }] }
];
