// Longer write-ups for each weekend outing, keyed by outing slug.
// Prices and hours change often, and sources disagree, so figures here are attributed or given as ranges.

interface GuideSource {
  label: string;
  url: string;
}

export interface WeekendPlanGuideSection {
  heading: string;
  paragraphs: readonly string[];
}

export interface WeekendPlanGuide {
  /** Direct answer shown under the title. Keep it under about 60 words. */
  answer: string;
  sections: readonly WeekendPlanGuideSection[];
  sources?: readonly GuideSource[];
  checkedAt: string;
}

const checkedAt = "2026-12-16";

export const weekendPlanGuides: Record<string, WeekendPlanGuide> = {
  "entoto-and-shiro-meda": {
    answer:
      "Go up to Entoto Park in the morning, when the views over Addis are clearest, then stop at Shiro Meda on the way down for handwoven scarves and dresses. The park sits on the ridge at the city's northern edge and the market lines Entoto Road below it, so both fit in one half-day.",
    sections: [
      {
        heading: "How much does Entoto Park cost?",
        paragraphs: [
          "Sources disagree. The park's map listing gives 200 birr for Ethiopian adults and 1,000 birr for foreign adults, while some guides say walking in is free with ID. The zipline, archery and other adventure activities cost extra.",
          "One listing says the park doesn't take cash, so have telebirr or a card ready and ask at the gate.",
        ],
      },
      {
        heading: "When should I go to Entoto?",
        paragraphs: [
          "Arrive early. Listings give opening times from 5:00 to 8:30 and closing around 18:00. Mornings are quieter and the haze over the city is lighter.",
          "The ridge rises above 3,000 metres, so it's cooler and windier than central Addis. Bring a layer and shoes for paved hill paths.",
        ],
      },
      {
        heading: "What can I buy at Shiro Meda?",
        paragraphs: [
          "Stalls along Entoto Road sell netela shawls, habesha kemis dresses and gabi blankets, many woven from shemma cotton. The Reporter put habesha kemis between 3,000 and 10,000 birr, depending on the design and the cloth.",
          "Hand-woven pieces take days to make and cost more than machine-embroidered ones, which look flatter up close. Compare a few stalls before you buy. The market is busiest in the weeks before Timkat and Enkutatash.",
        ],
      },
      {
        heading: "Is Entoto Park safe?",
        paragraphs: [
          "Go with a guide or a group, not alone. In February 2026 the US embassy warned of groups robbing walkers in the park with knives and rocks. Stay near the cafes, viewpoints and busy paths, leave valuables at home, and hand things over if anyone threatens you.",
        ],
      },
    ],
    sources: [
      { label: "Tankua's guide: is Addis Ababa safe?", url: "/guides/is-addis-ababa-safe" },
      { label: "The Reporter: habesha kemis prices", url: "https://www.thereporterethiopia.com/8619/" },
      { label: "Tankua's guide to what to wear for Genna and Timkat", url: "/guides/what-to-wear-genna-timkat-shiro-meda" },
    ],
    checkedAt,
  },
  "arat-kilo-museum-morning": {
    answer:
      "Start at the National Museum to see Lucy, the 3.2-million-year-old hominin skeleton, then go up the road to Sidist Kilo for the Ethnological Museum in Haile Selassie's former palace. The museums are about 1.5 km apart. Allow four hours and carry cash birr for tickets.",
    sections: [
      {
        heading: "Where is Lucy in the National Museum?",
        paragraphs: [
          "Lucy is in the palaeontology gallery in the basement. The skeleton on show is a cast, and the original bones are kept in the museum's vault. Upper floors cover Ethiopian history, royal objects and modern art.",
          "Guides report opening hours of about 8:30 to 17:30, with shorter weekend hours in some listings. The museum closes for Genna, Timkat and Meskel.",
        ],
      },
      {
        heading: "What is in the Ethnological Museum?",
        paragraphs: [
          "The museum fills Haile Selassie's former palace on the Addis Ababa University campus at Sidist Kilo and belongs to the Institute of Ethiopian Studies. Its galleries follow life from birth to death across Ethiopia's peoples, with musical instruments and religious art.",
          "The emperor's bedroom and bathroom are kept as they were, including a mirror cracked by bullets during the 1960 coup attempt. Labels are short, and visitors report free English-speaking guides at the door.",
        ],
      },
      {
        heading: "How much do the museums cost?",
        paragraphs: [
          "Both are cheap, but the figures vary. Guides give the National Museum at about 10 birr for Ethiopians and 100 to 300 birr for foreigners. The Ethnological Museum is reported at about 200 birr for foreigners. Bring small notes.",
        ],
      },
    ],
    sources: [
      { label: "Ethiopia Driver: how to see Lucy, 2026", url: "https://ethiopiadriver.com/ethiopia/how-to-see-lucy-at-the-national-museum-of-ethiopia" },
      { label: "Wikipedia: Ethnological Museum, Addis Ababa", url: "https://en.wikipedia.org/wiki/Ethnological_Museum,_Addis_Ababa" },
    ],
    checkedAt,
  },
  "unity-park-with-family": {
    answer:
      "Unity Park fills the grounds of Menelik II's palace in central Addis. It opens Tuesday to Sunday, about 9:00 to 16:00, and closes on Mondays. A standard ticket costs 300 birr for Ethiopians and US$20 for foreign visitors. Arrive in the morning and allow at least three hours.",
    sections: [
      {
        heading: "Which Unity Park ticket should I buy?",
        paragraphs: [
          "The standard ticket covers the gardens, the zoo and the regional pavilions. The special ticket adds the historic palace buildings with a guide, and costs about 1,100 birr for Ethiopians and US$50 for foreigners.",
          "Special tickets stop selling around 15:00. You can buy online through the park's ticketing page, which also shows the current prices.",
        ],
      },
      {
        heading: "What will children like at Unity Park?",
        paragraphs: [
          "The zoo is the usual favourite, with Ethiopia's black-maned lions as the main draw. The regional pavilions introduce the culture of different parts of the country, and the lawns give younger children room to run between stops.",
          "Pick two or three areas before you go in. Trying to see everything in one visit tires small children quickly.",
        ],
      },
    ],
    sources: [
      { label: "Ethiopia Driver: is Unity Park worth visiting? 2026", url: "https://ethiopiadriver.com/ethiopia/is-unity-park-addis-ababa-worth-visiting" },
    ],
    checkedAt,
  },
  "piassa-coffee-and-merkato": {
    answer:
      "Have coffee at Tomoca's original café on Wavel Street, open since 1953, then spend the rest of the morning in Merkato, often called the largest open-air market in Africa. Go on a Saturday between about 7:00 and 10:00, before the crowds. Merkato is quiet on Sundays.",
    sections: [
      {
        heading: "What should I order at Tomoca?",
        paragraphs: [
          "Order a macchiato or a black coffee at the standing counter, the way regulars do. Tomoca also sells its roasted beans by weight, which travel well if you want coffee to take home.",
          "Listings give opening hours from about 6:30 to 20:30, so it's open before Merkato gets busy.",
        ],
      },
      {
        heading: "How do I find my way around Merkato?",
        paragraphs: [
          "The market is split by trade. Spices such as berbere and mitmita have their own lanes, and so do coffee, textiles and household goods. In Minalesh Tera, workers turn old tyres, tins and oil drums into sandals, buckets and stoves.",
          "Pick one area before you arrive. The market covers many city blocks, and wandering without a plan wears you out fast.",
        ],
      },
      {
        heading: "Is Merkato safe to visit?",
        paragraphs: [
          "Pickpocketing is the main risk. Keep your phone and wallet in a front pocket and carry only the cash you plan to spend. Few vendors take cards.",
          "First prices are often high for visitors, so bargain politely. A local guide makes it easier to find specific stalls, and you should ask before you photograph people or shops.",
        ],
      },
    ],
    sources: [
      { label: "Wikipedia: Tomoca Coffee", url: "https://en.wikipedia.org/wiki/Tomoca_Coffee" },
      { label: "Ethiopia Driver: visiting Merkato safely, 2026", url: "https://ethiopiadriver.com/ethiopia/how-to-visit-merkato-addis-ababa-safely" },
      { label: "Tankua's guide to Merkato market", url: "/guides/merkato-addis-ababa-market-guide" },
    ],
    checkedAt,
  },
  "adwa-and-old-piassa": {
    answer:
      "The Adwa Victory Memorial in Piassa tells the story of Ethiopia's 1896 victory over Italy at Adwa. Plan one to two hours inside, then walk to St George's Cathedral next door and the Menelik II statue. The official ticket is US$10 for foreign visitors and 200 birr for Ethiopians.",
    sections: [
      {
        heading: "What is inside the Adwa Victory Memorial?",
        paragraphs: [
          "The museum has a large model of the battlefield, weapons from the campaign, and galleries on the farmers, women and pan-African figures connected to the victory. Tsehay, Ethiopia's first aircraft, is also on display.",
          "The museum sells a camera ticket for 2,000 birr, and a past visitor was told no photos inside. Ask at the desk, or take your photos on the plaza.",
        ],
      },
      {
        heading: "When is the Adwa museum open?",
        paragraphs: [
          "The official site lists 9:00 to 20:00 every day, checked on December 20, 2026. Its booking calendar marks some dates as unavailable, so check yours before you go. One foreign visitor in December 2025 was charged US$20 in cash dollars, so carry some.",
        ],
      },
      {
        heading: "What else is there to see in Piassa?",
        paragraphs: [
          "St George's Cathedral stands beside the memorial, and the Menelik II statue is a short walk away. Piassa is the city's old commercial centre, with Italian-era buildings, gold shops and the Taitu Hotel, opened by Empress Taytu in 1898.",
          "Finish with coffee at Tomoca on Wavel Street, a few minutes on foot from the cathedral.",
        ],
      },
    ],
    sources: [
      { label: "Adwa Victory Memorial: official tickets", url: "https://adwavictorymemorial.gov.et/tickets" },
      { label: "Africa Tour Operators: Adwa Victory Memorial Museum", url: "https://www.africatouroperators.org/ethiopia/adwa-victory-memorial-museum/" },
    ],
    checkedAt,
  },
  "science-museum-and-friendship-park": {
    answer:
      "Do the Ethiopian Science Museum on a Saturday morning, because one listing shows it closing at 12:30 on Saturdays and all day Sunday. Then spend the afternoon at Friendship Park and stay for the fountain show around 19:00. The museum lists 400 birr for adults and 200 for children.",
    sections: [
      {
        heading: "What is in the Ethiopian Science Museum?",
        paragraphs: [
          "The museum opened in October 2022 in central Addis, with its entrance off Menelik II Avenue. Exhibits cover artificial intelligence, climate change and water, and many are hands-on, which suits children from about six.",
          "Films in the dome and the flight simulator cost extra, and the simulator has a small number of places each day. Go up to the roof for views over the city.",
        ],
      },
      {
        heading: "What can families do at Friendship Park?",
        paragraphs: [
          "Friendship Park opened in 2020 around an artificial lake, with an outdoor amphitheatre, gardens, playgrounds, a running track and cafés. Listings give daily hours of about 6:00 to 19:30.",
          "Reported entry fees range from about 120 to 140 birr. In the evening, the fountain on the lake runs a show of water jets and lights, starting around 19:00.",
        ],
      },
      {
        heading: "How should I plan the day?",
        paragraphs: [
          "Arrive at the museum when it opens, eat lunch nearby, then move to the park in the afternoon. Keep the park part loose, so the group can stay longer at the museum if it's going well.",
        ],
      },
    ],
    sources: [
      { label: "Wanderlog: Ethiopian Science Museum listing", url: "https://wanderlog.com/place/details/10409678/museo-etiope-della-scienza" },
      { label: "What's Out Addis: Friendship Park", url: "https://www.whatsoutaddis.com/friendship-park-an-oasis-in-the-heart-of-addis/" },
    ],
    checkedAt,
  },
  "gullele-botanic-garden": {
    answer:
      "Gullele Botanic Garden covers the lower slopes of Entoto in north-western Addis. Entry is about 50 to 100 birr, paid at the southern entrance. It opens in daylight hours, about 8:00 to 18:00, and some listings say it closes on Sundays, so go on a Saturday morning.",
    sections: [
      {
        heading: "What is there to see at Gullele?",
        paragraphs: [
          "The garden is planted with native Ethiopian trees, shrubs and flowers, with information on plant conservation. Paths climb through forest from the lower café, and one visitor describes a walk of about 3 km to the top.",
          "It's one of the quietest green spaces in the city, so it suits a slow morning more than a busy family day.",
        ],
      },
      {
        heading: "What should I bring?",
        paragraphs: [
          "Wear shoes with grip, because the upper paths are steep and can be muddy after rain. Bring water, since there's little to buy once you leave the café area. Confirm the hours by phone before you set off, because listings disagree.",
        ],
      },
      {
        heading: "Is it safe to walk at Gullele?",
        paragraphs: [
          "Don't go alone. It's a quiet forest on the Entoto side of the city, and UK travel advice names Entoto among the areas where attacks on visitors and residents have gone up. Go with a group, stay on the main paths and leave valuables at home.",
        ],
      },
    ],
    sources: [
      { label: "Tankua's guide: is Addis Ababa safe?", url: "/guides/is-addis-ababa-safe" },
      { label: "Newflower: Gullele Botanical Garden", url: "https://newflower.com/blog/gullele-botanical-garden" },
      { label: "Tripadvisor: Gullele Botanical Garden reviews", url: "https://www.tripadvisor.com/Attraction_Review-g293791-d10895149-Reviews-Gullele_Botanical_Garden-Addis_Ababa.html" },
    ],
    checkedAt,
  },
  "bole-injera-and-buna": {
    answer:
      "Share a beyaynetu platter at an Ethiopian restaurant in Bole, then finish with coffee at Tomoca's Bole branch. For music and dancing with dinner, book a cultural restaurant such as Yod Abyssinia in Bole Medhanealem or 2000 Habesha. Expect a 10% service charge and 15% VAT on top of menu prices.",
    sections: [
      {
        heading: "What should we order?",
        paragraphs: [
          "Beyaynetu is a large injera covered with small portions of lentils, chickpea shiro, greens and other stews, and it's the easiest way for a group to try many dishes at once. On Wednesdays and Fridays, and during fasting seasons, many places serve mainly plant-based food.",
          "If your group eats meat, add tibs, which is sautéed beef or lamb, or kitfo, minced beef served raw or lightly cooked.",
        ],
      },
      {
        heading: "Are the cultural restaurants worth it?",
        paragraphs: [
          "They're aimed at visitors, but the evening shows of music and dance from different regions are good fun with a group. Book ahead on weekends and ask about any show charge when you reserve.",
          "For a quieter lunch, any busy local restaurant in Bole serves the same dishes for less.",
        ],
      },
      {
        heading: "How does the coffee ceremony work?",
        paragraphs: [
          "Beans are roasted, ground and brewed in a clay jebena, usually over three rounds called abol, tona and bereka. A full ceremony takes about an hour, so ask the restaurant in advance if you want one. For a quick cup, Tomoca's Bole branch serves it over the counter.",
        ],
      },
    ],
    sources: [
      { label: "Lonely Planet: Addis Ababa restaurants", url: "https://www.lonelyplanet.com/ethiopia/addis-ababa/restaurants" },
      { label: "Tankua's guide to Ethiopian table manners", url: "/guides/ethiopia-cultural-etiquette" },
    ],
    checkedAt,
  },
  "central-addis-palace-and-gardens": {
    answer:
      "The National Palace Museum is the Jubilee Palace, built for Haile Selassie's 1955 silver jubilee and opened to the public in June 2025. The official site lists Tuesday to Friday 9:00 to 16:00 and weekends 9:00 to 17:00. Launch tickets were 300 birr regular and 1,000 birr special.",
    sections: [
      {
        heading: "What can I see at the National Palace Museum?",
        paragraphs: [
          "Exhibits include a collection of royal cars, rooms from the former palace, royal objects and gifts from foreign governments. One guide says the standard ticket covers the grounds, and the special ticket adds the palace rooms with a guide.",
          "Foreign visitors have reported paying between US$25 and US$50, so check the price on the museum's site before you go.",
        ],
      },
      {
        heading: "How should I fill the rest of the day?",
        paragraphs: [
          "Friendship Park is a short walk away, with a lake, gardens and cafés for lunch and a slow afternoon. If you stay into the evening, the fountain show on the lake starts around 19:00.",
          "Leave time for security checks at the palace gate and for midday traffic on Menelik II Avenue.",
        ],
      },
    ],
    sources: [
      { label: "Fana: National Palace Museum opens to the public", url: "https://www.fanamc.com/english/newly-renovated-national-palace-museum-officially-opens-to-the-public/" },
      { label: "Addis Insight: National Palace Museum opening", url: "https://addisinsight.net/2025/06/17/national-palace-museum-officially-opens-its-doors-to-the-public/" },
    ],
    checkedAt,
  },
  "abrehot-library-reading-morning": {
    answer:
      "Abrehot Library near Arat Kilo is free for every reader, and you can sign up at the desk in one visit. The library says its reading spaces are open around the clock, with the office open Monday to Saturday, 8:00 to 17:00. Bring photo ID for membership.",
    sections: [
      {
        heading: "What is at Abrehot Library?",
        paragraphs: [
          "Abrehot opened in 2022 as the city's largest public library. The library lists over 100,000 books, and its shelves have room for more than a million. Reading halls are quiet and bright, and many students come to study.",
          "Ask staff where to find books in English or your preferred language. Bring your own book if you just want a quiet place to read.",
        ],
      },
      {
        heading: "What else can I do nearby?",
        paragraphs: [
          "Arat Kilo is a short ride away, with the National Museum and the Ethnological Museum on the Sidist Kilo campus. Pair a quiet hour of reading with one museum for a calm half-day.",
        ],
      },
    ],
    sources: [
      { label: "Wikipedia: Abrehot Library", url: "https://en.wikipedia.org/wiki/Abrehot_Library" },
      { label: "Abrehot Library catalogue", url: "https://library.abrehot.org.et/" },
    ],
    checkedAt,
  },
  "bishoftu-lakes-overnight": {
    answer:
      "Bishoftu is about 45 km south-east of Addis, roughly an hour on the toll expressway. Its crater lakes make an easy overnight trip: stay at a lodge on Lake Babogaya or Lake Kuriftu, and visit Lake Hora Arsedi on the second morning before driving back.",
    sections: [
      {
        heading: "Which Bishoftu lake should I choose?",
        paragraphs: [
          "Lake Babogaya is the quietest, with lodges and cafés on green slopes. Lake Kuriftu is best known for the Kuriftu Resort, which sells day passes. Lake Hora Arsedi, about 2 km from the town centre, is where the Oromo Irreecha thanksgiving festival takes place.",
        ],
      },
      {
        heading: "When should I avoid Bishoftu?",
        paragraphs: [
          "Skip the Irreecha weekend in early October unless you're going for the festival, because roads and lodges fill up. Other weekends are busy with Addis residents too, so book your room before you leave.",
        ],
      },
      {
        heading: "Can I swim in the lakes?",
        paragraphs: [
          "Sources disagree on open-water swimming, so ask your lodge first. Most resorts have pools. Evenings by the water get cool, so pack a sweater.",
        ],
      },
    ],
    sources: [
      { label: "Ethiopia Driver: what to do in Bishoftu", url: "https://ethiopiadriver.com/ethiopia/what-is-there-to-do-in-bishoftu-debre-zeit" },
      { label: "Wikipedia: Bishoftu", url: "https://en.wikipedia.org/wiki/Bishoftu" },
    ],
    checkedAt,
  },
};

export function getWeekendPlanGuide(slug: string) {
  return weekendPlanGuides[slug];
}
