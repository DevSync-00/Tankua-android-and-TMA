type GuideLink = { label: string; url: string };

export type GuideSection = { heading: string; paragraphs: string[]; bullets?: string[]; links?: GuideLink[] };

export type TravelGuide = {
  slug: string;
  title: string;
  description: string;
  category: string;
  location: string;
  image: string;
  imageAlt: string;
  imageCredit?: GuideLink & { license?: GuideLink };
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  intro: string;
  sections: GuideSection[];
  relatedTourQuery: string;
  showRelatedDepartures?: boolean;
  sources?: GuideLink[];
  advisory?: { checkedAt: string; text: string; links?: GuideLink[] };
};

const northAdvisoryLinks: GuideLink[] = [
  { label: "Holiday travel update for 2026-27", url: "/guides/genna-timkat-2027-holiday-travel" },
  { label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
];

export const travelGuides: TravelGuide[] = [
  {
    slug: "bishoftu-day-trip-from-addis-ababa",
    title: "Bishoftu Day Trip from Addis Ababa: Lakes, Costs and How to Get There",
    description: "Bishoftu's crater lakes are about an hour from Addis Ababa by expressway. Which lake to choose, what a car or minibus costs, a simple day plan and current travel advice, checked January 2, 2027.",
    category: "Destinations",
    location: "Bishoftu",
    image: "/images/lake-kuriftu-bishoftu-steps.jpg",
    imageAlt: "Stone steps lined with bougainvillea leading down to Lake Kuriftu in Bishoftu, with two people walking towards the water",
    imageCredit: {
      label: "Photo by Ninaras, Wikimedia Commons, December 2017, resized",
      url: "https://commons.wikimedia.org/wiki/File:Kuriftu_Lake_in_Bishoftu,_Ethiopia.jpg",
      license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    },
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    readingMinutes: 5,
    intro: "Bishoftu is the easiest way to get out of Addis Ababa for a day. It's about 45 to 50 km south-east of the city, roughly an hour on the expressway, and the town is built around a group of crater lakes. Pick one lake for lunch and one for a walk, and you can be back before dark. A car with a driver starts at about US$80 for up to four people.",
    advisory: {
      checkedAt: "2027-01-02",
      text: "The UK advises against all but essential travel to most of East Shewa zone, where Bishoftu is. It makes an exception for the Addis Ababa to Adama expressway and the area within 10 km of it between Addis and Bishoftu. On December 23, 2026 it added the A7 road in East Shewa to its warnings, so don't carry on south from Bishoftu towards the Rift Valley lakes. Check again the day before you go.",
      links: [
        { label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      ],
    },
    sections: [
      {
        heading: "Which Bishoftu lake should I visit?",
        paragraphs: ["Two lakes are enough for one day. Much of the shoreline belongs to hotels and resorts, so the lake you pick often comes down to where you want to eat."],
        bullets: [
          "Lake Babogaya: lakeside lodges, with Mount Yerer behind the water. Good for a long lunch.",
          "Lake Kuriftu: the smallest, and home to the big Kuriftu resort.",
          "Lake Hora: about 2 km from the centre, with birds and a footpath. Ethiopia's tourism site advises against walking it alone.",
          "Lake Bishoftu: closest to the middle of town, with views down from the crater rim.",
          "Chelekleka: a shallow seasonal wetland rather than a crater lake. Go for the birds, which can include flamingos and pelicans.",
        ],
      },
      {
        heading: "How do I get from Addis Ababa to Bishoftu?",
        paragraphs: [
          "Most people go by car. The expressway takes 45 minutes to an hour in light traffic, and getting out of Addis is the slow part. The old road through Akaki and Dukem has no toll but usually takes longer.",
          "Shared minibuses are much cheaper. The train isn't a safe plan for a day trip: Bishoftu has a station, but sources disagree on whether passenger trains stop there, and a timetable checked in December 2026 doesn't list it.",
        ],
        bullets: [
          "Car and driver: from about US$80 return for one to four people. One company's price includes fuel, tolls and parking, but not meals or boats.",
          "Minibus: one guide gives 60 to 150 birr each way, taking 1 to 1.5 hours. Ask the fare before you get in.",
          "Around town: a short bajaj ride is listed at 10 to 50 birr.",
        ],
        links: [{ label: "Getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" }],
      },
      {
        heading: "What does a day in Bishoftu cost?",
        paragraphs: [
          "Transport is the biggest cost, so it helps to go as a group. Four people sharing a US$80 car pay US$20 each, plus lunch and anything they do at the lake.",
          "We couldn't confirm a current day-pass price for the Kuriftu resort, or a fixed entry fee for the lakes. Call the place you plan to visit and ask what it costs to come in, and whether that includes food or the pool.",
        ],
        links: [{ label: "How much a trip to Ethiopia costs in 2027", url: "/guides/ethiopia-trip-cost" }],
      },
      {
        heading: "Is Kuriftu Water Park worth adding?",
        paragraphs: [
          "If you're travelling with children, probably. It takes up most of a day, so treat it as the whole trip instead of squeezing it in between lakes.",
          "On January 2, 2027, the park's ticket site listed 2,400 birr for anyone 12 and over and 2,100 birr for younger children. Those tickets work until April 1, 2027 and can't be refunded. The site doesn't give opening hours, so call 9693 before you pay.",
        ],
        links: [{ label: "Kuriftu Water Park tickets", url: "https://gwp.kurifturesorts.com/" }],
      },
      {
        heading: "What does a good day look like?",
        paragraphs: ["This plan leaves time for traffic and gets you back in daylight."],
        bullets: [
          "8:00 a.m. Leave Addis.",
          "9:30 a.m. Walk by Lake Hora with someone else or a local guide.",
          "11:30 a.m. Stop for coffee and the view over Lake Bishoftu.",
          "1:00 p.m. Have lunch at Lake Babogaya or Lake Kuriftu. Book ahead at weekends.",
          "3:30 p.m. Start back. Sunset is a little after 6 p.m. in January.",
        ],
      },
      {
        heading: "Can I swim in the lakes?",
        paragraphs: ["Don't count on it. Advice differs from lake to lake, the crater sides are steep, and you shouldn't expect a lifeguard. Ask the lodge before you get in, or choose somewhere with a pool."],
      },
      {
        heading: "What should I know before I go?",
        bullets: [
          "Don't photograph military sites or personnel. Bishoftu is home to the Ethiopian Air Force.",
          "Bring cash in birr. Cards and ATMs are less reliable than in Addis.",
          "Stay on clear paths around the crater rims.",
          "Ask your driver about fuel the day before. Shortages this season have meant long queues.",
          "Genna is on Thursday, January 7, so check that restaurants are open if you go that day.",
        ],
        paragraphs: ["Bishoftu is also called Debre Zeyit or Debre Zeit. Drivers and older maps use both names."],
      },
      {
        heading: "Should I stay overnight?",
        paragraphs: ["Stay if you want a slow evening by the water or an early start for the birds. Otherwise one day is enough. Nights by the lakes get cool, so pack a layer."],
        links: [
          { label: "A night beside Bishoftu's lakes", url: "/weekend/outings/bishoftu-lakes-overnight" },
          { label: "Other day trips from Addis Ababa", url: "/guides/day-trips-from-addis-ababa" },
          { label: "Browse trips on Tankua", url: "/tours" },
        ],
      },
    ],
    relatedTourQuery: "Bishoftu",
    showRelatedDepartures: true,
    sources: [
      { label: "UK FCDO: Ethiopia warnings and insurance (updated December 23, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      { label: "UK FCDO: Ethiopia regional risks", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" },
      { label: "Visit Ethiopia: Bishoftu", url: "https://www.visitethiopia.et/space/bishoftu" },
      { label: "Ethiopia Driver: what to do in Bishoftu, updated December 2026", url: "https://ethiopiadriver.com/ethiopia/what-is-there-to-do-in-bishoftu-debre-zeit" },
      { label: "Ethiopia Driver: Addis to Bishoftu by car, updated December 2026", url: "https://ethiopiadriver.com/ethiopia/how-long-addis-ababa-to-bishoftu-by-car" },
      { label: "Ethiopia Driver: Bishoftu day trip price", url: "https://ethiopiadriver.com/private-driver/bishoftu-day-trip" },
      { label: "Kuriftu Water Park: ticket prices, checked January 2, 2027", url: "https://gwp.kurifturesorts.com/" },
      { label: "TravelDojo: Bishoftu transport fares", url: "https://www.traveldojo.com/bishoftu/" },
      { label: "Ethiopia Railway (independent site): timetable, checked December 17, 2026", url: "https://ethiopiarailway.com/train-schedule/" },
      { label: "Wikipedia: Bishoftu", url: "https://en.wikipedia.org/wiki/Bishoftu" },
    ],
  },
  {
    slug: "ethiopia-trip-cost",
    title: "How Much Does a Trip to Ethiopia Cost in 2027?",
    description: "Plan on about US$45 to US$80 a day in Addis Ababa on a budget, or US$150 to US$175 in a mid-range hotel. Prices for rooms, food, taxis, museums, day trips, flights and the visa, checked December 31, 2026.",
    category: "Travel planning",
    location: "Ethiopia",
    image: "/images/addis-ababa-fruit-shop-night.jpg",
    imageAlt: "A fruit and vegetable shop lit up at night on a street in Addis Ababa, with people sitting outside under orange awnings",
    imageCredit: {
      label: "Photo by Jean Rebiffé, Wikimedia Commons, July 2014, cropped and resized",
      url: "https://commons.wikimedia.org/wiki/File:01_-_Vegetable_shop_by_night_in_Addis_Ababa,_Ethiopia.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
    readingMinutes: 7,
    intro: "For one person in Addis Ababa, plan on about US$45 to US$80 a day on a budget, US$150 to US$175 with a mid-range hotel, and US$380 or more with a five-star room and a private driver. Two people sharing a mid-range room pay about US$95 to US$110 each. That doesn't include your international flight, visa or travel insurance. Your hotel makes the biggest difference. Food, coffee and rides are cheap.",
    sections: [
      {
        heading: "How much money do I need per day in Addis Ababa?",
        paragraphs: ["These are our own estimates for one person, added up from the prices further down. Room costs include about 30% for taxes and service, which booking sites often leave out."],
        bullets: [
          "Budget, US$45 to US$80: a simple room, two local meals and a couple of coffees, a few app rides, one cheap museum.",
          "Mid-range, US$150 to US$175: a mid-range hotel in Kazanchis or Bole, one meal out at a well-known restaurant, app rides all day, one bigger ticket such as Unity Park or the Adwa museum.",
          "Comfortable, from US$380: a five-star hotel, hotel restaurants, and a car with a driver for the day.",
          "Two people sharing a mid-range room: about US$95 to US$110 each.",
        ],
      },
      {
        heading: "What does a week in Ethiopia cost?",
        paragraphs: [
          "Here's a week based in Addis Ababa, with the visa, a SIM card and airport rides included. Your flight to Ethiopia, insurance, shopping and tips are extra.",
          "Flying to Harar for a night or two adds about US$100 for the return flight to Dire Dawa at the cheapest fare, plus the road transfer and a guide.",
        ],
        bullets: [
          "Budget, one person: about US$530, with no paid day trip.",
          "Mid-range, one person: about US$1,325, with one day trip.",
          "Mid-range, two people sharing: about US$865 each, with one day trip.",
        ],
        links: [
          { label: "7-day Ethiopia itinerary", url: "/guides/7-day-ethiopia-itinerary-first-time-visitors" },
          { label: "Harar travel guide", url: "/guides/harar-travel-guide" },
        ],
      },
      {
        heading: "Why do prices online disagree so much?",
        paragraphs: [
          "Mostly because of the exchange rate. Before the birr was floated in July 2024, a dollar bought between 50 and 60 birr. On December 31, 2026, the Commercial Bank of Ethiopia was buying dollars at about 161 birr. Some guides labelled 2026 still convert at 57, so their dollar prices are wrong.",
          "Prices in birr have gone up too. Inflation was 14.6% in the year to October 2026. If a page gives a price with no date, or uses an exchange rate far from 160, don't plan around it.",
          "Some budget calculators say you can do Addis on US$11 a day. We couldn't find a way to make that work with a room, food and transport at today's prices.",
        ],
        links: [{ label: "Money in Ethiopia: cash, cards and ATMs", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "How much is a hotel in Addis Ababa?",
        paragraphs: [
          "One travel site's 2026 averages put a mid-range room at about US$96 a night in Bole, US$75 in Kazanchis and US$43 in Piassa. Budget rooms average US$43, US$32 and US$16 in the same areas. Another guide, updated in September 2026, gives US$180 to US$300 for five-star hotels.",
          "Then check the tax. VAT is 15%, the city has charged a 5% tax on rooms since June 2026, and many hotels add service, often around 10%. A US$75 room can end up close to US$100. Ask for the full total in writing.",
          "Rooms get harder to find around Genna, Timket and the African Union summit in February, so book those dates early.",
        ],
        links: [{ label: "Where to stay in Addis Ababa", url: "/guides/where-to-stay-addis-ababa" }],
      },
      {
        heading: "How much is food and coffee?",
        paragraphs: ["Local food is good value, and you can eat well for under US$15 a day. Hotel restaurants cost much closer to European prices. The first three figures come from Numbeo in December 2026, where only 22 people had sent in prices, so treat them as a guide."],
        bullets: [
          "Simple local meal: about US$4, or 650 birr",
          "Three-course dinner for two, mid-range: about US$45",
          "Local beer: about US$0.80, or 130 birr",
          "Traditional meal at a well-known restaurant: US$12 to US$20",
          "Main course in a big hotel: US$15 to US$30, before tax and service",
          "Macchiato at a city cafe: 120 birr, or about US$0.75, on one cafe's October 2026 menu. Coffee from a street seller costs much less.",
        ],
        links: [
          { label: "What to eat in Ethiopia and how to order", url: "/guides/ethiopian-food-guide" },
          { label: "Fasting food before Genna", url: "/guides/ethiopian-fasting-food-before-genna" },
        ],
      },
      {
        heading: "How much are taxis and transport?",
        paragraphs: ["Use a ride app and you'll see the price before you get in. The airport is where people overpay. A local driver company says taxis there ask foreigners for US$30 to US$60, for a trip that costs a few dollars on an app. The company sells its own pickups, so bear that in mind, but the gap is real."],
        bullets: [
          "App ride from Bole airport to the centre: about 400 to 1,200 birr, or US$2.50 to US$7.50",
          "Pre-booked airport pickup: from about US$30 a car. Some hotels do it free, so ask first.",
          "Minibus: 10 birr for a short hop, up to about 55 birr for the longest city routes, after a rise in March 2026",
          "Car with a driver in the city: from US$60 to US$75 a day for the whole car",
        ],
        links: [{ label: "Getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" }],
      },
      {
        heading: "How much are museums and sights?",
        paragraphs: ["Foreign visitors pay more than Ethiopians at most places. The big-ticket sights are priced in dollars, and the older museums are very cheap. Carry small birr notes and a few dollars."],
        bullets: [
          "National Museum, home of Lucy: about 100 to 300 birr",
          "Adwa Victory Memorial: US$10",
          "Unity Park: US$20, or US$50 with the palace buildings",
          "National Palace Museum: reported between US$25 and US$50",
          "Science Museum: 400 birr",
          "Friendship Park: about 120 to 140 birr",
        ],
        links: [{ label: "Best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" }],
      },
      {
        heading: "How much do tours and day trips cost?",
        paragraphs: [
          "A guided city tour is usually listed at US$40 to US$100 a person, and a day trip out of the city at US$50 to US$115. A car and driver to the Bishoftu lakes starts at about US$80 for the whole car, so for two or more people that can work out cheaper than a tour.",
          "Before you compare prices, ask what's included: fuel, entry fees, lunch, the guide, and whether the price is per person or per car.",
        ],
        links: [
          { label: "Day trips you can take right now", url: "/guides/day-trips-from-addis-ababa" },
          { label: "Browse trips on Tankua", url: "/tours" },
        ],
      },
      {
        heading: "How much are flights inside Ethiopia?",
        paragraphs: [
          "On December 31, 2026, Ethiopian Airlines listed return flights from Addis to Dire Dawa, the airport for Harar, from 16,371 birr, or about US$100. That was the price on most January dates shown. One Genna date was double, at 33,675 birr.",
          "Those fares are from the airline's Ethiopia site, in birr. We couldn't confirm that you'll see the same price when you book from abroad, so check with your own dates.",
        ],
      },
      {
        heading: "How much is the Ethiopia visa?",
        paragraphs: ["A tourist e-visa is listed at US$62 for 30 days and US$152 for 90 days, both single entry. Two independent visa guides give those same fees from the official portal, one of them checked on December 30, 2026. We couldn't load the fee table ourselves, so go by the price you see when you apply. Use only evisa.gov.et, because other sites add their own charges."],
        links: [
          { label: "Official Ethiopian e-visa site", url: "https://www.evisa.gov.et/" },
          { label: "Ethiopia travel requirements", url: "/guides/ethiopia-travel-requirements" },
        ],
      },
      {
        heading: "What do people forget to budget for?",
        paragraphs: ["Add 10 to 15% on top of your total, and check these before you go."],
        bullets: [
          "Travel insurance that covers the places on your route. Many policies don't pay out where your government advises against travel.",
          "A SIM card with data: about US$10 for a week.",
          "Tips: rounding up or about 10% in restaurants, and something for guides and drivers.",
          "Camera tickets: 2,000 birr at the Adwa memorial.",
        ],
        links: [
          { label: "SIM cards and eSIMs in Ethiopia", url: "/guides/ethiopia-sim-card-esim-mobile-data" },
        ],
      },
      {
        heading: "How can I spend less?",
        paragraphs: ["Start with the room, because that's where most of the money goes."],
        bullets: [
          "Stay in Kazanchis or Piassa instead of Bole.",
          "Share a car and driver with other travellers.",
          "Eat your main meal at lunch in a busy local place.",
          "Buy a SIM at the airport so you can use ride apps from the first day.",
          "Watch a Genna or Timket procession. They're free.",
        ],
        links: [{ label: "Timket in Addis Ababa, hour by hour", url: "/guides/timkat-addis-ababa-jan-meda" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Addis Fortune: Commercial Bank of Ethiopia exchange rates (December 31, 2026)", url: "https://exchange.addisfortune.news/bank/commercial-bank-of-ethiopia" },
      { label: "The Rio Times: Ethiopia inflation, October 2026", url: "https://www.riotimesonline.com/?s=ethiopia+inflation" },
      { label: "Numbeo: prices in Addis Ababa, December 2026", url: "https://www.numbeo.com/cost-of-living/in/Addis-Ababa" },
      { label: "Ethiopia Visitors Hub: cost of visiting Addis Ababa, updated September 2026", url: "https://ethiopiavisitorshub.com/cost-of-visiting-addis-ababa/" },
      { label: "Cafeography: coffee prices, November 2026", url: "https://www.cafeography.com/guides/coffee-prices-around-the-world" },
      { label: "Ethiopia Driver: Bole airport taxi prices, updated December 2026", url: "https://ethiopiadriver.com/ethiopia/bole-airport-taxi-price" },
      { label: "Ethiopia Driver: car with driver and day trip prices", url: "https://ethiopiadriver.com/private-driver/private-driver-addis-ababa" },
      { label: "Drive Ethiopia: car with driver prices", url: "https://driveethiopia.com/ethiopia-car-rental/car-with-driver/" },
      { label: "Borkena: minibus and bus fare rise, March 2026", url: "https://borkena.com/ethiopia-addis-ababa-city-administration-introduce-fare-hike/" },
      { label: "Hess Travel Ethiopia: tour prices, checked July 2026", url: "https://hesstravelethiopia.com/ethiopia-tours/" },
      { label: "Ethiopian Airlines: Addis Ababa to Dire Dawa fares", url: "https://www.ethiopianairlines.com/en-et/flights-from-addis-ababa-to-dire-dawa" },
      { label: "Drive Ethiopia: visa fees, checked December 30, 2026", url: "https://driveethiopia.com/blog/ethiopia-e-visa-application/" },
      { label: "eVisa Ethiopia Help: visa fees, updated December 2, 2026", url: "https://evisaethiopia.help/" },
      { label: "PwC: Ethiopia VAT rate", url: "https://taxsummaries.pwc.com/ethiopia/corporate/other-taxes" },
    ],
  },
  {
    slug: "is-addis-ababa-safe",
    title: "Is Addis Ababa Safe? What Visitors Need to Know in 2027",
    description: "Is Addis Ababa safe to visit right now? What UK, US, Canadian and Irish travel advice says, which areas need care, common street tricks, taxis, solo women, Genna and Timket crowds, and who to call.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/churchill-avenue-addis-ababa-street.jpg",
    imageAlt: "People walking along the pavement on Churchill Avenue in Addis Ababa in daylight, with cars and office blocks beside them",
    imageCredit: {
      label: "Photo by Francisco Anzola, Wikimedia Commons, February 2016, resized",
      url: "https://commons.wikimedia.org/wiki/File:Walking_dowh_Churchill_(25070199852).jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-12-28",
    updatedAt: "2026-12-28",
    readingMinutes: 7,
    intro: "Yes, with care. The UK, Canada and Ireland don't warn against visiting Addis Ababa itself. The US rates all of Ethiopia \"Reconsider Travel\" but calls the city stable. The risk you're most likely to meet is theft: pickpockets, phone snatching and a growing number of muggings, mostly after dark. Use a car at night, keep your phone out of sight, and don't assume that what's true in Addis is true outside it.",
    sections: [
      {
        heading: "What do governments say about Addis Ababa right now?",
        paragraphs: ["We checked these on December 28, 2026. Read your own country's page again before you book and before you fly, because your insurance may depend on it."],
        bullets: [
          "UK: no warning against travel to Addis itself, but many of the regions around it are covered by one. Last updated December 23. It says mugging is on the rise.",
          "US: Level 3, \"Reconsider Travel\", for Ethiopia as a whole. It describes the security situation in Addis as stable.",
          "Canada: avoid non-essential travel to Ethiopia, but the city is left out of that. For Addis the advice is a high degree of caution, because of crime and protests that could turn violent.",
          "Ireland: calls the city \"currently calm\", and asks for a high degree of caution.",
        ],
        links: [
          { label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia" },
          { label: "US travel advisory for Ethiopia", url: "https://travel.state.gov/en/international-travel/travel-advisories/ethiopia.html" },
          { label: "Canada's travel advice for Ethiopia", url: "https://travel.gc.ca/destinations/ethiopia" },
          { label: "Ireland's travel advice for Ethiopia", url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/ethiopia/" },
        ],
      },
      {
        heading: "What is the real risk for a visitor?",
        paragraphs: [
          "Losing your phone. Ireland's advice says violent crime against foreigners is unusual, but that street robberies and muggings have gone up and can turn violent. Canada says assaults and burglaries in Addis happen most often after dark. The UK has reports of knifepoint robberies and of victims being choked unconscious.",
          "There is also a terrorism threat across the country. The UK lists hotels, restaurants, markets, places of worship and festivals among the places that could be targeted. You can't plan that risk away, but you can stay out of large crowds and leave if something feels wrong.",
          "We looked for recent police crime figures for the city and couldn't find any, so be wary of websites that give Addis an exact safety score.",
        ],
      },
      {
        heading: "Which areas need the most care?",
        paragraphs: ["You'll probably visit some of these, and that's fine. Go in daylight, go with someone, and take a car between stops."],
        bullets: [
          "Bole Medhanealem, Bole Atlas and Meskel Square: the UK reports a rise in crime here and says not to travel alone if you can avoid it.",
          "Entoto and the Yeka hills: same UK advice. In February 2026 the US embassy also warned of groups robbing walkers in Entoto Park with knives and rocks, and some victims were hurt.",
          "Piassa, Merkato, Bole and Churchill Road: Ireland names these for bag snatching and pickpockets, especially as you get out of a taxi.",
          "Bole Airport: watch your bags in the crowd outside, and at the security check on the way in.",
        ],
        links: [
          { label: "Where to stay in Addis Ababa, area by area", url: "/guides/where-to-stay-addis-ababa" },
          { label: "How to visit Merkato", url: "/guides/merkato-addis-ababa-market-guide" },
          { label: "US embassy alert on Entoto Park, February 2026", url: "https://allafrica.com/stories/202602090195.html" },
        ],
      },
      {
        heading: "Can I still go to Entoto Park?",
        paragraphs: ["Yes, but not alone and not on the empty trails. Go in the morning with a guide or a group, stay near the main gate, cafes and viewpoints, and have your driver wait. Leave jewellery and your good watch at the hotel. If you'd rather skip the hill, Friendship Park and Unity Park are in the middle of the city."],
        links: [{ label: "Which Addis Ababa park to visit", url: "/guides/addis-ababa-parks-guide" }],
      },
      {
        heading: "Can I walk around during the day?",
        paragraphs: ["Yes, on busy streets. Bole, Kazanchis, Piassa and Arat Kilo are all places visitors explore on foot. Both Canada and Ireland warn about phones, so step into a shop or cafe to check your map or take a call. Canada also suggests facing the traffic as you walk and not wearing a bag strapped across your body, because thieves grab them from passing motorbikes and cars."],
      },
      {
        heading: "Is it safe to go out at night?",
        paragraphs: ["Yes, if you go by car, door to door. Ireland advises against walking alone after nightfall, and Canada says to avoid walking outside after dark. Book your ride from inside the restaurant or club, check the plate, and go home with the people you came with. Use an ATM in the daytime, inside a bank or hotel."],
        links: [
          { label: "Ethio-jazz and live music in Addis Ababa", url: "/guides/ethio-jazz-live-music-addis-ababa" },
          { label: "Money in Ethiopia: cash, cards and ATMs", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" },
        ],
      },
      {
        heading: "What tricks should I look out for?",
        paragraphs: ["Most start with someone getting close to you or your bag. A firm \"no, thank you\" and a few steps away usually ends it."],
        bullets: [
          "The spill: someone spits or spills something on you, then helps you clean up while a friend goes through your pockets.",
          "The grab: a young person takes your arm, begs or pretends to be ill while another takes your phone.",
          "The tray: a seller holds a tray of goods against you with one hand and checks your pocket with the other.",
          "The new friend: a friendly stranger invites you to celebrate a \"special holiday\", then you get a huge bill for khat, a leaf people chew. Travellers on Wikivoyage describe this one. Ask the price of everything first.",
          "The hidden passenger: Ireland reports thieves hiding in the back or boot of airport taxis to go through bags on the back seat. Sit in the back with your valuables beside you.",
        ],
      },
      {
        heading: "Are taxis safe?",
        paragraphs: [
          "Choose an app or a yellow taxi. The UK advises those over the blue and white ones, and says to leave the airport only in a car arranged by your hotel or travel company. Keep the doors locked, the windows up and your bag on the floor, because thieves reach into cars at traffic lights.",
          "Traffic is a danger too. Accidents are common in Addis, and people on foot are often the ones hurt, so take your time crossing.",
        ],
        links: [{ label: "Getting around Addis Ababa: ride apps, taxis and light rail", url: "/guides/getting-around-addis-ababa" }],
      },
      {
        heading: "Is Addis Ababa safe for women travelling alone?",
        paragraphs: ["Many women do visit alone, but expect some unwanted attention. Canada says women on their own may face harassment and verbal abuse, and the UK mentions a number of cases of sexual harassment. Dress modestly, above all at churches, stay somewhere with staff at the door all night, and arrange cars for the evening. A guide for your first day makes the rest of the trip easier."],
      },
      {
        heading: "Is it safe for LGBT+ travellers?",
        paragraphs: ["The risk is serious. Same-sex acts are illegal, with prison sentences of up to 15 years according to the UK, which also says that hotels, bars and their guests in Addis have been targeted by the authorities. It calls Ethiopia dangerous for LGBT+ people even when they take precautions. Read the full advice before you decide."],
        links: [{ label: "UK travel advice: laws and cultural differences", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" }],
      },
      {
        heading: "What if the police stop me?",
        paragraphs: [
          "Stay calm, be polite and do what they ask. Checkpoints can appear on main roads in the city, mostly at night. Carry a paper copy of your passport photo page, your visa and your entry stamp. The UK warns that people thought to be Amhara, Tigrayan or Oromo may face closer checks, which matters if you're visiting family from abroad.",
          "Don't photograph soldiers, military sites or the area around the Presidential Palace. Leave your drone at home, since you'd need official permission to fly it.",
        ],
      },
      {
        heading: "Are the Genna and Timket crowds safe?",
        paragraphs: ["Most people's worst problem will be a missing phone, but the UK does name Ethiopian Christmas on January 7 and Timket among the dates when large crowds gather and could be a target. If you go, stand at the edge, know your way out, agree a meeting point, and take almost nothing with you. A local church is calmer than the biggest gatherings."],
        links: [
          { label: "Genna in Addis Ababa, hour by hour", url: "/guides/genna-ethiopian-christmas-addis-ababa" },
          { label: "Timket in Addis Ababa, hour by hour", url: "/guides/timkat-addis-ababa-jan-meda" },
        ],
      },
      {
        heading: "Is it safe to leave the city?",
        paragraphs: [
          "That depends on the road, so check each place by name. The UK advises against all travel to Tigray and Amhara, which includes Lalibela, Gondar and the Simien Mountains. On December 23 it added West Arsi and the A7 road in East Shewa to the places it advises against for all but essential travel.",
          "Closer to Addis, Bishoftu and its crater lakes are outside the UK warning if you stay within 10 km of the expressway. Go by day. Ireland discourages using the old A1 road to Bishoftu at night.",
        ],
        links: [
          { label: "Day trips from Addis Ababa: where you can go right now", url: "/guides/day-trips-from-addis-ababa" },
          { label: "UK travel advice: warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
        ],
      },
      {
        heading: "What about health?",
        paragraphs: ["Drink bottled or boiled water, and skip ice. Addis sits at around 2,400 metres, so take the first day slowly. That's too high for the malaria found lower down, but trips to lower areas are different, so ask a travel clinic before you leave. Private hospitals in Addis can handle minor problems and usually want a deposit first. Buy insurance that covers medical evacuation."],
        links: [{ label: "Ethiopia travel requirements, including yellow fever", url: "/guides/ethiopia-travel-requirements" }],
      },
      {
        heading: "Who do I call in an emergency?",
        paragraphs: ["Save these before you land, along with your hotel's number. The person who answers may only speak Amharic, so ask hotel staff to call for you if you can."],
        bullets: [
          "Police: 911 according to the UK, 991 according to Canada. Save both.",
          "Ambulance in Addis: 907.",
          "Fire: 939.",
          "Your embassy. The British one is +251 11 617 0100, and the American one is +251 11 130 7900.",
        ],
      },
      {
        heading: "What should I do if I'm robbed?",
        paragraphs: ["Hand it over. Every government we checked that covers this says the same: don't fight back. Get to a hotel or a busy shop, then call the police, block your cards and lock your phone from another device. Ask for a written police report, because your insurer will want one. If your passport is gone, call your embassy."],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "UK FCDO: Ethiopia safety and security (checked December 28, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "UK FCDO: Ethiopia warnings and insurance (updated December 23, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      { label: "UK FCDO: Ethiopia health", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/health" },
      { label: "UK FCDO: getting help in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/getting-help" },
      { label: "Government of Canada: Ethiopia (updated October 29, 2026)", url: "https://travel.gc.ca/destinations/ethiopia" },
      { label: "Ireland, Department of Foreign Affairs: Ethiopia (updated October 5, 2026)", url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/ethiopia/" },
      { label: "US State Department: Ethiopia travel advisory", url: "https://travel.state.gov/en/international-travel/travel-advisories/ethiopia.html" },
      { label: "The Rio Times: is Ethiopia safe for expats in 2026 (quotes the US advisory of August 26)", url: "https://www.riotimesonline.com/is-ethiopia-safe-for-expats-2026/" },
      { label: "US embassy security alert, February 6, 2026, via allAfrica", url: "https://allafrica.com/stories/202602090195.html" },
      { label: "Wikivoyage: Addis Ababa, stay safe", url: "https://en.wikivoyage.org/wiki/Addis_Ababa" },
    ],
  },
  {
    slug: "new-years-eve-addis-ababa",
    title: "New Year's Eve in Addis Ababa 2026: Parties and Tickets",
    description: "Where to go in Addis Ababa on December 31, 2026. NE-YO at the Sheraton, Maleek Berry at Addis Water Park, hotel concerts, jazz for 400 birr and free nights, with ticket prices and how to get home.",
    category: "City guides",
    location: "Addis Ababa",
    image: "/images/addis-ababa-skyline-night.jpg",
    imageAlt: "Addis Ababa skyline at night, with one tall lit tower standing above the rest of the city",
    imageCredit: {
      label: "Photo by Abshewaga, Wikimedia Commons, February 26, 2022, cropped",
      url: "https://commons.wikimedia.org/wiki/File:Addis_in_night.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-27",
    updatedAt: "2026-12-27",
    readingMinutes: 5,
    intro: "Ethiopia had its own New Year in September, so December 31 isn't a national holiday. Addis Ababa throws parties anyway. The biggest this year is NE-YO and Dawit Tsige at the Sheraton. Maleek Berry plays the new Addis Water Park in Bole, and there's Ethio-jazz at Fendika for 400 birr. Buy your ticket and book your ride home before Thursday.",
    sections: [
      {
        heading: "Where are the big parties?",
        paragraphs: ["These were listed for Thursday, December 31, 2026 when we checked on December 27. Line-ups and times can still change, so confirm with the venue before you pay."],
        bullets: [
          "Sheraton Addis, Musical Fountain: NE-YO and Dawit Tsige, outdoors. The ticket covers food and an open bar. Set times weren't announced.",
          "Addis Water Park by Kuriftu, Bole: Maleek Berry, with more acts to come. Start time wasn't announced.",
          "Marriott Executive Apartments, Kazanchis: the Evangadi Concert, with Eden Aysheshem, Gossaye Tesfaye and Getachew H/Mariyam. A good pick if you want Ethiopian singers.",
          "Monarch Hotel, near Tewodros Square in Piassa: City Walk, a DJ party with DJ Milion and DJ Kulu Peter from Uganda. Listed from 20:00 in one place and 21:00 in another.",
          "Addis International Convention Center, Gate 8 parking lot: an open-air DJ party from 20:00, with fireworks promised.",
          "Oak Bar, Ramada by Wyndham, Bole: a live band and a welcome cocktail from 20:00.",
          "RoseBar, Kazanchis: a countdown party from 19:00.",
        ],
        links: [
          { label: "Explore Addis: event listings", url: "https://explore-addis.com/events/" },
          { label: "Addis Today: New Year's Eve events", url: "https://addistoday.com/new-years-eve-events-addis/" },
        ],
      },
      {
        heading: "How much are tickets?",
        paragraphs: [
          "Only a few prices were public. For Maleek Berry, regular tickets are listed at 3,000 birr and VIP at 10,000 until December 28. After that they go up to 5,000 and 15,000.",
          "We couldn't find this year's Sheraton price. Last year's party there cost 25,000 birr with food and drinks, and the Marriott's was 4,000, so expect a similar gap.",
          "Before you pay, ask what's included, whether tax and service are extra, and whether you get a seat.",
        ],
      },
      {
        heading: "Where do I buy them?",
        paragraphs: ["Ethiopian apps handle most sales, and you may not be able to pay on them with a foreign card. If the apps don't work for you, go to the hotel in person or ask someone local to buy for you."],
        bullets: [
          "Sheraton: at the hotel lobby, or in the Dashen Bank app",
          "Addis Water Park: in the Dashen Bank app or on telebirr",
          "Monarch: on telebirr",
          "Marriott: by phone, through the listing on Addis Today",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "What if I don't want a big party?",
        paragraphs: ["Good news: December 31 is a Thursday, and Thursday is a regular live music night in Addis. These are weekly events, so ring ahead to make sure they're on as usual for New Year's Eve."],
        bullets: [
          "Fendika at the Hyatt Regency, Meskel Square: pianist Girma Beyene with the Four Stars Band. Doors at 20:00, music at 20:30, 400 birr. This is our pick for a visitor.",
          "African Jazz Village, Ghion Hotel: live Ethio-jazz at the club Mulatu Astatke founded. Doors at 19:00, band at 21:30.",
          "Table 5, Kazanchis: Addis Village Jazz from 19:00, listed as free.",
          "Moseb Music Center: the Bernos Band from 20:00, listed as free.",
          "Eyomer Hotel, Bole: salsa night from 19:00, listed as free.",
        ],
        links: [{ label: "Tankua's guide to Ethio-jazz and live music", url: "/guides/ethio-jazz-live-music-addis-ababa" }],
      },
      {
        heading: "Will there be fireworks?",
        paragraphs: ["At some parties, yes. The Convention Center event promises them, and the Sheraton's party was due to have them last year. We found no public city display announced for December 31, so don't plan your night around seeing one from the street."],
      },
      {
        heading: "Is January 1 a holiday in Ethiopia?",
        paragraphs: [
          "No. It's a normal working Friday for most people, so shops, banks and offices should be open. Some embassies close. The next public holiday is Genna, Ethiopian Christmas, on Thursday, January 7.",
          "Ethiopian New Year, Enkutatash, comes in September. On the Ethiopian calendar, December 31 is Tahsas 22, 2019, so you can fairly say you're celebrating twice.",
        ],
        links: [
          { label: "How the Ethiopian calendar works", url: "/guides/ethiopian-calendar-and-time-guide" },
          { label: "Genna in Addis Ababa, hour by hour", url: "/guides/genna-ethiopian-christmas-addis-ababa" },
        ],
      },
      {
        heading: "What time is midnight in Ethiopia?",
        paragraphs: ["Midnight is \"six o'clock at night\" on the Ethiopian clock, which runs six hours apart from yours. If someone says the doors open at two, they may mean 20:00. Ask which clock they're using. Addis is three hours ahead of London and eight ahead of New York."],
      },
      {
        heading: "Can I eat and drink normally during the fast?",
        paragraphs: ["Yes. Many Orthodox Christians are fasting from meat, eggs and dairy until Genna, but hotels and restaurants serve everyone. If you're going out with Ethiopian friends, check that the menu has fasting dishes."],
        links: [{ label: "Fasting food before Genna", url: "/guides/ethiopian-fasting-food-before-genna" }],
      },
      {
        heading: "What should I wear?",
        paragraphs: ["Dress up for the hotels, and smart casual is fine for jazz. Several of the parties are outdoors, and nights in late December drop to about 9 °C, so bring a proper jacket."],
        links: [{ label: "Addis Ababa weather in December and January", url: "/guides/addis-ababa-weather-december-january" }],
      },
      {
        heading: "How do I get home safely?",
        paragraphs: [
          "Sort this out first, because everyone leaves at the same time and fuel shortages have meant fewer cars this year. Ask your hotel to send a car at a fixed time and price, or pick a party you can reach in a short ride. Staying at the hotel that hosts it is easier still.",
          "The UK warns that attacks could target places visitors go, including hotels, bars and nightclubs, and tells travellers to stay away from large gatherings. It also names Bole Medhanealem, Bole Atlas and Meskel Square among the areas where reported crime has gone up. If you go out:",
        ],
        bullets: [
          "Go with someone, and don't walk between venues after dark.",
          "Wait for your car inside, and check the plate before you get in.",
          "Keep your phone and wallet in a front pocket, and leave your passport in the hotel safe.",
          "Watch your drink, and go easy. At about 2,355 metres, alcohol can hit harder than you expect.",
        ],
        links: [
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
          { label: "UK travel advice: safety and security in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
        ],
      },
      {
        heading: "Should I leave the city for New Year?",
        paragraphs: ["Check the travel advice before you book. A camping festival at Lake Langano and a trip to the Danakil are both on sale for the holiday. The UK advises against all but essential travel to most of East Shewa and to West Arsi, the zones around Langano, and against at least all but essential travel to the whole of Afar, where the Danakil is. Ignoring that can cancel your travel insurance."],
        links: [
          { label: "Day trips from Addis Ababa: where you can go right now", url: "/guides/day-trips-from-addis-ababa" },
          { label: "UK travel advice: warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
        ],
      },
      {
        heading: "What can I do on January 1?",
        paragraphs: ["Sleep in, then get outside. Mornings are cool, afternoons are sunny, and it's a good day for a park or a slow coffee. If you'd rather have a festive meal, the Hilton's poolside brunch at Gazebo is listed for Sunday, January 3 at 12:30, with drinks included."],
        links: [
          { label: "Which Addis Ababa park to visit", url: "/guides/addis-ababa-parks-guide" },
          { label: "How the Ethiopian coffee ceremony works", url: "/guides/ethiopian-coffee-ceremony-guide" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Addis Today: NE-YO and Dawit Tsige at Sheraton Addis", url: "https://addistoday.com/listings/the-new-years-eve-experience-with-dawit-tsige-at-s/" },
      { label: "Addis Today: New Year's Eve at Addis Water Park", url: "https://addistoday.com/listings/2027-nye-at-addis-water-park-by-kuriftu/" },
      { label: "Addis Today: Evangadi Concert at Marriott Executive Apartments", url: "https://addistoday.com/listings/nye-evangadi-concert-at-marriott-executive-apartme/" },
      { label: "Addis Today: festive brunches at the Hilton", url: "https://addistoday.com/listings/festive-brunches-at-gazebo-restaurant-hilton-addis/" },
      { label: "Explore Addis: City Walk at Monarch Hotel", url: "https://explore-addis.com/events/4290/" },
      { label: "Explore Addis: party at the Convention Center", url: "https://explore-addis.com/events/1710/" },
      { label: "Explore Addis: Four Stars Band at Fendika", url: "https://explore-addis.com/events/4476/" },
      { label: "Explore Addis: African Jazz Village on Thursdays", url: "https://explore-addis.com/events/4474/" },
      { label: "Addis Fortune: last year's New Year's Eve ticket prices", url: "https://addisfortune.news/addis-rings-in-the-new-year-at-a-premium" },
      { label: "timeanddate: public holidays in Ethiopia, 2027", url: "https://www.timeanddate.com/holidays/ethiopia/2027" },
      { label: "UK FCDO: Ethiopia safety and security (checked December 27, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
    ],
  },
  {
    slug: "timkat-addis-ababa-jan-meda",
    title: "Timket in Addis Ababa 2027: Jan Meda Hour by Hour",
    description: "How to see Timket, Ethiopian Epiphany, in Addis Ababa on January 18 to 20, 2027. What happens when, whether to go to Jan Meda or a local procession, road closures, what to bring and how to stay safe.",
    category: "Culture",
    location: "Addis Ababa",
    image: "/images/timkat-tabots-jan-meda.jpg",
    imageAlt: "Priests at Jan Meda in Addis Ababa carrying tabots on their heads, wrapped in dark red and gold cloth, under white and gold umbrellas during Timket",
    imageCredit: {
      label: "Photo by Jean Rebiffé, Wikimedia Commons, January 19, 2015, cropped",
      url: "https://commons.wikimedia.org/wiki/File:Priests_carring_Tabots_for_Timkat_(25549852544).jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    readingMinutes: 6,
    intro: "Timket, Ethiopian Epiphany, is on Tuesday, January 19, 2027. The processions start the afternoon before, on Monday, January 18, and the biggest gathering in Addis Ababa is at Jan Meda, a large field in the north of the city. It's free and visitors are welcome. If you only have time for one part, watch a procession on Monday afternoon. You'll see the colour and the singing without the dawn crowds.",
    sections: [
      {
        heading: "What happens hour by hour?",
        paragraphs: ["No official programme for 2027 had been published when we checked. This is the usual order, and times differ from church to church."],
        bullets: [
          "Monday, January 18, early to mid afternoon: Ketera, the eve. Priests carry each church's tabot through the streets, with drums, singing and crowds in white.",
          "Monday evening and overnight: the tabots rest in tents near the water. Prayers and hymns go on all night.",
          "Tuesday, January 19, before sunrise: the main prayers, then the blessing of the water.",
          "Tuesday, after the blessing: the water is sprinkled over the crowd.",
          "Tuesday, from about 10:00: the tabots go home, with more singing and dancing on the way.",
          "Wednesday, January 20: churches of Saint Michael bring their tabots home a day later than the rest.",
        ],
      },
      {
        heading: "What is Timket about?",
        paragraphs: [
          "It marks the baptism of Jesus in the River Jordan. Ketera means blocking the flow of water, because people used to dam a stream to make a pool for the blessing.",
          "The tabot is a replica of the Ark of the Covenant, and every Orthodox church keeps one in its inner sanctuary. You won't see the tabot itself, only the rich cloth around it as a priest carries it on his head. UNESCO added Timket to its list of living heritage in 2019. You'll also see it spelled Timkat or Temket.",
        ],
        links: [{ label: "UNESCO: Ethiopian Epiphany", url: "https://ich.unesco.org/en/RL/ethiopian-epiphany-01491" }],
      },
      {
        heading: "Which part should I go to?",
        paragraphs: ["It depends on how you feel about crowds and early mornings."],
        bullets: [
          "Monday afternoon procession: our pick for most visitors. It's daylight, it's warm, and you can walk away whenever you like.",
          "Tuesday before dawn at Jan Meda: the most moving part, and the hardest. It's cold, dark and packed. One local guide suggests arriving by 5:00.",
          "Tuesday from 10:00: a good second choice. You get the singing and dancing after a proper night's sleep.",
          "Wednesday: the quiet option, if there's a Saint Michael church near you.",
        ],
      },
      {
        heading: "Do I have to go to Jan Meda?",
        paragraphs: [
          "No. Churches far from Jan Meda hold their own ceremonies, and a neighbourhood procession is calmer and easier to follow. Ask your hotel which church is nearest, where its tabot goes and what time it leaves.",
          "Jan Meda is where you'll find the scale. Tabots from many churches meet there, and in 2026 the Patriarch was there to receive them. Reports of the crowd run from thousands to millions, so just expect it to be enormous.",
        ],
      },
      {
        heading: "How do I get to Jan Meda?",
        paragraphs: [
          "Take a ride app to somewhere near Sidist Kilo (6 Kilo), then walk the last stretch with the crowd. Don't try to drive in or park.",
          "Closures for 2027 hadn't been announced when we checked. In January 2026 the closed junctions included Kebena roundabout and Sidist Kilo, according to Addis Today. In 2025 police also banned parking within 500 metres of ceremony sites and procession routes. Expect something similar, and look for the police notice in the days before.",
          "Leaving is the slow part. Walk well clear of the closed roads before you book your ride back, and allow plenty of time if you have a flight on either day.",
        ],
        links: [{ label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" }],
      },
      {
        heading: "Will I get wet?",
        paragraphs: ["If you're near the front, yes. In 2026 the blessed water was sprayed over the crowd with a hose. It's a blessing, so take it with a smile. Stand further back if you'd rather stay dry, and keep your phone in a waterproof pouch."],
      },
      {
        heading: "What should I wear and bring?",
        paragraphs: ["White or light clothes fit in best, but you don't need the full outfit. Cover your shoulders and knees. A netela, the thin white cotton shawl, is enough to look the part."],
        bullets: [
          "A warm layer. January nights in Addis drop to about 9 °C, and colder is possible.",
          "Closed, comfortable shoes for uneven ground and hours of standing",
          "Water, sunscreen and a hat for the late morning",
          "A little cash and a copy of your passport",
          "A small bag at most. Police searched people at checkpoints before they went into Jan Meda in 2026.",
          "Nothing in camouflage. It's illegal for civilians to wear in Ethiopia.",
        ],
        links: [
          { label: "What to wear for Genna and Timket, and where to buy it", url: "/guides/what-to-wear-genna-timkat-shiro-meda" },
          { label: "Addis Ababa weather in January", url: "/guides/addis-ababa-weather-december-january" },
        ],
      },
      {
        heading: "How should I behave around the procession?",
        paragraphs: ["Remember that you're at a church service that happens to be outdoors."],
        bullets: [
          "Step back when a tabot comes through. Never walk in front of it, touch it or try to look under the cloth.",
          "Don't walk on the carpets laid out for the priests.",
          "Ask before you take a close-up of anyone, and turn off your flash at night.",
          "Leave the drone at home. You need permits to fly one.",
          "Don't photograph police, soldiers or checkpoints.",
        ],
        links: [{ label: "Tankua's guide to Ethiopian etiquette", url: "/guides/ethiopia-cultural-etiquette" }],
      },
      {
        heading: "Is it safe to go?",
        paragraphs: [
          "Know the official advice before you decide. The UK names Timket as a day of large crowds, tells travellers to stay away from large gatherings, and says attacks could happen at religious events and public holidays. Jan Meda is exactly that kind of crowd. A small local procession is the lower-risk choice.",
          "Pickpockets work the crowds too. If you go:",
        ],
        bullets: [
          "Stay near the edge and know your way out.",
          "Agree on a meeting point outside the field, in case your phone has no signal.",
          "Keep your phone and money in a front or inside pocket.",
          "Move away before the water blessing if you feel boxed in, because people press forward.",
        ],
        links: [{ label: "UK travel advice: safety and security in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" }],
      },
      {
        heading: "What's closed for Timket?",
        paragraphs: [
          "Tuesday, January 19 is a public holiday. Banks, offices, schools and many shops close, and the National Museum, where Lucy is, shuts for big Orthodox holidays. See the museums on Sunday, or later in the week.",
          "Monday isn't a public holiday, but traffic slows from the afternoon as the processions set out. Get cash and run your errands in the morning.",
        ],
        links: [{ label: "How to see Lucy at the National Museum", url: "/guides/lucy-fossil-national-museum-ethiopia" }],
      },
      {
        heading: "Where should I stay?",
        paragraphs: ["Piassa and Arat Kilo put you closest to Jan Meda, so you can do more of it on foot. Bole has more hotels and is nearer the airport, but you'll cross the city in holiday traffic. Wherever you stay, book now, and ask if breakfast can be early or packed on Tuesday."],
        links: [{ label: "Where to stay in Addis Ababa", url: "/guides/where-to-stay-addis-ababa" }],
      },
      {
        heading: "Should I go to Gondar instead?",
        paragraphs: ["Not this year. Gondar's old royal pool is the most famous place for Timket, but it's in Amhara region, where the UK advises against all travel. Lalibela is in Amhara too. Addis is the one to plan around for 2027."],
        links: [{ label: "Genna and Timket 2027: planning holiday travel", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "How do I ask about times?",
        paragraphs: ["Carefully, because the Ethiopian clock runs six hours apart from yours. \"Four o'clock\" in the morning means 10:00, and \"eleven o'clock\" at night can mean 5:00, before sunrise. Always ask whether it's Ethiopian or international time. In the Ethiopian calendar, Timket is Tir 11."],
        links: [{ label: "Tankua's guide to the Ethiopian calendar and time", url: "/guides/ethiopian-calendar-and-time-guide" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "UNESCO: Ethiopian Epiphany (order of the festival)", url: "https://ich.unesco.org/en/RL/ethiopian-epiphany-01491" },
      { label: "Addis Today: Timket 2027 guide, updated December 22, 2026", url: "https://addistoday.com/pages/blog/your-complete-guide-to-timket-in-addis-2026/" },
      { label: "Borkena: Timket at Jan Meda, January 2026", url: "https://borkena.com/2026/01/19/ethiopia-epiphany-timket-celebrated-across-ethiopia/" },
      { label: "ENA: Ketera at Jan Meda, January 2026", url: "https://www.ena.et/web/eng/w/eng_8142622" },
      { label: "The Rio Times: Timket 2027 guide", url: "https://www.riotimesonline.com/timkat-2027-addis-ababa-guide-2026/" },
      { label: "Explore Addis: festivals in Addis Ababa", url: "https://explore-addis.com/festivals/" },
      { label: "Vatican News: Timket and the tabot, January 2026", url: "https://www.vaticannews.va/en/church/news/2026-01/news-from-the-orient-ethiopia-eritrea-timkat.html" },
      { label: "UK FCDO: Ethiopia safety and security (checked December 25, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
    ],
  },
  {
    slug: "genna-ethiopian-christmas-addis-ababa",
    title: "Genna in Addis Ababa: Ethiopian Christmas Hour by Hour, 2027",
    description: "How to spend Ethiopian Christmas in Addis Ababa on January 6 and 7, 2027. When the night service starts, which churches to choose, what to wear, how to behave, what closes and where to eat.",
    category: "Culture",
    location: "Addis Ababa",
    image: "/images/genna-eve-bole-medhane-alem.jpg",
    imageAlt: "Bole Medhane Alem Cathedral in Addis Ababa seen from above on Christmas Eve, surrounded by thousands of people holding candles",
    imageCredit: {
      label: "Photo by Henok Gizachew, Wikimedia Commons, January 6, 2025",
      url: "https://commons.wikimedia.org/wiki/File:%E1%8B%A8%E1%8A%A0%E1%8A%A5%E1%88%8B%E1%8D%8B%E1%89%B5_%E1%8B%9D%E1%88%9B%E1%88%AC_Melody_of_myriad.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-24",
    updatedAt: "2026-12-24",
    readingMinutes: 6,
    intro: "Genna, Ethiopian Christmas, is on Thursday, January 7, 2027. The part to see is the night before. Church services on Wednesday, January 6 usually start around 18:00 and finish around 3:00, with people in white holding candles. Visitors are welcome. Go to a church near your hotel, dress warmly and arrange your ride home first.",
    sections: [
      {
        heading: "What happens hour by hour?",
        paragraphs: ["Times vary from church to church, and no citywide programme for 2027 had been published when we checked. Use this as a plan, then ask your hotel or a local friend to confirm the times at your church."],
        bullets: [
          "January 6, morning: markets are packed with people buying chickens, eggs, butter and spices. Get cash and finish your own shopping.",
          "January 6, 16:00 to 18:00: people in white start walking to church. The biggest churches fill from late afternoon.",
          "January 6, 18:00 to midnight: prayers, hymns, drums and candles. This is the easiest part for a visitor to join.",
          "January 7, midnight to about 3:00: the Christmas mass. When it ends, people go home to break the fast.",
          "January 7, morning: the streets are quiet. Families eat, rest and visit each other.",
          "January 7, afternoon: a good time for a slow lunch or a coffee ceremony.",
        ],
      },
      {
        heading: "Which church should I go to?",
        paragraphs: [
          "Start with the one nearest your hotel. Every Orthodox parish in the city holds the night service, and a small one is easier to follow, easier to leave and much less crowded. If someone at your hotel is going to church, ask if you can go along.",
          "For the big scene, Bole Medhane Alem Cathedral draws thousands of people from late afternoon. That's the church in the photo above. Holy Trinity Cathedral, near Arat Kilo, is the other well-known choice.",
        ],
      },
      {
        heading: "Is there a candlelight event at Meskel Square?",
        paragraphs: [
          "There was at the last Genna. Thousands of people filled Meskel Square on January 6, 2026 for a candlelit evening of hymns called Ye'Aelafat Zemare, roughly \"the hymn of the multitudes\". The all-night church service followed. The photo above shows the 2025 gathering, at Bole Medhane Alem.",
          "We couldn't find a confirmed place or time for January 2027. The Genna Expo is also listed at Meskel Square until January 6, so don't assume the hymns will be there again. Ask your hotel that week.",
        ],
      },
      {
        heading: "Can visitors go inside the church?",
        paragraphs: ["Yes, if you're respectful, but you don't have to go in. On Genna eve most of the crowd stands in the churchyard, and that's a good place for a visitor too."],
        bullets: [
          "Take your shoes off before you step inside. Socks are fine.",
          "Use the right door. Many churches have separate entrances for men and women.",
          "Stay out of the inner sanctuary, which is only for clergy.",
          "Don't go up for communion. It's for Orthodox Christians who have prepared for it.",
          "Ask before you photograph anyone, and never use flash. Put the phone away during prayers.",
          "Keep to the back or the side, and leave quietly when you've had enough. Nobody expects you to stay until 3:00.",
        ],
        links: [{ label: "Tankua's guide to Ethiopian etiquette", url: "/guides/ethiopia-cultural-etiquette" }],
      },
      {
        heading: "What should I wear?",
        paragraphs: [
          "White is lovely but not required. Cover your shoulders and knees, and women should bring a scarf for their hair. A netela, the thin white cotton shawl, does the job for everyone.",
          "You'll be standing outside on a cold highland night, so put a proper warm layer underneath. Wear thick socks and shoes that slip off easily.",
        ],
        links: [
          { label: "What to wear for Genna and Timket, and where to buy it", url: "/guides/what-to-wear-genna-timkat-shiro-meda" },
          { label: "Addis Ababa weather in January", url: "/guides/addis-ababa-weather-december-january" },
        ],
      },
      {
        heading: "What do people eat at Genna?",
        paragraphs: [
          "Doro wot, a slow-cooked spicy chicken stew with boiled eggs, served on injera. For many families it's the first meat in 43 days, because Orthodox Christians fast from animal products until Genna. Lamb and beef dishes often follow, then coffee.",
          "The best place to eat it is somebody's home. If you're invited, say yes, and take fruit, cake or good coffee. Don't expect a big exchange of presents, since the day is mostly about church, food and family.",
          "No invitation? Book lunch at your hotel or an Ethiopian restaurant a few days ahead, and ask if they'll have doro wot on the 7th.",
        ],
        links: [
          { label: "Fasting food before Genna", url: "/guides/ethiopian-fasting-food-before-genna" },
          { label: "Tankua's Ethiopian food guide", url: "/guides/ethiopian-food-guide" },
        ],
      },
      {
        heading: "What's closed on January 7?",
        paragraphs: [
          "It's a public holiday, so expect banks, government offices and many shops and smaller restaurants to close. Big hotels keep running. We couldn't confirm holiday hours for the museums and parks, so plan those for January 5 or 8, or call first.",
          "Take out cash by January 5, before the last-minute rush. Fuel has been short across the country, so book any car or driver early too.",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "Is there a Christmas market?",
        paragraphs: ["Yes, two big holiday fairs are listed this year. Both end on January 6."],
        bullets: [
          "Genna Expo 2027: Addis Ababa Exhibition Center and Meskel Square, December 18 to January 6, according to the organiser.",
          "Millennium Hall bazaar: December 18 to January 6, listed as 9:00 to 22:00 with entry at 150 birr. We only found this on one events site, so check before you go.",
          "Shola market: an ordinary city market that gets very busy before the holiday. Go for the atmosphere, and leave your valuables behind.",
        ],
      },
      {
        heading: "Will I see the Genna hockey game?",
        paragraphs: [
          "Probably not in the city. Yegenna chewata is played with curved sticks and a wooden ball, and tradition links it to the shepherds on the night Jesus was born. These days it's mostly a village game, so treat it as a lucky find.",
        ],
      },
      {
        heading: "How do I say Merry Christmas in Amharic?",
        paragraphs: [
          "Say \"Melkam Genna\", which means Happy Genna. You may also hear \"Melkam Yelidet Beal\", a happy feast of the birth.",
          "Watch the clock when you ask about times. The Ethiopian day starts at 6:00, so \"two o'clock at night\" means 20:00, and midnight is \"six o'clock\". Ask if they mean Ethiopian or international time.",
        ],
        links: [{ label: "Tankua's guide to the Ethiopian calendar and time", url: "/guides/ethiopian-calendar-and-time-guide" }],
      },
      {
        heading: "Is it safe to go out on Genna eve?",
        paragraphs: [
          "Most people have a peaceful night, but take the advice seriously. The UK says attacks could happen at religious events and public holidays, and tells travellers to stay away from large gatherings. It also names Bole Medhanealem and Meskel Square among the areas of Addis where reported crime has gone up.",
          "A small local church is the lower-risk choice. Wherever you go:",
        ],
        bullets: [
          "Book your ride home before you leave, and agree exactly where you'll meet the car.",
          "Take a phone, some cash, a copy of your passport and your hotel's address. Leave the rest.",
          "Stay near the edge, know the way out and pick a meeting point.",
          "Keep clear of candles if you're wearing loose cotton.",
          "Leave if people start to push.",
        ],
        links: [
          { label: "UK travel advice: safety and security in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
        ],
      },
      {
        heading: "Should I go to Lalibela for Genna instead?",
        paragraphs: [
          "Not this year. Lalibela has the most famous Genna in the country, but it's in Amhara region, where the UK advises against all travel. Addis gives you the same night service without that risk, and Timket follows on January 19.",
        ],
        links: [{ label: "Timket in Addis Ababa, hour by hour", url: "/guides/timkat-addis-ababa-jan-meda" }, { label: "Genna and Timket 2027: planning holiday travel", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Africanews: Christmas Eve in Addis Ababa, January 2026", url: "https://www.africanews.com/2026/01/07/ethiopias-orthodox-christians-celebrate-christmas-eve-in-addis-ababa/" },
      { label: "Africanews: markets and Bole Medhane Alem, January 2024", url: "https://www.africanews.com/2024/01/08/ethiopia-orthodox-christians-shop-at-markets-and-celebrate-christmas/" },
      { label: "Drive Ethiopia: Ethiopian Christmas guide, 2027", url: "https://driveethiopia.com/blog/ethiopian-christmas-genna/" },
      { label: "The Rio Times: Ethiopian Christmas 2027 guide, December 2026", url: "https://www.riotimesonline.com/ethiopian-christmas-2027-genna-guide-2026/" },
      { label: "ENA: how Ethiopia celebrates Genna, January 2026", url: "https://www.ena.et/web/eng/w/eng_8073270" },
      { label: "The Reporter: the story of Genna and holiday markets", url: "https://www.thereporterethiopia.com/43196/" },
      { label: "Century Promotion: Genna Expo 2027", url: "https://centurypromotion.com/" },
      { label: "Eventful: Millennium Hall bazaar listing", url: "https://eventful.et/" },
      { label: "Rough Guides: church etiquette in Ethiopia", url: "https://www.roughguides.com/ethiopia/culture-etiquette/" },
      { label: "UK FCDO: Ethiopia safety and security (checked December 24, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
    ],
  },
  {
    slug: "where-to-stay-addis-ababa",
    title: "Where to Stay in Addis Ababa: Bole, Kazanchis, Piassa and Beyond",
    description: "How to choose an area to stay in Addis Ababa. Bole, Kazanchis, Meskel Square, Piassa and Old Airport compared by sights, airport access and price, plus the new 5% hotel tax and what to ask before you book.",
    category: "City guides",
    location: "Addis Ababa",
    image: "/images/bole-road-hotels-addis-ababa.jpg",
    imageAlt: "High-rise buildings along Bole Road in Addis Ababa, with cars passing and people walking on a tree-lined pavement",
    imageCredit: {
      label: "Photo by Radosław Botev, Wikimedia Commons, cropped and resized",
      url: "https://commons.wikimedia.org/wiki/File:Bole_Road,_Addis_Ababa_(2).jpg",
      license: { label: "CC BY 3.0 PL", url: "https://creativecommons.org/licenses/by/3.0/pl/deed.en" },
    },
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-23",
    readingMinutes: 6,
    intro: "Stay in Bole if it's your first visit or you have an early flight. It has the most hotels and restaurants, and the airport is close. Choose Kazanchis or Meskel Square to be more central, and Piassa for old streets, museums and cheaper rooms. Wherever you stay, plan to take a car after dark.",
    sections: [
      {
        heading: "Which area of Addis Ababa should I choose?",
        paragraphs: ["Pick the area by what you'll do most. Crossing the city in traffic takes time, so a hotel near your plans is worth more than a slightly nicer room far away."],
        bullets: [
          "First visit, short stay or early flight: Bole.",
          "Meetings at the UN, or a central base: Kazanchis.",
          "A big hotel between Bole and the old city: Meskel Square.",
          "Museums, churches and a small budget: Piassa.",
          "African Union meetings, or a long and quiet stay: Old Airport and Sarbet.",
          "Hostels: Haya Hulet, on the edge of Bole, where you'll find Mad Vervet.",
        ],
      },
      {
        heading: "Is Bole a good place to stay?",
        paragraphs: [
          "Yes, and it's where most first-time visitors should start. You'll find every kind of room here, from simple pensions to international hotels, with cafes, restaurants, malls and nightlife around them. The main museums are across town, so allow time to reach them.",
          "Bole is a big district, and a Bole address doesn't always mean the airport is close. Check the hotel on a map. The Ethiopian Skylight Hotel is the easy one for flights: it says it's five minutes' walk from the airport.",
          "Being popular doesn't make it free of crime. UK travel advice names two parts of the district, Bole Medhanealem and Bole Atlas, among the places in Addis where reported crime has gone up.",
        ],
        links: [{ label: "Tankua's guide to Bole airport layovers", url: "/guides/addis-ababa-airport-layover" }],
      },
      {
        heading: "What are Kazanchis and Meskel Square like?",
        paragraphs: [
          "Kazanchis is the business district, near the UN's Economic Commission for Africa. Radisson Blu and Jupiter International are both here. It's a practical base, roughly halfway between Bole and the old city.",
          "Don't expect the Kazanchis of older guidebooks. Large parts were cleared for redevelopment from 2024, and many of the small bars and music houses went with them. Ask your hotel if there's building work next door.",
          "The Hyatt Regency is on Meskel Square, and Hyatt puts it about 15 minutes from the airport. You're close to the Red Terror Martyrs' Memorial Museum. The square fills up for festivals and big events, and roads around it can close. It's also on the UK's list of places to be careful.",
        ],
      },
      {
        heading: "Should I stay in Piassa?",
        paragraphs: [
          "Stay here if history matters more to you than a new bathroom. You're near St George's Cathedral, the Adwa Victory Memorial and Tomoca coffee, with the National Museum a short ride away. Rooms are usually cheaper than in Bole.",
          "The famous address is the Itegue Taitu Hotel, the city's first hotel, named after Empress Taytu. Guests like the building and the vegan buffet. They also call the rooms dated, and one says the cheapest aren't worth it. Look at the room before you pay, or just come for lunch.",
          "It's lively by day, but be careful after dark and take a car back to the door.",
        ],
        links: [
          { label: "Tankua outing: Adwa history and old Piassa", url: "/weekend/outings/adwa-and-old-piassa" },
          { label: "Lucy and the National Museum", url: "/guides/lucy-fossil-national-museum-ethiopia" },
        ],
      },
      {
        heading: "Where can I stay that's quieter?",
        paragraphs: [
          "Look around Old Airport, in the south-west. It's a wealthy residential area with many embassies and foreign families, and the African Union is just to the north. Nearby Sarbet is busier, with more shops and restaurants. Both suit a longer stay in an apartment better than two days of sightseeing.",
          "We wouldn't stay in Merkato. Visit the market in the morning and sleep somewhere else.",
        ],
        links: [{ label: "Tankua's guide to Merkato market", url: "/guides/merkato-addis-ababa-market-guide" }],
      },
      {
        heading: "How much does a hotel in Addis Ababa cost?",
        paragraphs: [
          "Prices vary a lot from site to site, so treat these as a rough guide. They're one travel site's 2026 averages per night for a mid-range room.",
        ],
        bullets: [
          "Bole: about US$96, with budget rooms around US$43.",
          "Kazanchis: about US$75, with budget rooms around US$32.",
          "Piassa: about US$43, with budget rooms around US$16.",
        ],
        links: [{ label: "How much a trip to Ethiopia costs in 2027", url: "/guides/ethiopia-trip-cost" }],
      },
      {
        heading: "Is there a hotel tax in Addis Ababa?",
        paragraphs: [
          "Yes. Since June 19, 2026, the city has charged a 5% municipal tax on every kind of accommodation, from five-star hotels to guesthouses and pensions. It's worked out on the room rate before VAT, so a US$100 room adds US$5. Food and spa treatments aren't included.",
          "VAT comes on top, and many hotels add a service charge too. Booking sites don't always show these in the first price, so ask for the full total in writing.",
          "Ask which currency you'll be charged in as well. In 2024, the hotel owners' association said foreign passport holders were again expected to pay hotel bills in US dollars. We haven't found a newer rule, and hotels may handle it differently.",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "When do hotels fill up?",
        paragraphs: ["Book early if your dates touch any of these."],
        bullets: [
          "Genna on January 7 and Timket on January 19, when families come home from abroad.",
          "The African Union summit, usually in February. In 2026 it was on February 14 and 15. We couldn't find confirmed dates for 2027.",
          "Meskel, in late September.",
          "COP32, the UN climate conference, from November 8 to 19, 2027. The city expects more than 80,000 visitors and has about 25,000 beds today.",
        ],
        links: [{ label: "Genna and Timket 2027: planning holiday travel", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "Are any well-known hotels closing or being renovated?",
        paragraphs: [
          "Yes, so check that a hotel is still running before you trust an old recommendation. The Ethiopia Hotel on Yohannes Street, which opened in 1963, was reported this autumn as being demolished to make way for a new complex. A second Ethiopia Hotel, on Debre Zeit Road, is a different building. The old Harambe Hotel is becoming a clinic.",
          "The Sheraton Addis has funding for a full refurbishment. We didn't find dates for the work, so ask about noise and closed facilities if you're booking there.",
        ],
      },
      {
        heading: "What should I ask before I book?",
        paragraphs: ["Send the hotel one message with these questions, and keep the reply."],
        bullets: [
          "What's the total price with VAT, service charge and the 5% city tax?",
          "Do I pay in dollars or birr, and do you take my card?",
          "Do you pick up from the airport, at what times, and is it free?",
          "Do you have a generator, and does it run the hot water and the lift?",
          "Is there construction, a nightclub or a bar next door?",
          "Can you send a map pin? Street addresses are hard to use here.",
        ],
      },
      {
        heading: "How do I stay safe around my hotel?",
        paragraphs: [
          "The UK describes muggings as rising in Addis, including robberies at knifepoint. It advises against going alone in Bole Medhanealem, Bole Atlas, Meskel Square, the Yeka hills and Entoto if you can avoid it, and suggests using a car, especially after dark.",
          "In practice, walk in daylight on busy streets, keep your phone out of sight near the road, and ask reception to call a car or book one on an app at night, even for a short trip. Leave your passport in the safe and carry a copy.",
        ],
        links: [
          { label: "Is Addis Ababa safe? What visitors need to know", url: "/guides/is-addis-ababa-safe" },
          { label: "UK travel advice: safety and security in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
          { label: "Tankua's best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "UK FCDO: Ethiopia safety and security (checked December 23, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "Addis Fortune: city levy lands on hotels, 2026", url: "https://addisfortune.news/city-levy-lands-on-hotels-before-the-registers-get-ready" },
      { label: "Capital: Addis Ababa enacts 5% tax on accommodation, July 2026", url: "https://capitalethiopia.com/2026/07/10/addis-ababa-enacts-5-tax-on-hotel-and-lodging-accommodations/" },
      { label: "Capital: hotels and US dollar payments, July 2024", url: "https://www.capitalethiopia.com/2024/07/22/hotels-reinstate-full-us-dollar-payments-for-foreign-nationals" },
      { label: "Addis Fortune: the Ethiopia Hotel demolition, 2026", url: "https://addisfortune.news/the-hotel-that-housed-the-oau-meets-the-wrecking-ball" },
      { label: "Addis Fortune: the Harambe Hotel becomes a clinic", url: "https://addisfortune.news/a-landmark-hotel-loses-its-past-as-a-clinic-claims-its-future" },
      { label: "Addis Insight: Sheraton Addis refurbishment loan, June 2026", url: "https://addisinsight.net/2026/06/10/ifc-approves-80m-loan-to-upgrade-sheraton-addis-and-build-new-luxury-hotel/" },
      { label: "ATTA: COP32 and the city's hotel beds, December 2026", url: "https://atta.travel/resource/addis-ababa-turns-to-private-investment-to-close-cop32-bed-gap.html" },
      { label: "GoTripzi: where to stay in Addis Ababa, 2026 prices", url: "https://www.gotripzi.com/destinations/addis-ababa-et/where-to-stay" },
      { label: "Ethiopian Skylight Hotel", url: "https://www.ethiopianskylighthotel.com/" },
      { label: "Hyatt Regency Addis Ababa", url: "https://www.hyatt.com/hyatt-regency/en-US/addra-hyatt-regency-addis-ababa" },
      { label: "Addis Insight: Kazanchis redevelopment, September 2024", url: "https://addisinsight.net/2024/09/05/kasanchis-area-set-for-demolition-as-pm-abiy-expands-corridor-projects/" },
      { label: "Wanderlog: Taitu Hotel reviews", url: "https://wanderlog.com/place/details/1174078/taitu-hotel--piazza" },
      { label: "Wanted in Africa: Old Airport", url: "https://www.wantedinafrica.com/area/mekanisa-old-airport" },
      { label: "Hostelworld: Mad Vervet hostel, Haya Hulet", url: "https://www.hostelworld.com/hostels/p/307690/mad-vervet-hostel/" },
    ],
  },
  {
    slug: "addis-ababa-parks-guide",
    title: "Addis Ababa Parks: What's New in 2026 and Which One to Visit",
    description: "A guide to Addis Ababa's parks, including the ones that opened in 2026: Selam Park on the old Peacock Park site, Arada Park in Piassa, Addis Sport Park and the Entoto to Kechene riverside. Hours, tickets, ID rules and which park suits your day.",
    category: "City guides",
    location: "Addis Ababa",
    image: "/images/weekend/friendship-park-addis-ababa.jpg",
    imageAlt: "Friendship Park at dusk, with people on the lakeside promenade, a tall fountain and the Addis skyline behind",
    imageCredit: {
      label: "Photo by DaneyWiki, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:AddisView.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-28",
    readingMinutes: 6,
    intro: "For a first visit, go to Unity Park for history, Friendship Park for an evening by the lake, or Entoto Park for forest and views. Four big spaces also opened in 2026: Addis Sport Park, Arada Park, the Entoto to Kechene riverside and, on December 20, the 50-hectare Selam Park. Carry your ID to all of them.",
    sections: [
      {
        heading: "Which park should I choose?",
        paragraphs: ["Start with what you feel like doing."],
        bullets: [
          "History: Unity Park, in the grounds of Menelik II's palace.",
          "An evening out: Friendship Park for the lake, or Ghion Riverside Park for a free fountain show.",
          "Cool air and a walk: Entoto Park, or Gullele Botanic Garden if you want it quieter.",
          "Sport: Addis Sport Park in Kazanchis.",
          "Small children: the zoo at Unity Park, or the rides at Bora in Bole.",
          "Something brand new: Arada Park in Piassa or Selam Park near Bole.",
        ],
      },
      {
        heading: "What opened in 2026?",
        paragraphs: [
          "A lot, and quickly. These are the main openings, with the dates they were inaugurated.",
        ],
        bullets: [
          "April: Addis Sport Park, Kazanchis. 5.7 hectares with an 800-metre running track, a swimming pool, courts for football, basketball and tennis, and statues of Ethiopia's Olympic champions.",
          "April 30: Arada Park, Piassa. Fountains, plazas, amphitheatres, four playgrounds, running and cycling tracks, cafes and 131 shops.",
          "June 2: Entoto to Kechene Medhanealem riverside. Walking and cycling routes along a restored river, coming down from the Entoto hills.",
          "November: the Bole corridor by Adey Abeba Stadium, with a statue of the football pioneer Yidnekatchew Tessema. The stadium itself isn't finished yet.",
          "December 20: Selam Park, between Selam Road and Karamara Bridge.",
        ],
      },
      {
        heading: "What is Selam Park, and is it the same as Peacock Park?",
        paragraphs: [
          "It takes in the old Peacock Park and much more. The official name is the Selam Road-Bole Karamara Bridge Riverside Project, and it covers 50 hectares. It has boating lakes, walking and cycling paths, sports areas, horse riding, a wildlife area, restaurants and a water park that the government calls the largest in Ethiopia.",
          "It was inaugurated two days before we wrote this. The announcements don't give opening hours, ticket prices or which gates visitors should use, and they don't say whether every attraction is running. Ask someone local before you cross the city for the water park.",
          "Maps haven't caught up. You may see Selam Park, Peacock Park or Central Park for the same area, and some listings still say Peacock Park is permanently closed. Agree the gate with your driver before you set off.",
        ],
      },
      {
        heading: "Are Friendship Park and Sheger Park the same place?",
        paragraphs: [
          "Usually, yes. Friendship Park opened in September 2020 and is also called Sheger Park. The confusion comes from Beautifying Sheger, the wider riverside project it belongs to. If a driver asks which one you want, say Friendship Park, next to Unity Park.",
          "Go in the late afternoon and stay for the lights and fountains on the lake. Listings agree on a 6:00 opening, but give closing times from 19:00 to 21:00, so ask at the gate. Reported entry is about 120 to 140 birr.",
          "Friendship Park 2 is somewhere else. That's the Ethio-Korea Friendship Park, a family park with playgrounds and bikes. One guide lists it as closed on Tuesdays.",
        ],
        links: [{ label: "Tankua outing: Science Museum and Friendship Park", url: "/weekend/outings/science-museum-and-friendship-park" }],
      },
      {
        heading: "What do I need to know about Unity Park?",
        paragraphs: [
          "It's open Tuesday to Sunday, 9:00 to 16:00, and closed on Mondays. You'll see palace buildings from Menelik II's time, gardens, pavilions for Ethiopia's regions, and a zoo with black-maned lions. Allow three hours.",
          "A standard ticket is about US$20 for foreign visitors. For Ethiopians, listings range from 300 to 600 birr, so check the ticketing page. Bring your passport or ID. One hotel's guide says food, laptops, power banks and personal cameras aren't allowed in, so leave them behind.",
        ],
        links: [
          { label: "Unity Park tickets", url: "https://ticket.ethiotelecom.et/unitypark/ticket/" },
          { label: "Tankua outing: Unity Park with the family", url: "/weekend/outings/unity-park-with-family" },
        ],
      },
      {
        heading: "Where can I walk in the forest?",
        paragraphs: [
          "Entoto Park is the easy choice. It climbs the ridge north of the city to about 3,100 metres, with eucalyptus forest, marked paths, viewpoints and cafes. Go in the morning for the clearest view, and bring a warm layer. Sources disagree on whether foreign visitors pay to enter, with figures from nothing to 1,000 birr. Ziplines, go-karts and parking cost extra.",
          "Gullele Botanic Garden, in the north-west, is quieter and planted with native trees and shrubs. Ring first, because listings disagree about Sundays.",
          "In February 2026 the US embassy warned of groups robbing walkers in Entoto Park with knives and rocks, so stay on the busy paths and don't walk alone here or at Gullele. UK travel advice names Entoto and the Yeka hills among the places in Addis where visitors should take care because of crime.",
        ],
        links: [
          { label: "Is Addis Ababa safe? What visitors need to know", url: "/guides/is-addis-ababa-safe" },
          { label: "Tankua outing: Entoto and Shiro Meda", url: "/weekend/outings/entoto-and-shiro-meda" },
          { label: "Tankua outing: Gullele Botanic Garden", url: "/weekend/outings/gullele-botanic-garden" },
          { label: "UK travel advice: safety and security in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
        ],
      },
      {
        heading: "Which parks are good in the evening?",
        paragraphs: [
          "Ghion Riverside Park, by the Ghion Hotel, is free. Visit Addis Ababa lists a fountain show there from 19:00 to 19:30. Friendship Park is the other good choice, and Arada Park has a dancing fountain close to the Adwa Victory Memorial.",
          "Take a car home, even if your hotel looks close on the map.",
        ],
        links: [{ label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" }],
      },
      {
        heading: "Where should I take children?",
        paragraphs: [
          "Unity Park is best for animals, and Arada Park and Friendship Park both have playgrounds. For rides, Bora Amusement Park in Bole is listed as open from 9:00 to 19:30 every day. You pay per ride, and it's calmer on weekdays.",
          "You may see videos of Kid's World and an aquarium in Kazanchis. We couldn't confirm that either one is open to visitors, so don't promise them to anyone small.",
        ],
      },
      {
        heading: "How do I plan a park day?",
        paragraphs: ["Pick two parks that sit close together, and leave time for traffic."],
        bullets: [
          "Palace and lake: Unity Park in the morning, lunch, then Friendship Park until the lights come on. Not on a Monday.",
          "Piassa: the Adwa Victory Memorial, coffee at Tomoca, then Arada Park.",
          "Hills: Entoto Park early, then Shiro Meda market on the way down.",
        ],
        links: [
          { label: "Tankua outing: Adwa history and old Piassa", url: "/weekend/outings/adwa-and-old-piassa" },
          { label: "Tankua's best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
      {
        heading: "What should I bring?",
        paragraphs: [
          "Your passport or ID, a small bag, water, and some way to pay besides cash. At least one listing for Entoto says the gate doesn't take cash. Hours and prices change often at the newer parks, so check on the day.",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "ENA: Selam Road-Bole Karamara Bridge project inaugurated, December 2026", url: "https://www.ena.et/web/eng/w/eng_10122061" },
      { label: "Government Communication Service: the 50-hectare riverside project, December 2026", url: "https://www.gcs.gov.et/en/2026/12/21/the-selam-road-bole-karamara-bridge-riverside-project-spanning-50-hectares-has-been-officially-inaugurated/" },
      { label: "allAfrica (ENA): Arada Park, May 2026", url: "https://allafrica.com/stories/202605010213.html" },
      { label: "Addis Insight: inside Arada Park, April 2026", url: "https://addisinsight.net/2026/04/30/inside-the-new-addis-ababas-expanding-urban-green-space/" },
      { label: "ENA: Entoto to Kechene Medhanealem riverside, June 2026", url: "https://www.ena.et/web/eng/w/eng_8970992" },
      { label: "Pulse of Africa: Addis Sport Park", url: "https://pulseofafrica.info/sport/364" },
      { label: "Pulse of Africa: Yidnekachew Tessema statue, November 2026", url: "https://pulseofafrica.info/sport/762" },
      { label: "Visit Addis Ababa on X: Ghion Riverside Park", url: "https://x.com/Visitaddis_et/status/2128386339997458748" },
      { label: "Wikipedia: Sheger Park", url: "https://en.wikipedia.org/wiki/Sheger_Park" },
      { label: "Wikipedia: Entoto Natural Park", url: "https://en.wikipedia.org/wiki/Entoto_Natural_Park" },
      { label: "Visit Ethiopia: Unity Park", url: "https://visitethiopia.et/space/unity-park" },
      { label: "Ramada Addis: the city's new parks", url: "https://www.ramadaaddis.com/blogs/new-parks-in-addis-ababa.html" },
      { label: "Ethiopia Unlocked: parks in Addis Ababa, 2026", url: "https://ethiopiaunlocked.com/best-parks-picnic-spots-addis-ababa/" },
      { label: "Wanderlog: Bora Amusement Park listing", url: "https://wanderlog.com/place/details/2127891/bora-amusement-park--bole" },
      { label: "UK FCDO: Ethiopia safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
    ],
  },
  {
    slug: "merkato-addis-ababa-market-guide",
    title: "Merkato Market in Addis Ababa: What to Buy, Where to Look and How to Stay Safe",
    description: "How to visit Merkato, Addis Ababa's giant open-air market: the best time to go, which tera sells spices, coffee, clothes and recycled metal, how to bargain, how to avoid pickpockets, and what the 2026 redevelopment means for visitors.",
    category: "City guides",
    location: "Addis Ababa",
    image: "/images/merkato-vegetable-stalls-addis-ababa.jpg",
    imageAlt: "Merkato from above: tomatoes, onions and greens piled on the ground around a blue and white umbrella, with shoppers walking between the sellers",
    imageCredit: {
      label: "Photo by Diego Delso, Wikimedia Commons, cropped and resized",
      url: "https://commons.wikimedia.org/wiki/File:Addis_Mercato,_Ad%C3%ADs_Abeba,_Etiop%C3%ADa,_2024-01-19,_DD_33.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    readingMinutes: 6,
    intro: "Visit Merkato between about 8:00 and 11:00, Monday to Saturday, and skip Sunday, when many shops close. Choose one or two sections before you go, such as spices, coffee or the recycling workshops at Minalesh Tera. Carry small birr notes, keep your phone out of sight, and go with someone who knows the market if it's your first time.",
    sections: [
      {
        heading: "What is Merkato?",
        paragraphs: [
          "Merkato, also written Mercato, is the main market of Addis Ababa. It fills a whole district in Addis Ketema, west of Piassa, and it's often called the largest open-air market in Africa. The usual estimate is about 7,100 businesses and 13,000 workers, though nobody seems to have a recent count.",
          "It isn't set up for tourists. Much of the trade is wholesale, and shopkeepers from around the city come here to stock up. You'll share the lanes with porters, handcarts and trucks. That's the reason to go, and also the reason to plan a short visit.",
        ],
      },
      {
        heading: "Why does it have an Italian name?",
        paragraphs: [
          "Because the Italians moved it. Before the 1930s the city's big market was near St George's Cathedral, where City Hall stands today. During the occupation of 1936 to 1941, the Italian authorities kept that area for Europeans, called it Piazza, and pushed the Ethiopian market west. The new site became Merkato, from the Italian word for market.",
          "Both names stuck. Piazza is now Piassa, and you can visit the two in one morning.",
        ],
        links: [{ label: "Tankua outing: Piassa coffee and a Merkato shop", url: "/weekend/outings/piassa-coffee-and-merkato" }],
      },
      {
        heading: "Which part of Merkato should I visit?",
        paragraphs: [
          "The market is divided by trade. Each section is called a tera, and once you know the word you can ask for the one you want. These are the most interesting for a visitor.",
        ],
        bullets: [
          "Berbere Tera, for spices: sacks of red berbere and other spice mixes. Your nose will find it first. Check that it's open before you go, for the reason explained below.",
          "Coffee: green and roasted beans, sold by weight.",
          "Shema Tera, for traditional clothes: a fire in October 2024 destroyed hundreds of shops here, so older descriptions may not match what you find.",
          "Minalesh Tera, for recycling: metalworkers and scrap dealers, and the part you're least likely to see anywhere else.",
          "Baskets and household goods: woven baskets, pots and clay coffee pots.",
        ],
      },
      {
        heading: "What is Minalesh Tera?",
        paragraphs: [
          "Minalesh means \"what do you have?\" in Amharic. It's the question that starts every deal here. Collectors known as korale walk the city buying old jerry cans, shoes, wires and broken electronics from households, then bring them to Merkato to sell.",
          "In the workshops, old barrels become washing basins, car gears become cooking stands, and sheet metal becomes charcoal stoves. The finished goods are sold across Ethiopia, and one stove maker told AFP in 2024 that he sells to Sudan, Djibouti and Somalia too.",
          "People are welding and cutting metal in tight spaces, so wear closed shoes, watch where you step, and don't stand in the way. Ask before you take a photo of anyone at work.",
        ],
      },
      {
        heading: "Is Merkato being demolished?",
        paragraphs: [
          "Parts of it are being cleared, so check before you go. In September 2025, Addis Fortune reported that a 4,000-square-metre garment trading area called Shemiz Tera had been fenced off for a new mall and apartments. In September 2026, Borkena reported that crews were preparing to move into more trading areas, including Berbere Tera and Somali Tera.",
          "We couldn't find a later report confirming what has happened to those two areas, as of December 22, 2026. Ask your hotel or guide that week which sections are open. If you come across fencing or demolition work, stay out and don't photograph it.",
        ],
      },
      {
        heading: "When is the best time to go?",
        paragraphs: [
          "Go on a weekday morning, from about 8:00 to 11:00. Shops are open, the light is good, and you'll be out before the afternoon. Two hours is plenty for a first visit.",
          "Expect bigger crowds in the days before Genna on January 7, as families shop for the holiday. For an easier visit, go before the new year or wait until the holiday has passed.",
        ],
        links: [{ label: "Tankua's guide to Genna and Timket 2027", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "Is Merkato safe for tourists?",
        paragraphs: [
          "Pickpocketing is the main risk. UK travel advice warns of groups in Ethiopia, often including children, who jostle people to take phones and wallets. A crowded lane makes that easy, so give them nothing to reach.",
        ],
        bullets: [
          "Leave your passport, jewellery and spare cards in the hotel safe. Carry a copy of your passport.",
          "Wear your bag on your front, and keep your phone inside it. Step into a shop if you need to check a map.",
          "Split your cash, with small notes in one pocket and the rest somewhere deeper.",
          "If someone bumps you, spills something on you or points at your shoes, hold your bag and keep walking.",
          "Go in daylight, and leave by car.",
        ],
        links: [{ label: "UK travel advice: safety and security in Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" }],
      },
      {
        heading: "Do I need a guide?",
        paragraphs: [
          "You don't have to have one, but we'd take one on a first visit. The lanes aren't signed for visitors, and a guide can find the right tera, translate and tell you what a fair price is. An Ethiopian friend is just as good.",
          "Arrange it before you arrive, through your hotel or a tour company, and agree the price first. Say a polite no to anyone who offers to guide you in the street.",
        ],
      },
      {
        heading: "How do I bargain?",
        paragraphs: [
          "Ask the price at two or three stalls before you make an offer. One local guide suggests starting at about half the first price and meeting somewhere in the middle. Keep it friendly, and don't bargain hard for something you don't plan to buy.",
          "Pay in cash. \"Sint new?\" means \"how much is it?\", and \"ameseginalehu\" means \"thank you\".",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "What can I take home?",
        paragraphs: [
          "Berbere, coffee, a basket or a small piece of metalwork all travel well. Ask for spices to be double-bagged, because berbere gets into everything.",
          "There's a limit on coffee. Ethiopian Airlines says each passenger can take out up to 2 kg of coffee products without special authorisation. Keep it in sealed bags with the receipt if you have one. Old crosses, icons and manuscripts need an export permit, so leave those alone unless the seller can show you the paperwork.",
        ],
        links: [
          { label: "Ethiopian Airlines: customs rules", url: "https://www.ethiopianairlines.com/ethiopian-customs-regulation" },
          { label: "Tankua's Ethiopia travel requirements", url: "/guides/ethiopia-travel-requirements" },
        ],
      },
      {
        heading: "How do I get to Merkato?",
        paragraphs: [
          "Book a ride app and ask to be dropped at the edge of the market, then walk in. Cars crawl once they're inside. The Grand Anwar Mosque, one of the oldest in the city, makes a good meeting point. St Raguel Church stands beside it, and seeing the two together is worth the stop.",
          "If Merkato sounds like too much, try Shiro Meda instead. It's a smaller market for handwoven clothes, on the road up to Entoto.",
        ],
        links: [
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
          { label: "Tankua's guide to shopping at Shiro Meda", url: "/guides/what-to-wear-genna-timkat-shiro-meda" },
          { label: "Tankua's best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Wikipedia: Addis Mercato", url: "https://en.wikipedia.org/wiki/Addis_Mercato" },
      { label: "Ethiopia Driver: how to visit Merkato safely, September 2026", url: "https://ethiopiadriver.com/ethiopia/how-to-visit-merkato-addis-ababa-safely" },
      { label: "Discover Addis: navigating Merkato", url: "https://discoveraddis.com.et/navigating-merkato-a-guide-to-africas-largest-market/" },
      { label: "Digital Journal (AFP): Ethiopia's korale recyclers, October 2024", url: "https://www.digitaljournal.com/business/ethiopias-korale-recyclers-turn-waste-into-money/article" },
      { label: "Addis Fortune: fire engulfs Mercato, October 2024", url: "https://addisfortune.news/fire-engulfs-mercato-exposes-citys-safety-flaws" },
      { label: "Addis Fortune: evictions in Merkato, September 2025", url: "https://addisfortune.news/hundreds-evicted-overnight-in-atena-tera-as-city-eyes-modernisation" },
      { label: "Borkena: Addis Ababa demolition wave, September 2026", url: "https://borkena.com/addis-ababa-demolition-wave-displaces-historic-hubs/" },
      { label: "Wikipedia: Grand Anwar Mosque", url: "https://en.wikipedia.org/wiki/Grand_Anwar_Mosque" },
      { label: "UK FCDO: Ethiopia safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "Ethiopian Airlines: customs regulation", url: "https://www.ethiopianairlines.com/ethiopian-customs-regulation" },
    ],
  },
  {
    slug: "ethio-jazz-live-music-addis-ababa",
    title: "Ethio-Jazz and Live Music in Addis Ababa: Where to Go and What You're Hearing",
    description: "Where to hear live Ethiopian music in Addis Ababa, from Fendika and the African Jazz Village to cultural restaurants in Bole, plus the story of Ethio-jazz, the four scales behind it and how an azmari night works.",
    category: "Culture",
    location: "Addis Ababa",
    image: "/images/azmari-masinqo-tej-bet.jpg",
    imageAlt: "An azmari smiles as he plays the masinqo, a one-string fiddle, in a tej house, with flasks of honey wine on the table in front of two listeners",
    imageCredit: {
      label: "Photo by meg and rahul, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Azmari_in_a_tejbeit.jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-12-21",
    updatedAt: "2026-12-21",
    readingMinutes: 8,
    intro: "For live music in Addis Ababa, go to Fendika, now playing at the Hyatt Regency on Meskel Square, for azmari singers, dancers and Ethio-jazz bands. Mulatu Astatke's African Jazz Village at the Ghion Hotel hosts jazz nights. Cultural restaurants in Bole, such as Yod Abyssinia, have music every night.",
    sections: [
      {
        heading: "Where can I hear live music in Addis Ababa?",
        paragraphs: [
          "Pick by what you want to hear. None of these places publishes a reliable weekly schedule online, so ask your hotel to ring ahead on the day.",
        ],
        bullets: [
          "Fendika at the Hyatt Regency, Meskel Square: azmari singers, eskista dancers and Ethio-jazz bands. The best single night out if you only have one.",
          "African Jazz Village, Ghion Hotel: the jazz club Mulatu Astatke founded. Music starts late in the evening.",
          "Moseb Music Center: a space run by the washint flute player Tasew Wendim, with live music on Monday nights.",
          "Yod Abyssinia and 2000 Habesha, Bole: big cultural restaurants with dinner, tej and music and dancing from across Ethiopia. Busy with groups, and pricier than ordinary restaurants.",
        ],
      },
      {
        heading: "What happened to Fendika?",
        paragraphs: [
          "Fendika started in Kazanchis in the early 1990s as an azmari bet, a small music house. In 2008 the dancer Melaku Belay took it over. He had danced there for tips for years, and he turned it into a cultural centre with concerts, art shows and poetry nights.",
          "When the city cleared Kazanchis for redevelopment, Fendika fought to stay. The building was demolished on October 23, 2024. Since December 2024 its musicians have performed as Fendika at the Hyatt Regency, while the team raises money to rebuild. Fendika's own website still shows the old Kazanchis address, so don't go there by mistake.",
        ],
      },
      {
        heading: "What is Ethio-jazz?",
        paragraphs: [
          "Ethio-jazz is Ethiopian melody played with jazz instruments and rhythms: horns, organ, vibraphone and a funk-leaning beat. Its inventor is Mulatu Astatke, born in Jimma in 1943. He studied music in Britain, then went to Berklee College of Music in Boston in 1963 as its first African student.",
          "He came home to Addis in 1969 and recorded the music that made his name. It was mostly instrumental, built on Ethiopian scales instead of the Western ones jazz usually uses. That's why it sounds familiar and strange at the same time.",
        ],
      },
      {
        heading: "How did the rest of the world find it?",
        paragraphs: [
          "Late. In 1974 the Derg military government took power and put the city under a night curfew. Clubs closed early, bands broke up and many musicians left. Instrumental music had a little more room, because it had no lyrics to censor, but the scene faded.",
          "In 1998 the Paris label Buda Musique, with the producer Francis Falceto, released Ethiopiques Volume 4: Ethio Jazz and Musique Instrumentale, 1969-1974. It was the first volume of the series given to a single musician. In 2005 Jim Jarmusch put seven of Mulatu's songs in his film Broken Flowers, and audiences abroad went looking for the records. His \"Tezeta\" plays over the end credits of Nickel Boys (2024).",
          "Mulatu began a farewell tour in 2025, after six decades of performing, and was still playing festivals in Europe in 2026.",
        ],
      },
      {
        heading: "What was \"Swinging Addis\"?",
        paragraphs: [
          "The name for the city's music scene in the late 1960s and early 1970s. Nightclubs and hotel bands played until late, and singers such as Tilahun Gessesse, Mahmoud Ahmed and Alemayehu Eshete recorded hits with brass sections and electric organ. Independent labels, led by Amha Records, put the songs on vinyl. Most of the Ethiopiques series comes from those records.",
          "You still hear these songs everywhere in Addis: in taxis, in cafes and at weddings. Ask an older Ethiopian about Tilahun and you'll get a story.",
        ],
      },
      {
        heading: "Why does Ethiopian music sound different?",
        paragraphs: [
          "Because it uses its own scales. Highland Ethiopian music is built on a system called qenet, with four main modes: tezeta, bati, ambassel and anchihoye. Each has five notes and its own mood. Tezeta means something like nostalgia or longing, and it's also the name of one of the best-loved song forms.",
          "Once you know that, listen for it. When a band slows down and the melody starts to ache, you're probably hearing tezeta.",
        ],
      },
      {
        heading: "What happens at an azmari night?",
        paragraphs: [
          "An azmari is a singer and poet who improvises. Many play the masinqo, a one-string fiddle with a diamond-shaped body, or the krar, a small lyre. The azmari walks among the tables and makes up verses on the spot, often about the people in the room.",
          "If you're a visitor, expect a verse about you. It's teasing, not unkind, and the room will laugh. Good azmari use \"wax and gold\", a double meaning where the surface words (the wax) hide a sharper point (the gold). You won't catch it without Amharic, so ask the person next to you.",
          "Azmari earn much of their living from tips. Keep small birr notes in your pocket, and give one when you're sung about or when a song moves you.",
        ],
      },
      {
        heading: "What is eskista, and will I have to dance?",
        paragraphs: [
          "Eskista is the shoulder dance of the Amhara highlands. Dancers keep their feet nearly still and move their shoulders, chest and neck in fast, sharp shakes. There are regional styles from Gondar, Gojjam, Shewa and Wollo, and you'll see several in one night.",
          "Dancers sometimes pull guests onto the floor. You don't have to go, but if you try, people will cheer. Nobody expects a visitor to get it right.",
        ],
      },
      {
        heading: "What should I drink?",
        paragraphs: [
          "Try tej, Ethiopian honey wine. It's made from honey, water and gesho, a local plant that does the job hops do in beer. It's served in a berele, a round glass flask with a narrow neck, and it's sweeter and stronger than it tastes. Cultural restaurants serve it with dinner. For the real thing, ask a local to take you to a tej bet, a plain honey wine house.",
        ],
        links: [{ label: "Tankua's guide to Ethiopian food", url: "/guides/ethiopian-food-guide" }],
      },
      {
        heading: "How do I plan a music night in Addis?",
        paragraphs: [
          "Go late and come back by car.",
        ],
        bullets: [
          "Timing: music in clubs starts late and the best places fill around midnight at weekends. Thursday to Saturday are the busiest nights.",
          "Getting there: book a ride app door to door, even for short hops between venues. Don't walk in Addis after dark.",
          "Money: carry cash birr in small notes for entry, drinks and tips. Leave your passport in the hotel safe.",
          "Dress: smart casual. Some clubs turn away sandals and very casual clothes.",
          "Altitude: the city sits at about 2,355 metres, so go easy on the tej your first night.",
        ],
        links: [
          { label: "New Year's Eve in Addis Ababa: parties and tickets", url: "/guides/new-years-eve-addis-ababa" },
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
          { label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" },
          { label: "Tankua's best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Wikipedia: Mulatu Astatke", url: "https://en.wikipedia.org/wiki/Mulatu_Astatke" },
      { label: "National Geographic: riffing with Mulatu Astatke", url: "https://www.nationalgeographic.com/culture/article/mulatu-astatke-ethiopia-jazz-addis" },
      { label: "Red Bull Music Academy: Mulatu Astatke lecture", url: "https://www.redbullmusicacademy.com/lectures/mulatu-astatke-ethiopian-knight" },
      { label: "Wikipedia: Ethiopian Golden Age of music", url: "https://en.wikipedia.org/wiki/Ethiopian_Golden_Age_of_music" },
      { label: "Wikipedia: Music of Ethiopia", url: "https://en.wikipedia.org/wiki/Music_of_Ethiopia" },
      { label: "Selamta: a brief history of Ethiojazz", url: "https://selamta.ethiopianairlines.com/?p=2537" },
      { label: "Wikipedia: Fendika Cultural Center", url: "https://en.wikipedia.org/wiki/Fendika_Cultural_Center" },
      { label: "The Reporter: Fendika from Kazanchis to Hyatt Regency", url: "https://www.thereporterethiopia.com/42918/" },
      { label: "Christian Science Monitor: Ethiopian leader razes history, January 2025", url: "https://csmonitor.com/Daily/2025/20250106/In-pursuit-of-a-modern-capital-Ethiopian-leader-razes-history" },
      { label: "Fendika Cultural Center", url: "https://fendika.org/" },
      { label: "Atlas Obscura: Fendika Azmari Bet", url: "https://www.atlasobscura.com/places/fendika-azmari-bet" },
      { label: "Wikipedia: Azmari", url: "https://en.wikipedia.org/wiki/Azmari" },
      { label: "Wikipedia: Eskista", url: "https://en.wikipedia.org/wiki/Eskista" },
      { label: "Wikipedia: Tej", url: "https://en.wikipedia.org/wiki/Tej" },
      { label: "Ethiopia Driver: where to hear traditional music in Addis Ababa, 2026", url: "https://ethiopiadriver.com/ethiopia/where-to-hear-traditional-ethiopian-music-in-addis-ababa" },
      { label: "Ethiopia Driver: Addis Ababa nightlife, 2026", url: "https://ethiopiadriver.com/ethiopia/addis-ababa-nightlife-where-should-you-go-out" },
    ],
  },
  {
    slug: "battle-of-adwa-addis-ababa-guide",
    title: "Battle of Adwa: How Ethiopia Beat Italy, and Where to See It in Addis",
    description: "A disputed verb, a wrong hill and an empress who cut off a fort's water. How Ethiopia beat Italy at Adwa in 1896, plus the Addis Ababa museum's hours and prices and what happens on Adwa Day, March 2, 2027.",
    category: "Culture",
    location: "Addis Ababa",
    image: "/images/battle-of-adwa-painting.jpg",
    imageAlt: "Ethiopian painting of the Battle of Adwa: rows of Ethiopian riflemen on the left face Italian troops on the right, with Saint George on a white horse in the sky between them",
    imageCredit: {
      label: "Battle of Adwa, unknown Ethiopian artist, British Museum. Photo by Szilas, Wikimedia Commons, cropped and resized",
      url: "https://commons.wikimedia.org/wiki/File:Ethiopian_painting,_Battle_of_Adwa,_1896.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-20",
    updatedAt: "2026-12-20",
    readingMinutes: 8,
    intro: "On March 1, 1896, Emperor Menelik II's army defeated an invading Italian force near the town of Adwa, and Ethiopia kept its independence. You can follow the story in Addis Ababa at the Adwa Victory Memorial in Piassa, where the official foreign ticket is US$10. Adwa Day is a public holiday on March 2.",
    sections: [
      {
        heading: "Why did Italy and Ethiopia go to war?",
        paragraphs: [
          "Partly over a verb. On May 2, 1889, Menelik and the Italian envoy Pietro Antonelli signed the Treaty of Wuchale, written in Amharic and Italian. In Amharic, Article 17 said the emperor could use Italy's help to deal with other governments. Italy read its own version as saying he had to, which would have made Ethiopia an Italian protectorate.",
          "Menelik rejected that reading and later renounced the treaty. Italy already held Eritrea, on the Red Sea coast, and its troops pushed south into Tigray in 1895. Menelik called up an army from across the country and marched north. Empress Taytu Betul went with him, at the head of her own troops.",
        ],
      },
      {
        heading: "What did Empress Taytu do?",
        paragraphs: [
          "She's credited with the plan that won the fight before Adwa. In January 1896 the Italians were dug in at a fort in Mekelle, and attacking it head-on was costing lives. Taytu proposed taking the water instead. About 900 of her men seized the stream that supplied the fort and held it.",
          "The garrison ran dry and surrendered later that month. Menelik let the soldiers walk free. Six weeks later, at Adwa, Taytu was on the field again with about 3,000 riflemen of her own.",
        ],
      },
      {
        heading: "How did Ethiopia win the Battle of Adwa?",
        paragraphs: [
          "With far more soldiers, and with help from a bad map. General Oreste Baratieri had somewhere between 14,500 and 17,800 men and 56 guns. Estimates of Menelik's army run from 73,000 to 100,000, many of them carrying modern rifles.",
          "Baratieri sent his brigades forward in the dark to take the high ground before dawn. One of them, under General Albertone, was sent to a hill called Kidane Mehret. The Italian map had the name in the wrong place. Local guides led Albertone to the real one, miles ahead of everyone else, and he met the Ethiopian army alone.",
          "The other brigades were too scattered to help, and the Ethiopians beat them one at a time. By the end of the day about 6,000 men on the Italian side were dead and more than 3,000 were prisoners. Two of the four brigade commanders had been killed, and Albertone was captured. Ethiopia paid heavily too, with an estimated 4,000 to 7,000 dead.",
        ],
      },
      {
        heading: "Why does Adwa still matter?",
        paragraphs: [
          "In Rome, Prime Minister Francesco Crispi resigned within days. That October, Italy signed the Treaty of Addis Ababa, which cancelled Wuchale and recognised Ethiopia as an independent country. Italy kept Eritrea.",
          "At a time when European powers were dividing up Africa, an African army had beaten one of them and kept its country. The news travelled, and Adwa became a symbol for Pan-Africanists and later independence movements.",
        ],
      },
      {
        heading: "Was Ethiopia ever colonised?",
        paragraphs: [
          "Most Ethiopians will tell you no, but it was occupied. Mussolini's Italy invaded in 1935 and took Addis Ababa on May 5, 1936. Ethiopian fighters known as the Arbegnoch, or Patriots, resisted throughout. Haile Selassie returned to the capital on May 5, 1941, five years to the day after it fell. That date is a public holiday too, Patriots' Victory Day.",
        ],
      },
      {
        heading: "How do you read a painting of Adwa?",
        paragraphs: [
          "Ethiopian artists have painted this battle for more than a century, and you'll see versions in museums, hotels and souvenir shops. Once you know the cast, you can read nearly all of them. The one at the top of this page is from around 1940 and belongs to the British Museum. It's cropped to fit, so follow the photo credit to see all of it.",
        ],
        bullets: [
          "Menelik II: top left, watching from under a red umbrella, a sign of royalty.",
          "Empress Taytu: lower left, on horseback in a white headscarf, close to the fighting.",
          "Saint George: in the sky on a white horse, inside a ring of green, yellow and red. The battle fell on the 23rd of the Ethiopian month, his feast day.",
          "The Italians: on the right, in tight rows under their own flag.",
        ],
      },
      {
        heading: "How do I visit the Adwa Victory Memorial in Addis Ababa?",
        paragraphs: [
          "It's in Piassa, next to City Hall and a short walk from St George's Cathedral. It opened in 2024. Inside are weapons from the campaign, a large model of the battlefield, and sections on Menelik, Taytu, and the farmers and women who supported the army. Allow two hours, or three if you like to read labels.",
          "The prices and hours below come from the museum's own site, checked on December 20, 2026. One visitor in December 2025 reported paying US$20, in dollars only, so carry some dollars as well as birr.",
        ],
        bullets: [
          "Hours: listed as 9:00 to 20:00 every day. The booking calendar marks some dates as unavailable, so check yours.",
          "Foreign visitors: US$10, or 1,542 birr. School students pay US$5.",
          "Ethiopians: 200 birr, or 100 birr for school students.",
          "Guided tour: 500 birr for a group of fewer than 10. Worth it if the story is new to you.",
          "Photos: a camera ticket is 2,000 birr, and a past visitor was told no photos inside. Ask at the desk before you take any.",
        ],
        links: [
          { label: "Adwa Victory Memorial tickets", url: "https://adwavictorymemorial.gov.et/tickets" },
          { label: "Tankua outing: Adwa history and old Piassa", url: "/weekend/outings/adwa-and-old-piassa" },
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
        ],
      },
      {
        heading: "Where else in Addis can you see Adwa history?",
        paragraphs: [
          "Stay in Piassa, because most of it is within walking distance.",
        ],
        bullets: [
          "Menelik II statue: the emperor on horseback, in the square beside the memorial.",
          "St George's Cathedral: the eight-sided church Menelik built to mark the victory. Italian forces set it on fire in 1937, and Haile Selassie had it restored.",
          "Taitu Hotel: opened by Empress Taytu in 1898, two years after the battle. Stop for a coffee.",
        ],
        links: [{ label: "Tankua's best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" }],
      },
      {
        heading: "What happens on Adwa Day, March 2, 2027?",
        paragraphs: [
          "It's a Tuesday and a public holiday, so banks and government offices close. The main ceremony is in Piassa, around Menelik II Square and the memorial. Officials lay wreaths at the statue and a police band plays patriotic songs. Many people come dressed for 1896, in lion-mane collars, warriors' headdresses and white cotton with green, yellow and red trim.",
          "The battle was on March 1, so why celebrate on March 2? Both are Yekatit 23 in the Ethiopian calendar. The Gregorian calendar skipped a leap day in 1900 and the Ethiopian one didn't, so the same Ethiopian date now lands a day later.",
          "Go early, on foot for the last stretch, and expect road closures and bag checks. The crowd is usually festive, but in 2023 police used tear gas around the square and St George's Cathedral. Stay near the edge, know your way out, and leave if the mood changes. See the museum on another day, when you'll have room to look.",
        ],
        links: [
          { label: "Tankua's guide to the Ethiopian calendar", url: "/guides/ethiopian-calendar-and-time-guide" },
          { label: "Tankua's guide to Ethiopian festivals in 2027", url: "/guides/ethiopian-festivals-travel-guide" },
        ],
      },
      {
        heading: "Can I visit the Adwa battlefield?",
        paragraphs: [
          "Not for now. Adwa is in Tigray, in the far north. UK travel advice, checked on December 16, 2026, advises against all travel to the region. The museum in Addis is the place to see the story until that changes.",
        ],
        links: [{ label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Adwa Victory Memorial: official site", url: "https://adwavictorymemorial.gov.et/" },
      { label: "Adwa Victory Memorial: tickets, December 2026", url: "https://adwavictorymemorial.gov.et/tickets" },
      { label: "Africa Tour Operators: Adwa Victory Memorial Museum", url: "https://www.africatouroperators.org/ethiopia/adwa-victory-memorial-museum/" },
      { label: "Wikipedia: Battle of Adwa", url: "https://en.wikipedia.org/wiki/Battle_of_Adwa" },
      { label: "Wikipedia: Treaty of Wuchale", url: "https://en.wikipedia.org/wiki/Treaty_of_Wuchale" },
      { label: "Wikipedia: Siege of Mekelle", url: "https://en.wikipedia.org/wiki/Siege_of_Mekelle" },
      { label: "Encyclopedia.com: Taytu", url: "https://www.encyclopedia.com/women/dictionaries-thesauruses-pictures-and-press-releases/taytu-c-1850-1918" },
      { label: "History.com: the Battle of Adwa", url: "https://www.history.com/articles/battle-adwa-ethiopia-africa-colonization" },
      { label: "Wikipedia: Treaty of Addis Ababa", url: "https://en.wikipedia.org/wiki/Treaty_of_Addis_Ababa" },
      { label: "Ohio State University: Haile Selassie returns to Ethiopia", url: "https://origins.osu.edu/milestones/may-2016-emperor-haile-selassie-i-returns-triumphant-ethiopia" },
      { label: "Wikipedia: St George's Cathedral, Addis Ababa", url: "https://en.wikipedia.org/wiki/St._George%27s_Cathedral,_Addis_Ababa" },
      { label: "Wikipedia: Adwa Victory Day", url: "https://en.wikipedia.org/wiki/Adwa_Victory_Day" },
      { label: "Eye Radio: the 130th Adwa celebrations, March 2026", url: "https://www.eyeradio.org/minister-chol-thon-attends-130th-adwa-victory-celebrations-in-ethiopia" },
      { label: "Jerusalem Post (Reuters): Ethiopians celebrate Adwa", url: "https://www.jpost.com/breaking-news/ethiopians-celebrate-defeat-of-colonialists-call-for-unity-582239" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
    ],
  },
  {
    slug: "lucy-fossil-national-museum-ethiopia",
    title: "Lucy in Addis Ababa: The 3.2-Million-Year-Old Fossil and How to See Her",
    description: "Lucy lies in the basement fossil gallery of the National Museum of Ethiopia in Arat Kilo. The skeleton on show is a cast, and the real bones are kept in the vault. Her story, her travels and how to plan the visit.",
    category: "Culture",
    location: "Addis Ababa",
    image: "/images/lucy-national-museum-ethiopia.jpg",
    imageAlt: "A cast of Lucy's bones laid out in a glass case in the fossil gallery of the National Museum of Ethiopia, with a standing skeleton model in a case behind it",
    imageCredit: {
      label: "Photo by ProtoplasmaKid, Wikimedia Commons, cropped and resized",
      url: "https://commons.wikimedia.org/wiki/File:Colecciones_del_Museo_Nacional_de_Etiop%C3%ADa_-_2022_-_78.jpg",
      license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    },
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    readingMinutes: 8,
    intro: "You can see Lucy at the National Museum of Ethiopia in Arat Kilo, Addis Ababa, in the basement fossil gallery. The skeleton in the case is an exact cast. The 3.2-million-year-old bones themselves are kept in the museum's vault.",
    sections: [
      {
        heading: "Where is Lucy, and is the one on display real?",
        paragraphs: [
          "Lucy is in the palaeoanthropology gallery in the basement of the National Museum of Ethiopia, on King George VI Street between Arat Kilo and Sidist Kilo. She lies flat in a glass case in the middle of the room, each bone set out where it sat in her body. A standing reconstruction nearby shows how she held herself.",
          "The skeleton in the case is a cast, a copy of every piece that was found. The original fossils are kept in the museum's vault, and researchers study them in the museum's labs. The cast shows the real shape and size of each bone, so you see exactly what was found.",
        ],
      },
      {
        heading: "Who was Lucy?",
        paragraphs: [
          "Lucy was a female Australopithecus afarensis, an early human ancestor who lived about 3.2 million years ago in what is now the Afar region of north-east Ethiopia. She stood about 1.1 metres tall. About 40 percent of her skeleton survives, all from one individual, which was far more than anyone had found for a human ancestor that old.",
          "Her hips and legs made her famous. Her pelvis and thigh bone show she walked upright on two legs, while her skull held a brain about the size of a chimpanzee's. Many scientists had expected big brains to come first in human evolution. Lucy showed that walking upright came before them.",
          "In Ethiopia she is also Dinkinesh, Amharic for \"you are marvellous\". Her catalogue number is AL 288-1.",
        ],
      },
      {
        heading: "How was Lucy found?",
        paragraphs: [
          "On November 24, 1974, Donald Johanson, then at the Cleveland Museum of Natural History, and his graduate student Tom Gray were surveying a gully at Hadar, in the Awash valley. Johanson spotted a piece of arm bone on the slope. They kept looking and found pieces of skull, a thigh bone, ribs and vertebrae, all from the same skeleton.",
          "Hadar had already given up a surprise. In 1973 the same team found a 3.4-million-year-old knee joint there, the first sign that something at Hadar walked on two legs. In 1975, a year after Lucy, they found the \"First Family\", a site called AL 333 with bones from at least 13 individuals. In 1978 Johanson, Tim White and Yves Coppens named the species Australopithecus afarensis, after the Afar region.",
        ],
      },
      {
        heading: "Why is she called Lucy?",
        paragraphs: [
          "Because of the Beatles. On the night of the find, the camp celebrated, and \"Lucy in the Sky with Diamonds\" played over and over on a tape recorder. The name came from the song, and it stuck.",
          "It went further than anyone at Hadar could have guessed. NASA named its Lucy asteroid mission after the fossil. On November 1, 2023, the spacecraft flew past its first target, an asteroid named Dinkinesh, and found that it has a small moon made of two rocks stuck together. The team named the moon Selam, after the fossil child in the next case.",
        ],
        links: [{ label: "NASA: Lucy images reveal Dinkinesh to be surprisingly complex", url: "https://www.nasa.gov/missions/lucy/nasa-lucy-images-reveal-asteroid-dinkinesh-to-be-surprisingly-complex/" }],
      },
      {
        heading: "How did Lucy die?",
        paragraphs: [
          "Nobody knows for sure. In 2016 a University of Texas team led by John Kappelman published a study in Nature arguing that she died after falling from a tall tree. CT scans of her bones showed fractures, especially in her upper arms, that look like the injuries people get when they fall from a height and put out their arms to break the fall.",
          "Other scientists disagree. Tim White and Donald Johanson both argued that the cracks could have formed after death, while the bones lay in the ground for 3.2 million years. The case is still open.",
        ],
      },
      {
        heading: "Who is Selam, and what else is in the gallery?",
        paragraphs: [
          "Selam is a 3.3-million-year-old child of Lucy's species, probably a girl of about three. Zeresenay Alemseged's team found her at Dikika, across the Awash river from Hadar, on December 10, 2000. Freeing her bones from the sandstone took years, and the team published the find in 2006. Selam means peace. Because she died so young, she shows how her species grew up.",
          "The museum also holds Ardi, an Ardipithecus ramidus skeleton from Aramis in the Middle Awash, dated to about 4.4 million years ago. That makes her about 1.2 million years older than Lucy. Tim White's team described her in 2009 in a set of 11 papers in Science. Other cases in the gallery cover more species, including Australopithecus anamensis.",
        ],
      },
      {
        heading: "Has Lucy ever left Ethiopia?",
        paragraphs: [
          "A few times, and each trip started an argument. From 2007 to 2013 the original bones toured museums in the United States, starting at the Houston Museum of Natural Science. Some scientists said the fossils were too fragile to travel.",
          "In August 2025 Lucy and Selam went to Prague for their first exhibition in Europe, shown together at the National Museum from August 25 to October 23. They came home at the end of October. A month later Lucy went on loan to the new Natural History Museum Abu Dhabi, which displayed the original bones from its opening in November 2025.",
          "That loan was first due to end in March 2026. In June 2026 the Abu Dhabi museum's director wrote that she would return to Addis Ababa in July. We haven't found an official report of her return yet. It doesn't change your visit, because the Addis gallery shows the cast either way.",
        ],
      },
      {
        heading: "How do I plan a visit to the National Museum of Ethiopia?",
        paragraphs: [
          "Go on a weekday morning, carry cash birr and allow about two hours. The museum closed in December 2024 for a renovation supported by the French government and reopened on May 23, 2025. Start in the basement with Lucy while it's quiet, then go upstairs. The upper floors hold Aksumite and older finds, imperial regalia and costumes linked to Haile Selassie, and modern Ethiopian art, including work by Afewerk Tekle.",
        ],
        bullets: [
          "Where: King George VI Street, Arat Kilo. Tell the driver \"National Museum, Arat Kilo\".",
          "Hours: about 8:30 to 17:30 on weekdays, sometimes 9:00 to 17:00 at weekends. Some listings say it closes on Mondays, so check before you go.",
          "Holidays: closed on big Orthodox holidays, including Genna on January 7 and Timket on January 19, 2027.",
          "Tickets: cash birr at the gate. Foreign visitors pay more than Ethiopians, and recent guides give figures from about 100 to 300 birr. Bring small notes.",
          "Time: 90 minutes for the fossils and one more floor, three hours for everything.",
          "Photos and guides: ask at the desk whether you need a photo permit. Guides sometimes wait at the entrance, so agree the fee first.",
        ],
        links: [
          { label: "Tankua outing: a museum morning around Arat Kilo", url: "/weekend/outings/arat-kilo-museum-morning" },
          { label: "Tankua's guide to getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
          { label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" },
        ],
      },
      {
        heading: "What else is near the National Museum?",
        paragraphs: [
          "Plenty, so make it a half day. The Ethnological Museum sits in Haile Selassie's former palace on the Addis Ababa University campus at Sidist Kilo, about 1.5 km up the road. Holy Trinity Cathedral, where Haile Selassie is buried, is close to Arat Kilo, and Unity Park in the old palace grounds is a short ride away.",
        ],
        links: [{ label: "Tankua's best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" }],
      },
      {
        heading: "Can I visit Hadar, where Lucy was found?",
        paragraphs: [
          "Not right now. Hadar is in the Afar region. UK travel advice, checked on December 16, 2026, advises against all but essential travel to most of Afar and against all travel near the Tigray and Eritrea borders, and foreigners can't currently use Afar's airports. Everything that made Hadar famous is in Addis anyway, so the museum is the place to see it.",
        ],
        links: [
          { label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
          { label: "Tankua's guide to the Danakil Depression", url: "/guides/danakil-depression-travel-guide" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Wikipedia: Lucy (Australopithecus)", url: "https://en.wikipedia.org/wiki/Lucy_(Australopithecus)" },
      { label: "Scientific American: Lucy 50 years after her discovery", url: "https://www.scientificamerican.com/article/fossil-human-ancestor-lucy-remains-pivotal-50-years-after-discovery" },
      { label: "Natural History Museum, London: Australopithecus afarensis", url: "https://www.nhm.ac.uk/discover/australopithecus-afarensis-lucy-species.html" },
      { label: "Wikipedia: AL 333, the First Family", url: "https://en.wikipedia.org/wiki/AL_333" },
      { label: "NPR: scientists divided over how Lucy died, 2016", url: "https://www.npr.org/sections/thetwo-way/2016/08/29/491841003/scientists-divided-over-how-lucy-died" },
      { label: "Nature: perimortem fractures in Lucy, 2016", url: "https://www.nature.com/articles/nature19332" },
      { label: "NPR: ancient fossil child discovered in Ethiopia, 2006", url: "https://www.npr.org/2006/09/20/6110009/ancient-fossil-child-discovered-in-ethiopia" },
      { label: "UC Berkeley: Ardi skeleton press release, 2009", url: "https://newsarchive.berkeley.edu/news/media/releases/2009/10/01_ardiskeleton.shtml" },
      { label: "NASA: Lucy images reveal Dinkinesh to be surprisingly complex", url: "https://www.nasa.gov/missions/lucy/nasa-lucy-images-reveal-asteroid-dinkinesh-to-be-surprisingly-complex/" },
      { label: "PBS NewsHour (AP): Lucy leaves for her first exhibition in Europe, August 2025", url: "https://www.pbs.org/newshour/world/ethiopian-fossil-lucy-leaves-for-her-first-exhibition-in-europe" },
      { label: "Fana: Lucy and Selam return home from Prague, 2025", url: "https://www.fanamc.com/english/ethiopias-iconic-hominid-fossils-lucy-and-selam-return-home-after-historic-exhibition-in-prague/" },
      { label: "The National: Lucy at Natural History Museum Abu Dhabi, November 2025", url: "https://www.thenationalnews.com/arts-culture/2025/11/27/lucy-natural-history-museum-abu-dhabi/" },
      { label: "The National: from Ethiopia to Abu Dhabi, February 2026", url: "https://www.thenationalnews.com/arts-culture/2026/02/27/from-ethiopia-to-abu-dhabi-what-lucy-our-prehuman-ancestor-teaches-us-50-years-after-discovery/" },
      { label: "Ethiopia Driver: how to see Lucy at the National Museum, 2026", url: "https://ethiopiadriver.com/ethiopia/how-to-see-lucy-at-the-national-museum-of-ethiopia" },
      { label: "Drive Ethiopia: Lucy fossil in Ethiopia, October 2026", url: "https://driveethiopia.com/blog/lucy-fossil-ethiopia-human-origins/" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
    ],
  },
  {
    slug: "getting-around-addis-ababa",
    title: "Getting Around Addis Ababa: Ride Apps, Taxis and Light Rail",
    description: "Use Yango, with RIDE or Feres as a backup: the fare shows before you book and you pay in birr. Plus airport transfers, minibuses, light rail and walking.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/addis-ababa-light-rail-lideta.jpg",
    imageAlt: "A green and white light rail train crosses an elevated track above minibuses and a city bus near Lideta station in Addis Ababa",
    imageCredit: {
      label: "Photo by A.Savin, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:ET_Addis_asv2018-01_img07_Light_Rail.jpg",
      license: { label: "Free Art License", url: "https://artlibre.org/licence/lal/en/" },
    },
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-15",
    readingMinutes: 7,
    intro: "Use Yango. It shows the fare before you book, the driver finds you, and you pay in cash birr. RIDE and Feres work the same way and make good backups. There's no Uber or Bolt in Addis Ababa. Minibus taxis and the light rail cost very little, but they're crowded and hard with bags.",
    sections: [
      {
        heading: "What is the best way to get around Addis Ababa?",
        paragraphs: [
          "For most visitors, a ride-hailing app. You see the price up front, so there's no haggling, and the app records the car and the route. Drivers know the city, which matters because many Addis addresses are given by landmark, not street number.",
          "Use your hotel's car for the airport and for late nights if it has one. Walk short daytime trips within one neighbourhood. Save minibuses and the light rail for when you're travelling light and want to see how the city moves.",
        ],
        bullets: [
          "Most trips: Yango, with RIDE or Feres as a backup",
          "Airport and late nights: hotel car or a pre-booked app ride",
          "Short daytime hops: walk",
          "Cheap and local, without luggage: minibus or light rail",
        ],
      },
      {
        heading: "Which ride-hailing apps work in Addis Ababa?",
        paragraphs: [
          "Start with Yango. It's an international app that launched in Addis in late 2023, and if you've used it in another country you already know how it works. You set the pickup and drop-off, see the price, and the app tracks the car and the route. It has also spread beyond the capital, starting with Hawassa, so the same app helps if you travel south.",
          "RIDE and Feres are the two big local apps, and ZayRide is the oldest. Install one of them next to Yango, because waiting times change through the day and one app often has cars when the other doesn't.",
          "Signing up is easiest with an Ethiopian number, since the apps send a code by text. Buy a SIM at the airport before you need your first ride. If you have no data, RIDE takes bookings by phone on the short code 8294 and Feres on 6090. Check the numbers in the app first, because they change.",
          "Pay the driver in birr unless the app offers something else. RIDE also takes telebirr. Carry small notes, because drivers often can't change a 500 or 1,000 birr note. Fuel shortages this year have meant longer waits and fewer cars at busy times, so book early for anything you can't miss.",
        ],
        links: [
          { label: "Tankua's guide to SIM cards in Ethiopia", url: "/guides/ethiopia-sim-card-esim-mobile-data" },
          { label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" },
        ],
      },
      {
        heading: "How do I get from Bole airport to my hotel?",
        paragraphs: [
          "Ask your hotel about a pickup before you fly. Many Addis hotels send a driver to meet guests, some for free, and it's the easiest option if you land late or tired.",
          "Otherwise, buy a SIM in the arrivals hall and book a ride on an app from the terminal. Taxis wait outside too, but there's no published tariff and most fares are agreed, not metered. Settle the price before you put your bags in the car. Leave extra time on the way back, because security checks at Bole can be slow.",
        ],
        links: [{ label: "Tankua's guide to Bole airport layovers", url: "/guides/addis-ababa-airport-layover" }, { label: "Tankua's guide to where to stay in Addis Ababa", url: "/guides/where-to-stay-addis-ababa" }],
      },
      {
        heading: "Should I take a street taxi in Addis Ababa?",
        paragraphs: [
          "You can, but agree the fare first. Yellow taxis are meant to use a meter, and most don't. The older contract taxis have none. Ask the price to your destination, offer less if it seems high, and don't get in until you both agree.",
          "Taxis waiting outside big hotels and the airport charge more than an app for the same trip. If you're not comfortable bargaining, an app is easier and usually cheaper.",
        ],
      },
      {
        heading: "How do minibus taxis work in Addis Ababa?",
        paragraphs: [
          "The blue and white minibuses carry up to 12 passengers on fixed routes. The weyala, the conductor, leans out the door and calls the destination. If it's yours, get in. The city sets fares by distance, so a trip costs a few birr to a few dozen birr. Pay the weyala during the ride, with small notes.",
          "The big hubs are Meskel Square, Piassa, Mexico, Megenagna and Bole. Queues get long at rush hour and when fuel is short. Minibuses aren't practical with luggage, and pickpockets work the crowded stops, so keep your phone and wallet in a front pocket.",
        ],
      },
      {
        heading: "Is the Addis Ababa light rail worth using?",
        paragraphs: [
          "Yes, for a cheap ride across the city if you're not in a hurry. The system has two lines and 39 stations. The east-west line runs from Ayat to Torhailoch, and the north-south line from Menelik II Square to Kaliti. Trains usually run from about 6:00 to 22:00, every 10 to 20 minutes.",
          "The fleet is small. At the end of the 2025 fiscal year, 19 trains were working, so cars are packed at rush hour. Buy a ticket at the station before you board and keep it until you leave. Recent guides put fares between a few birr and about 20 birr. The operator doesn't publish its tariff online, so check the price at the kiosk.",
        ],
        links: [{ label: "Wikipedia: Addis Ababa Light Rail", url: "https://en.wikipedia.org/wiki/Addis_Ababa_Light_Rail" }],
      },
      {
        heading: "Is it safe to walk around Addis Ababa?",
        paragraphs: [
          "In daytime, in busy areas, yes. Bole, Kazanchis, Piassa and Arat Kilo are easy to explore on foot, and recent road works have widened the pavements on several main roads. The city sits at about 2,355 metres, so hills tire you faster than you'd expect for the first few days.",
          "After dark, take a car, even for short distances. UK travel advice from December 3 describes rising crime in Addis. It names Bole Medhanealem, Bole Atlas and Meskel Square among the areas where you shouldn't walk alone if you can avoid it. Bag and phone snatching happens on foot and from cars stopped at traffic lights, so keep your phone out of sight near the road and your window up in traffic.",
        ],
        links: [{ label: "Is Addis Ababa safe? What visitors need to know", url: "/guides/is-addis-ababa-safe" }, { label: "UK safety advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" }],
      },
      {
        heading: "Can I take a bajaj in Addis Ababa?",
        paragraphs: [
          "Rarely. Since 2023, the city has kept three-wheeled bajajs off its main roads. They still run on some outer neighbourhood routes, but you won't find them in Bole or the centre. Motorbike taxis aren't a normal option for visitors either. Outside Addis, in towns such as Bishoftu or Harar, bajajs are the usual way to make short trips.",
        ],
        links: [{ label: "Tankua's day trips from Addis Ababa", url: "/guides/day-trips-from-addis-ababa" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Ethiopia Driver: how to get around Addis Ababa, 2026", url: "https://ethiopiadriver.com/ethiopia/how-to-get-around-addis-ababa" },
      { label: "Ethiopia Driver: is there Uber in Ethiopia? 2026", url: "https://ethiopiadriver.com/ethiopia/does-uber-work-in-addis-ababa" },
      { label: "Bento: ride-hailing apps in Ethiopia, 2026", url: "https://www.bento.travel/ethiopia/ride-hailing" },
      { label: "Guide.et: getting around Addis", url: "https://guide.et/getting-around" },
      { label: "Shega: Yango launches in Ethiopia", url: "https://shega.co/news/international-ride-hailing-platform-yango-launches-service-in-ethiopia" },
      { label: "2merkato: Yango launches in Hawassa", url: "https://www.2merkato.com/news/transport/8913-ethiopia-yango-launches-ride-hailing-service-in-hawassa-its-first-expansion-outside-addis-ababa" },
      { label: "Capital Ethiopia: ride-hailing is how ordinary Ethiopians move, November 2026", url: "https://capitalethiopia.com/2026/11/19/ride-hailing-is-not-a-luxury-it-is-how-ordinary-ethiopians-move/" },
      { label: "Airport Transfer Portal: Addis Ababa airport transfers", url: "https://www.airporttransferportal.com/ai/airports/add" },
      { label: "Wikipedia: Transport in Addis Ababa", url: "https://en.wikipedia.org/wiki/Transport_in_Addis_Ababa" },
      { label: "Wikipedia: Addis Ababa Light Rail", url: "https://en.wikipedia.org/wiki/Addis_Ababa_Light_Rail" },
      { label: "Addis Fortune: taxi fares stay frozen while fuel costs soar, April 2026", url: "https://addisfortune.news/addis-abeba-taxi-fares-stay-frozen-while-fuel-costs-soar" },
      { label: "Addis Fortune: Addis Abeba bans three-wheeled vehicles", url: "https://addisfortune.news/addis-abeba-bans-three-wheeled-vehicles/" },
      { label: "UK FCDO: Ethiopia safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
    ],
  },
  {
    slug: "ethiopia-sim-card-esim-mobile-data",
    title: "Ethiopia SIM Cards and eSIMs: Ethio telecom vs Safaricom",
    description: "Buy a local SIM at the Bole airport counters with your passport. Visitor plans cost about US$10 a week. Which network to pick, when an eSIM makes sense, and where data doesn't work.",
    category: "Travel planning",
    location: "Ethiopia",
    image: "/images/ethio-telecom-headquarters-addis.jpg",
    imageAlt: "The Ethio telecom headquarters in Addis Ababa, with the green company logo on the roof above a busy road and taxis",
    imageCredit: {
      label: "Photo by Oliversum, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Ethio_Telecom_headquarter_in_Addis_Ababa.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 6,
    intro: "Buy a local SIM at the Ethio telecom or Safaricom counter in the Bole airport arrivals hall. Bring your passport and an unlocked phone. Visitor plans are priced in US dollars and start at about US$10 for a week with 30 GB. Pick Ethio telecom if you're leaving Addis or want to pay with telebirr.",
    sections: [
      {
        heading: "Which SIM card should I get in Ethiopia?",
        paragraphs: [
          "For most visitors, Ethio telecom. Ethiopia has two mobile networks. Ethio telecom is the state-owned operator, with the widest coverage in towns, on highways and in the countryside. Safaricom Ethiopia started service in 2022 and is strongest in Addis Ababa and the big cities. One October 2025 estimate put its coverage at about 42 percent of the population.",
          "Safaricom is a fine choice if you'll spend your whole trip in Addis, and its data is often fast there. Outside the cities, an Ethio telecom SIM is more likely to have signal. Ethio telecom is also the only way to use telebirr, the mobile money app many shops and drivers in Addis accept.",
        ],
        bullets: [
          "Leaving Addis, or want telebirr: Ethio telecom",
          "Addis only, want M-PESA: Safaricom",
          "Long trip with lots of road travel: Ethio telecom, or one SIM from each network in a dual-SIM phone",
        ],
      },
      {
        heading: "How much does a tourist SIM cost in Ethiopia?",
        paragraphs: [
          "Both networks sell visitor plans priced in US dollars. Guides published in 2026 list Ethio telecom plans from about US$10 for a week with 30 GB of data, plus call minutes, texts and a little airtime, up to about US$40 for a month. Safaricom's visitor packs run from about US$10 for 30 GB over a week to about US$40 for 120 GB over a month.",
          "The figures differ a little between sources, and operators change them, so check the price board at the counter before you pay. Ethio telecom's visitor plan includes the SIM. After the plan runs out, you can top up in birr like any local customer, with airtime cards from shops or through telebirr.",
        ],
        links: [{ label: "Ethio telecom: international visitors plan", url: "https://www.ethiotelecom.et/international-visitors-plan/" }],
      },
      {
        heading: "Where do I buy a SIM card at Bole airport?",
        paragraphs: [
          "Both operators have counters in the arrivals hall at Bole International Airport, Terminal 2, after immigration. They normally open for arriving international flights. Queues can be long when several flights land together, which happens most evenings in December and January.",
          "If you miss the counter, any Ethio telecom or Safaricom shop in town can sell you a SIM with the same passport check. Shops close in the evening and on public holidays, including Genna on January 7, so don't count on buying one that day.",
        ],
        links: [{ label: "Tankua's guide to Bole airport layovers", url: "/guides/addis-ababa-airport-layover" }],
      },
      {
        heading: "What do I need to register a SIM in Ethiopia?",
        paragraphs: [
          "Your passport. Ethiopia requires every SIM to be registered to a named person, and unregistered SIMs are switched off. Staff at the counter fill in the form, take a photo and may take a fingerprint. It usually takes a few minutes per person.",
          "Your phone must be unlocked, which means not tied to your home carrier. Check this before you fly: call your carrier, or try a friend's SIM from another network. A locked phone shows no service with an Ethiopian SIM, and the counter staff can't fix that.",
        ],
        bullets: [
          "Passport, the one you entered Ethiopia on",
          "An unlocked phone",
          "A pin or paperclip to open the SIM tray",
          "Cash in dollars or birr, or a card if the counter accepts it",
        ],
      },
      {
        heading: "Can I use an eSIM in Ethiopia?",
        paragraphs: [
          "Yes, with limits. International travel eSIM sellers such as Airalo sell Ethiopia plans you can install before you fly. They connect through Safaricom or Ethio telecom, depending on the plan. They cost several times more per gigabyte than a local visitor plan, and most give you data only, without a local phone number.",
          "That missing number matters. You need an Ethiopian number to register for telebirr, to receive the codes many Addis apps send by text, and for drivers and guides to call you. Ethio telecom issues its own eSIMs at its shops, not online. Safaricom Ethiopia has been reported to offer eSIM at some stores. If your phone supports eSIM, a travel eSIM for the first few hours plus a local SIM from the counter works well.",
        ],
      },
      {
        heading: "Should I keep my home SIM active?",
        paragraphs: [
          "Yes, if your bank sends login codes by text. A dual-SIM phone, or one with eSIM, lets you keep your home number on for texts while you use the Ethiopian SIM for data. Turn off data roaming on your home line so it doesn't run up charges in the background.",
          "Before you fly, move any two-factor login you can to an authenticator app. It works offline and doesn't care which SIM is in the phone.",
        ],
      },
      {
        heading: "Does mobile data work everywhere in Ethiopia?",
        paragraphs: [
          "No. Coverage is good in Addis Ababa and most larger towns, weaker on rural roads and in the mountains, and patchy or missing in much of the Simien and the Danakil. Download offline maps and your booking details before you leave a city.",
          "The government also cuts mobile and internet service in some regions. Since February 2, 2026, mobile and internet service has been cut in several zones of Amhara, and monitoring groups recorded outages there into October. If travel advice for the north changes, expect your phone to work only in some towns there. Tell your family how you'll check in, and agree on a time when they shouldn't worry.",
        ],
        links: [{ label: "Tankua's guide to Genna and Timket travel this season", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "What apps should I set up for Ethiopia?",
        paragraphs: [
          "Telegram is the messaging app most Ethiopians use, so install it along with WhatsApp. Many hotels, guides and tour companies take bookings and send updates on Telegram. In Addis, ride-hailing apps such as Yango, RIDE and Feres are the easiest way to get around without haggling, and signing up is simplest with your new local number.",
          "Once you have an Ethio telecom SIM, you can register for telebirr with your passport and pay at cafés, shops and for rides without carrying as much cash.",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Ethio telecom: international visitors plan", url: "https://www.ethiotelecom.et/international-visitors-plan/" },
      { label: "Ethio telecom: telebirr registration requirements", url: "https://www.ethiotelecom.et/telebirr/telebirr-registration/" },
      { label: "Traveltomtom: prepaid SIM cards in Ethiopia, 2026", url: "https://www.traveltomtom.net/destinations/africa/ethiopia/prepaid-sim-card-ethiopia" },
      { label: "eSIM.net: where to buy a prepaid SIM in Ethiopia, 2026", url: "https://www.esim.net/sim-card-guides/ethiopia-sim-card-guide" },
      { label: "Ethiopia Driver: eSIM or SIM card at Bole airport, 2026", url: "https://ethiopiadriver.com/ethiopia/how-to-get-a-sim-card-or-esim-in-ethiopia" },
      { label: "Selectra: travel eSIM offers for Ethiopia", url: "https://selectra.info/telecom/international/voyage-ethiopie" },
      { label: "Airalo: Ethiopia eSIM plans", url: "https://www.airalo.com/ethiopia-esim" },
      { label: "Wikipedia: Telecommunications in Ethiopia", url: "https://en.wikipedia.org/wiki/Telecommunications_in_Ethiopia" },
      { label: "Amhara Association of America: telecom disruptions in Amhara, 2026", url: "https://www.amharaamerica.org/post/concern-over-escalation-of-violence-in-amhara-region-and-surrounding-areas-in-ethiopia" },
      { label: "People of Internet: Ethiopia's extended blackout", url: "https://peopleofinternet.com/articles/ethiopia-s-endless-blackout-and-the-test-for-south-africa-s-.html" },
    ],
  },
  {
    slug: "money-in-ethiopia-birr-cash-cards-telebirr",
    title: "Money in Ethiopia: Birr, Cash, Cards and Telebirr for Visitors",
    description: "The birr was around 161 to 164 to the US dollar in early December 2026. Where to change money, which Addis Ababa ATMs take foreign cards, the 3,000 birr cash limit, and whether visitors can use telebirr.",
    category: "Travel planning",
    location: "Ethiopia",
    image: "/images/pexels-christian-alemu-127251395-30177512.jpg",
    imageAlt: "Towers of central Addis Ababa lit up at sunset under an orange sky",
    imageCredit: {
      label: "Photo by Christian Alemu, Pexels",
      url: "https://www.pexels.com/photo/30177512/",
      license: { label: "Pexels License", url: "https://www.pexels.com/license/" },
    },
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readingMinutes: 6,
    intro: "Bring a Visa debit card and some US dollars or euros. Change cash at a bank or licensed forex bureau and keep every receipt. Draw birr from Commercial Bank of Ethiopia, Dashen, Hibret or Zemen ATMs. Outside big hotels, expect to pay in cash or by telebirr.",
    sections: [
      {
        heading: "How much is the Ethiopian birr worth?",
        paragraphs: [
          "In the first week of December 2026, one US dollar bought between about 161 and 164 birr, depending on which rate tracker you check. That's the official rate, the one banks and licensed bureaus work from.",
          "The rate moves fast. The National Bank of Ethiopia let the birr float on 29 July 2024, and by December 2025 it was more than three times weaker than before the float. Check a live rate the day you change money, not the figure in a guidebook, this one included.",
          "Banks set their own rates now, and they don't all match. In September 2025 retail rates differed by nearly 15 birr per dollar from one institution to the next. If you're changing a large amount, ask at two places first.",
        ],
      },
      {
        heading: "Should I change money on the street?",
        paragraphs: [
          "No. The street rate is better, but not by enough to matter, and it's illegal. The Ethiopian Economics Association put the parallel rate at 187 birr per dollar at the end of September 2026, a gap of about 16 percent over the official rate.",
          "Changing money outside a bank or licensed bureau can bring a fine or detention. You also lose the receipt, and without a receipt you can't change leftover birr back when you leave.",
        ],
      },
      {
        heading: "Where can I change money in Addis Ababa?",
        paragraphs: [
          "At a bank branch, a licensed forex bureau, or the bank counters at Bole airport. Bring your passport. US dollars are the easiest currency to change, and euros come second.",
          "Keep every exchange receipt in your passport wallet. On the way out, a forex bureau can change up to USD 500 of birr back for a tourist who shows a passport, visa and air ticket. Above that, you need the bank receipt from when you changed money in.",
          "Don't change everything on day one. Birr you can't spend is hard to get rid of, and you can't take much of it home.",
        ],
      },
      {
        heading: "How much cash can I bring into Ethiopia?",
        paragraphs: [
          "Two rules matter. You can carry up to 3,000 birr in or out of the country, or 10,000 birr if you're travelling to Djibouti. Customs can seize anything over that.",
          "For foreign currency, declare anything above USD 10,000, or the same amount in another currency, when you land, and keep the declaration form. The National Bank changed several foreign exchange rules in February 2026, mostly for banks and businesses, so check the cash rules with your airline or the Ethiopian embassy before you fly.",
        ],
        links: [{ label: "Ethiopia travel requirements: visa, health and entry", url: "/guides/ethiopia-travel-requirements" }],
      },
      {
        heading: "Do ATMs in Ethiopia take foreign cards?",
        paragraphs: [
          "Many do, in Addis Ababa and the bigger towns. Commercial Bank of Ethiopia, Dashen, Hibret (the former United Bank) and Zemen run ATMs that take Visa and Mastercard debit cards. Visa works at the most machines.",
          "Each bank sets its own withdrawal limit, and the limits are low, so you may need two or three withdrawals for a week's cash. The local bank may charge a fee each time, and your own bank usually adds a foreign fee on top. Check both before you leave home, and tell your bank where you're going.",
          "Machines go offline, and ATMs outside the cities run out of cash. Use ATMs inside a bank or hotel in daylight, and carry enough birr before you leave Addis for anywhere smaller.",
        ],
      },
      {
        heading: "Can I pay by card in Ethiopia?",
        paragraphs: [
          "Only in a few places. Large hotels, travel agencies, upmarket supermarkets and some restaurants in Addis Ababa take cards. Some hotels add a surcharge for it, so ask before you hand the card over.",
          "Paying in US dollars is limited to authorised businesses: tourist hotels, licensed guest houses, tour operators, airline offices, duty-free shops and the SIM counters at the airport. Everywhere else, from taxis to cafés to markets, prices are in birr.",
        ],
      },
      {
        heading: "Can visitors use telebirr?",
        paragraphs: [
          "Yes. Telebirr is Ethio telecom's mobile money service, and a valid passport is on its list of accepted ID. You need an Ethio telecom SIM first. The visitor plans sold at Bole airport include one, and the shop registers it to your passport.",
          "Register by dialling *127# and setting a PIN, or ask at any Ethio telecom shop. Load birr at an agent, then pay by scanning a shop's QR code or sending money to a phone number. Ethio telecom caps the balance on its entry-level account, so don't load a whole trip's money at once.",
          "Telebirr is handy in Addis for ride-hailing, cafés and small shops that don't take cards. It doesn't replace cash outside the city.",
        ],
      },
      {
        heading: "How much cash should I carry for Genna and Timket?",
        paragraphs: [
          "Get your birr before the holidays. Genna on January 7 and Timket on January 19 are public holidays, so banks close, and ATMs near busy areas can empty fast.",
          "Small notes help at church gates, coffee stalls and markets. Ask for 50 and 100 birr notes when you change money, and keep a stack of them separate from the larger notes.",
        ],
        links: [
          { label: "How much a trip to Ethiopia costs in 2027", url: "/guides/ethiopia-trip-cost" },
          { label: "Genna and Timket 2027: dates and holiday travel", url: "/guides/genna-timkat-2027-holiday-travel" },
          { label: "Can you leave Addis Ababa airport during a layover?", url: "/guides/addis-ababa-airport-layover" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Xe: ETB to USD rate (December 7, 2026)", url: "https://www.xe.com/en-us/currencyconverter/convert/?Amount=1&From=ETB&To=USD" },
      { label: "Exchange Rates Now: USD to ETB (December 7, 2026)", url: "https://www.exchangeratesnow.com/exchange-rates/?from=USD&to=ETB" },
      { label: "Wikipedia: 2024 Ethiopian foreign exchange rate policy", url: "https://en.wikipedia.org/wiki/2024_Ethiopian_foreign_exchange_rate_policy" },
      { label: "Stockmarket.et: The birr got calmer, the gap got wider (EEA data, Q3 2026)", url: "https://www.stockmarket.et/the-birr-got-calmer-the-gap-got-wider-infographics/" },
      { label: "Ethiopia Driver: Cash, cards and ATMs in Ethiopia (checked September 28, 2026)", url: "https://ethiopiadriver.com/ethiopia/cash-cards-and-atms-in-ethiopia-how-to-pay-as-a-tourist" },
      { label: "Addis Standard: National Bank amends forex directive (FXD/04/2026)", url: "https://addisstandard.com/national-bank-amends-forex-directive-allowing-international-payment-cards-easing-fx-account-rules/" },
      { label: "Ethio telecom: telebirr registration requirements", url: "https://www.ethiotelecom.et/telebirr/telebirr-registration/" },
      { label: "Ethio telecom: international visitors plan", url: "https://ethiotelecom.et/international-visitors-plan" },
    ],
  },
  {
    slug: "addis-ababa-weather-december-january",
    title: "Addis Ababa Weather in December and January: Warm Days, Cold Nights",
    description: "Addis Ababa averages 23 to 24 °C by day and 7 to 9 °C at night in December and January, with rain on one to three days a month. What that means for Genna, Timket, the sun and your bag.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/addis-ababa-from-entoto-january.jpg",
    imageAlt: "Hazy view from Mount Entoto over the towers of central Addis Ababa, with dry brown hills behind, in January",
    imageCredit: {
      label: "Photo by Diego Delso, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Vista_de_Ad%C3%ADs_Abeba_desde_el_monte_Entoto,_Etiop%C3%ADa,_2024-01-19,_DD_07.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    readingMinutes: 4,
    intro: "Addis Ababa in December and January is dry and sunny. Afternoons reach about 23 to 24 °C, nights drop to about 7 to 9 °C, and it rains on one to three days a month. Pack a warm layer for the evening and real sunscreen for the day.",
    sections: [
      {
        heading: "How cold does Addis Ababa get in December and January?",
        paragraphs: [
          "Colder at night than most visitors expect. The 1991 to 2020 averages give December a high of 23.1 °C (74 °F) and a low of 7.5 °C (46 °F). January is about a degree warmer, at 23.9 °C and 8.6 °C.",
          "That's a swing of 15 degrees in one day. You'll want a T-shirt at 2 pm and a jacket after dark. The record low for both months is 0.0 °C, so a frosty dawn has happened.",
          "The city sits at 2,355 metres (7,726 ft). That height keeps the days mild and lets the nights get cold, even this close to the equator.",
        ],
      },
      {
        heading: "Does it rain in Addis Ababa in December or January?",
        paragraphs: [
          "Hardly. December averages 7.5 mm of rain on about one day. January averages 13 mm on about three. For contrast, July gets 238 mm on 27 days.",
          "The long rains run from June to mid-September, which is also the coldest stretch of the year. In December and January you can leave the umbrella at home. A light jacket covers the odd shower.",
        ],
      },
      {
        heading: "How cold is it at the Genna vigil and at Timket?",
        paragraphs: [
          "Genna services run through the night of January 6, and Timket starts at dawn on January 19. Both fall in the coldest hours of the day, so plan for the January low of about 9 °C, and colder if you stand outside a church for hours.",
          "This is what the gabi is for. It's a thick, four-layer cotton shawl, and it's warm enough for a night vigil. Wear socks you're happy to stand in, because you'll take your shoes off at the church door.",
        ],
        links: [
          { label: "What to wear for Genna and Timket", url: "/guides/what-to-wear-genna-timkat-shiro-meda" },
          { label: "Genna and Timket dates and plans for 2027", url: "/guides/genna-timkat-2027-holiday-travel" },
        ],
      },
      {
        heading: "How strong is the sun in Addis Ababa in December?",
        paragraphs: [
          "Much stronger than 23 °C suggests. December averages 288 hours of sunshine, a little over nine hours a day, and January about 267. Weather2travel puts December's maximum UV index at 11, which is in the extreme band.",
          "Mild air and an extreme UV index is how people burn on their first day. Use a high-SPF sunscreen, wear a hat, and put it on again after lunch. The air is dry too, at about 52 percent average humidity, so bring lip balm.",
        ],
      },
      {
        heading: "Will the altitude affect me in Addis Ababa?",
        paragraphs: [
          "Addis is high, but it sits just under the height where altitude illness usually starts. The CDC flags risk for travellers who aren't used to altitude and sleep at 2,450 metres or higher. The UK's TravelHealthPro says altitude illness usually occurs above 2,500 metres. Addis is at 2,355.",
          "Day trips go higher. Entoto, the ridge on the north edge of the city, rises above 3,000 metres. Walking uphill there takes more breath, so give yourself a slow first day in Addis before you hike, and drink more water than you would at home.",
        ],
        links: [{ label: "Day trips from Addis Ababa", url: "/guides/day-trips-from-addis-ababa" }],
      },
      {
        heading: "What should I pack for Addis Ababa in December and January?",
        paragraphs: ["Pack for two seasons in one day. This list covers both."],
        bullets: [
          "A fleece or sweater for every evening, and a proper jacket if you'll be out for the Genna vigil or Timket dawn.",
          "T-shirts and light layers for the afternoon.",
          "Sunscreen, a hat and sunglasses for the hours around midday.",
          "Lip balm and moisturiser for the dry air.",
          "Thick socks and shoes you can slip off at a church door.",
          "A white netela if you'll go to a service. Shiro Meda, on Entoto Road, sells them.",
        ],
      },
      {
        heading: "Is December or January a good time to visit Addis Ababa?",
        paragraphs: [
          "For weather, yes. You get dry roads, clear afternoons and long hours of sun, which suit walking the city and day trips out of it. The cost is the cold evenings, and a city full of people travelling for Genna and Timket.",
          "If you're coming for the holidays, book rooms and transport early. The holiday guide has the 2027 dates and what to plan around.",
        ],
        links: [{ label: "Best time to visit Ethiopia, month by month", url: "/guides/best-time-to-visit-ethiopia" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Wikipedia: Addis Ababa climate table, 1991-2020 (Météo Climat, Ethiopian Meteorological Institute, WMO, DWD)", url: "https://en.wikipedia.org/wiki/Addis_Ababa#Climate" },
      { label: "Weather2travel: Addis Ababa weather in December", url: "https://www.weather2travel.com/ethiopia/addis-ababa/december" },
      { label: "CDC Yellow Book: High-altitude travel and altitude illness", url: "https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/high-altitude-travel-and-altitude-illness.html" },
      { label: "TravelHealthPro: Altitude illness", url: "https://travelhealthpro.org.uk/disease/12/altitude-illness" },
    ],
  },
  {
    slug: "what-to-wear-genna-timkat-shiro-meda",
    title: "What to Wear for Genna and Timket, and Buying It at Shiro Meda",
    description: "A white netela over modest clothes is enough for Genna and Timket. What the shawls and dresses are called, what Shiro Meda charged this year, and how to spot a printed border.",
    category: "Culture",
    location: "Addis Ababa",
    image: "/images/shiro-meda-clothing-market.jpg",
    imageAlt: "Roadside stalls at Shiro Meda hung with white dresses and shawls with coloured woven borders, with mannequins out front",
    imageCredit: {
      label: "Photo by Lucy Shaw, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Shiro_Meda_clothing_market.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-12-06",
    updatedAt: "2026-12-06",
    readingMinutes: 5,
    intro: "For Genna on January 7 and Timket on January 19, wear long sleeves and long trousers or a skirt, and put a white netela over your shoulders. That's enough to blend in at a church in Addis Ababa. If you want the full outfit, buy it at Shiro Meda, the clothing market on Entoto Road, before the holiday rush.",
    sections: [
      {
        heading: "What should a visitor wear to Genna or Timket?",
        paragraphs: [
          "Wear white if you can, and cover your shoulders and knees. Most people at the services wear a netela, a thin white cotton shawl with a coloured border at each end, over their usual clothes. You can do the same.",
          "Genna services run through the night of January 6, and Timket starts at dawn on January 19. Addis is cold at those hours, so wear a warm layer under the shawl. You'll take your shoes off at the church door, so wear thick socks and shoes you can slip off in a second.",
          "Women usually cover their hair inside a church. Pulling the netela up over your head does that.",
        ],
        links: [{ label: "Timket in Addis Ababa, hour by hour", url: "/guides/timkat-addis-ababa-jan-meda" }, { label: "Genna in Addis Ababa, hour by hour", url: "/guides/genna-ethiopian-christmas-addis-ababa" }, { label: "Genna and Timket dates and plans for 2027", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "What are the clothes called?",
        paragraphs: [
          "You'll hear these five words at the market. The cloth is shemma, a handwoven cotton from the central and northern highlands.",
        ],
        bullets: [
          "Netela: a single-layer shawl. The name means single in Amharic. It's the one to buy if you buy one thing.",
          "Kuta: a two-layer white cotton cloth worn over the shoulders or head, mostly at church.",
          "Gabi: a thicker, four-layer shawl for cold weather, worn by men and women. It's warm enough for a night vigil.",
          "Habesha kemis: the long white cotton dress, often with an embroidered or woven border.",
          "Tibeb: the patterned border on a dress or shawl.",
        ],
      },
      {
        heading: "What do men wear?",
        paragraphs: [
          "The formal version is a long-sleeved shirt that reaches the knee, matching trousers, and a netela or kuta over the shoulders. You don't need it. A plain shirt with long sleeves, dark trousers, and a white netela works for any service.",
        ],
      },
      {
        heading: "How much does a habesha kemis cost at Shiro Meda?",
        paragraphs: [
          "The Reporter checked prices before Ethiopian New Year in September 2026. Adult outfits in Shiromeda Adarash, the cheaper section, cost 5,000 to 7,000 birr. An outfit that sold for 5,000 birr a year earlier was 6,000 to 7,000.",
          "Dresses made from \"China thread\", an imported synthetic, started around 6,000 birr. Dresses in menen, a traditional cotton, were up to 14,000 birr outside the Adarash, from 8,000 the year before. A made-to-measure dress at a boutique in Bole Medhanialem started at 45,000 birr.",
          "Prices usually rise in the weeks before a holiday. We found no reliable price for a netela on its own, so ask at three stalls before you pay.",
        ],
      },
      {
        heading: "How can I tell handwoven from machine-made?",
        paragraphs: [
          "Look at the border first. Factory copies often have the tibeb printed onto polyester. A woven or hand-sewn border shows its threads on the back, and a printed one doesn't.",
          "Then ask what the cloth is. Menen and the other cotton names mean traditional cloth. China thread means synthetic. Neither is wrong, but the price should match what you're getting.",
          "Handwoven costs more for a reason. AFP reported in 2025 that the simplest dress takes a week to weave, and an embroidered one about two. Machine-made dresses imported from China have taken work from Addis weavers.",
        ],
      },
      {
        heading: "When should I go to Shiro Meda?",
        paragraphs: [
          "Go on a weekday morning in December. The stalls line Entoto Road in the north of the city, and the market gets busier as Genna gets closer. If you leave it until the first week of January, expect crowds and less room to bargain.",
          "Pair it with Entoto. The church of Entoto Maryam and the park sit on the hill above the market, so you can do both in half a day. Carry cash, and allow time for a skirt or sleeve to be shortened.",
        ],
        links: [
          { label: "Tankua's Entoto and Shiro Meda outing", url: "/weekend/outings/entoto-and-shiro-meda" },
          { label: "Day trips from Addis Ababa", url: "/guides/day-trips-from-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "The Reporter: Enkutatash markets and Shiromeda prices (September 12, 2026)", url: "https://www.thereporterethiopia.com/52725/" },
      { label: "AFP via Legit.ng: Ethiopia's weavers struggle to keep garment tradition alive (October 15, 2025)", url: "https://www.legit.ng/business-economy/economy/1678654-ethiopias-weavers-struggle-garment-tradition-alive/" },
      { label: "The Reporter: Habesha kemis, the age-old holiday attire (2019)", url: "https://www.thereporterethiopia.com/8619/" },
      { label: "Wikipedia: Clothing in Ethiopia", url: "https://en.wikipedia.org/wiki/Clothing_in_Ethiopia" },
      { label: "Wild Junket: Timket in Ethiopia", url: "https://www.wildjunket.com/timkat-in-ethiopia/" },
    ],
  },
  {
    slug: "december-25-christmas-addis-ababa",
    title: "December 25 in Addis Ababa: Christmas Before Genna",
    description: "December 25 isn't a public holiday in Ethiopia. Where to find an English service in Addis Ababa, what to ask about hotel dinners, and how New Year's Eve works.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/nativity-catholic-cathedral-addis.jpg",
    imageAlt: "Brick and stone front of the Nativity Catholic Cathedral in Addis Ababa, with a statue of Mary above the door",
    imageCredit: {
      label: "Photo by A.Savin, Wikipedia, resized",
      url: "https://commons.wikimedia.org/wiki/File:ET_Addis_asv2018-01_img33_Nativity_Catholic_Cathedral.jpg",
      license: { label: "Free Art License", url: "https://artlibre.org/licence/lal/en/" },
    },
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    readingMinutes: 4,
    intro: "December 25 isn't a public holiday in Ethiopia. It falls on a Friday this year, 13 days before Genna, the Ethiopian Christmas on January 7. If you want a church service or a Christmas dinner that day, arrange it now.",
    sections: [
      {
        heading: "Is December 25 a holiday in Ethiopia?",
        paragraphs: [
          "No. The public holiday is Genna, on Thursday, January 7, 2027. On the Ethiopian calendar, December 25 is Tahsas 16, 2019.",
          "Expect a working Friday, with exceptions. Some embassies close: Norway's lists both December 25 and January 1, plus Genna and Timket. If you need a consulate that week, check its own calendar before you go.",
        ],
        links: [{ label: "How the Ethiopian calendar works", url: "/guides/ethiopian-calendar-and-time-guide" }],
      },
      {
        heading: "Where can I go to church in English?",
        paragraphs: [
          "Three places to ask are below. The times are for ordinary Sundays. None of the pages we read had a Christmas schedule, so call before you plan around one.",
        ],
        bullets: [
          "International Evangelical Church: Roosevelt Street in Sarbet, opposite King's Hotel. English at 9:00 and 11:30 a.m.",
          "Cathedral of the Nativity, Catholic, pictured above: a Mass directory lists English at 11:00 a.m. and Holy Savior at 10:00 a.m.",
          "St Matthew's, Anglican: in Addis since 1924 and at its present site since 1955. We couldn't confirm its service times.",
        ],
      },
      {
        heading: "Do Ethiopian Catholics celebrate on December 25?",
        paragraphs: [
          "Don't assume so. The archbishop of Addis Ababa, Cardinal Berhaneyesus, was reported marking Christmas on January 7 in 2022. A parish may still hold an English Mass on December 24 or 25. Ask for the date as well as the time.",
        ],
      },
      {
        heading: "Where do I find Christmas dinner?",
        paragraphs: [
          "Try the international hotels first. Ramada Addis on Africa Avenue advertises a Christmas Eve Brazilian barbecue at Fogo no Chão, though its page gives no year. The number listed is +251 116 393 939. We found no other 2026 menu we could confirm.",
          "Before you pay a deposit, ask whether tax and service are in the price. Ask whether the dinner is on the 24th or the 25th too. If you're booking a room, ask whether a gala dinner is a compulsory extra.",
          "The Orthodox fast runs until January 6, so a colleague you invite may not eat the roast. Check that the kitchen has a fasting plate.",
        ],
        links: [{ label: "What to order during the fast", url: "/guides/ethiopian-fasting-food-before-genna" }],
      },
      {
        heading: "What should I do with the day?",
        paragraphs: [
          "Be outside. December is the driest month at Bole, with about 5 mm of rain. Afternoons average 22°C and nights drop to 9°C, so bring a jacket for a late service.",
          "Walk in Gullele Botanic Garden, or go to the Adwa museum and have coffee in Piassa. Neither place's December 25 hours were published where we looked. Ring ahead.",
        ],
        links: [
          { label: "A morning in Gullele Botanic Garden", url: "/weekend/outings/gullele-botanic-garden" },
          { label: "Adwa history and old Piassa", url: "/weekend/outings/adwa-and-old-piassa" },
        ],
      },
      {
        heading: "Is New Year's Eve a big night in Addis?",
        paragraphs: [
          "Ethiopia had its New Year in September. December 31 is Tahsas 22, and January 1 isn't on the 2027 public holiday list we checked. Hotels and promoters sell parties anyway.",
          "If someone says the party starts at 2 in the evening, they may mean 8 p.m. Local time counts from 6, so ask which clock they're using. Confirm the venue with the organizer before you send money.",
          "Book your ride home before dinner. UK advice on December 3 describes fuel shortages across Ethiopia and rising crime in Addis. It names Bole Medhanealem, Bole Atlas, and Meskel Square among the areas where you shouldn't go alone if you can avoid it. It also tells travelers to stay away from large gatherings.",
        ],
        links: [{ label: "New Year's Eve in Addis Ababa: parties and tickets", url: "/guides/new-years-eve-addis-ababa" }, { label: "UK safety advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" }],
      },
      {
        heading: "Should I stay for Genna?",
        paragraphs: [
          "Yes, if your dates can move. The main services are on the night of January 6. The weeks before have their own shopping. At last season's bazaar in the Addis Ababa Exhibition Center, a small table tree cost about 2,000 birr and a large imported one up to 110,000.",
        ],
        links: [{ label: "Genna in Addis Ababa, hour by hour", url: "/guides/genna-ethiopian-christmas-addis-ababa" }, { label: "Genna and Timket plans for 2027", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "timeanddate.com: Ethiopian holidays in 2026", url: "https://www.timeanddate.com/holidays/ethiopia/2026" },
      { label: "Office Holidays: Ethiopian holidays in 2027", url: "https://www.officeholidays.com/countries/ethiopia/2027" },
      { label: "Norwegian Embassy: closing days", url: "https://www.norway.no/en/ethiopia/norway-ethiopia/about-embassy/2027/" },
      { label: "International Evangelical Church: locations and services", url: "https://iecinaddis.org/locations/" },
      { label: "Sunday Masses in Ethiopia", url: "https://weekdaymasses.org.uk/en/day/U/area/ethiopia" },
      { label: "Intercontinental Church Society: St Matthew's", url: "https://www.ics-uk.org/ethiopia/addis-ababa" },
      { label: "Catholic Sun: Ethiopia marks Christmas, January 2022", url: "https://www.catholicsun.org/?p=365591" },
      { label: "Ramada by Wyndham Addis", url: "https://www.ramadaaddis.com/" },
      { label: "WeatherSpark: Bole International Airport", url: "https://weatherspark.com/y/148744/Average-Weather-at-Addis-Ababa-Bole-International-Airport-Ethiopia-Year-Round" },
      { label: "UK FCDO: Ethiopia safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "Abyssinian Times: Addis prepares for Genna 2026", url: "https://abyssiniantimes.com/en/article/this-year-feels-different-addis-ababa-s-christmas-bazaar-glows-with-festive-cheer-and-rising-prices-1767267339539" },
    ],
  },
  {
    slug: "ethiopian-fasting-food-before-genna",
    title: "Fasting Food in Addis Ababa: What to Eat Before Genna",
    description: "Ethiopia's Advent fast runs until January 6, 2027. What people give up, what to order, why butter and fish cause confusion, and how to be a good guest.",
    category: "Food & drink",
    location: "Addis Ababa",
    image: "/images/ethiopian-fasting-platter.jpg",
    imageAlt: "Yellow pea stew, greens, beetroot, potatoes, and carrots on injera, served on a metal tray",
    imageCredit: {
      label: "Photo by Rod Waddington, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Injera,_Fasting_Food,_Ethiopia_(11286899826).jpg",
      license: { label: "CC BY-SA 2.0", url: "https://creativecommons.org/licenses/by-sa/2.0/" },
    },
    publishedAt: "2026-12-02",
    updatedAt: "2026-12-02",
    readingMinutes: 4,
    intro: "Until January 6, ask for yetsom beyaynetu: a fasting platter of lentils, peas, greens, and vegetables on injera. The dishes are meant to contain no meat, eggs, or dairy. Ask about butter, and say so if you don't eat fish.",
    sections: [
      {
        heading: "When does the fast before Genna end?",
        paragraphs: [
          "It ends on Wednesday, January 6, 2027. Genna is the next day. The fast began on November 24, which is Hidar 15 in the Ethiopian calendar. Its name, Tsome Nebiyat, means the Fast of the Prophets.",
          "You'll see it called a 40-day, 43-day, or 44-day fast. Counting every day from Hidar 15 through Tahsas 28 gives 44. Many people say 40.",
          "Some people also eat and drink nothing until 3 p.m. Others drop animal products and keep normal mealtimes. Ask before you arrange to eat together.",
        ],
        links: [{ label: "Genna and Timket dates for 2027", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "What should I order?",
        paragraphs: [
          "Start with the platter. Beyaynetu means a bit of every type, and yetsom marks the fasting version. What lands on it depends on the kitchen. If you want one dish, order shiro, which is chickpea flour cooked with onion, garlic, ginger, and spice.",
        ],
        bullets: [
          "Misir wot: red lentils with berbere, the hot one",
          "Kik alicha: yellow split peas, mild",
          "Gomen: collard greens with garlic",
          "Timatim salata: tomato, onion, and green chili with lime",
          "Timatim fitfit: torn injera soaked with tomato, lemon, and berbere",
        ],
        links: [{ label: "Full guide to Ethiopian dishes", url: "/guides/ethiopian-food-guide" }],
      },
      {
        heading: "Is fasting food vegan?",
        paragraphs: [
          "Usually, with three things to check: butter, fish, and honey.",
          "Butter is the common one. Outside the fast, cooks may enrich shiro with niter kibbeh, a spiced clarified butter. Ask for yetsom shiro, then ask whether there is kibbeh in it.",
          "Fish is where people disagree. One Catholic missionary account says Patriarch Paulos ruled in 1993 that fish breaks the fast. Some travelers have been told it's allowed, and NPR found traditions that differ. Honey may be treated as fasting food too. If you have an allergy, name the ingredient. The word fasting won't cover a shared pan.",
        ],
      },
      {
        heading: "Where can I eat it in Addis Ababa?",
        paragraphs: [
          "Start with the Ethiopian restaurant nearest your hotel and ask for the fasting menu. Crossing town for it is rarely worth the traffic.",
          "Two places have a record of it. The Itegue Taitu Hotel in Piassa has run a vegan lunch buffet, but the listing we found was last updated in 2020. Azmera Shiro 22 has a fasting section on its menu, according to a 2023 review. We haven't confirmed either one this season. Call first.",
        ],
        links: [{ label: "Piassa coffee and a Merkato shop", url: "/weekend/outings/piassa-coffee-and-merkato" }],
      },
      {
        heading: "What if my host is fasting?",
        paragraphs: [
          "A host who is fasting may still put meat in front of you and take none. You can say you'd be happy with the fasting food. Then leave it there.",
          "Don't bring butter cookies, cheese, or milk chocolate. Coffee beans work. If your host waits until 3 p.m., a lunch invitation puts them in an awkward spot, so suggest something later.",
          "On Genna the menu changes. The holiday dish is doro wot, a chicken stew with boiled eggs. Tradition has the bird cut into exactly 12 pieces. It comes after six weeks of lentils.",
        ],
      },
    ],
    relatedTourQuery: "food",
    sources: [
      { label: "Mahibere Kidusan: The Fast of the Prophets", url: "https://eotcmk.org/e/the-fast-of-the-prophets-tsome-nebiyat/" },
      { label: "Comboni Missionaries: Christmas in Ethiopia, including the fish ruling", url: "https://www.comboni.org/contenuti/110154" },
      { label: "NPR via GBH: A 40-day vegan fast, then a January feast", url: "https://www.wgbh.org/news/2015-01-06/a-40-day-vegan-fast-then-at-last-a-january-christmas-feast" },
      { label: "Migrationology: Ethiopian vegetarian food", url: "https://migrationology.com/ethiopian-vegetarian-vegan-food" },
      { label: "Mind of a Hitchhiker: 30 days as a vegetarian in Ethiopia", url: "https://mindofahitchhiker.com/ethiopian-food-and-drink-i-scarfed-down-as-a-vegetarian/" },
      { label: "HappyCow: Itegue Taitu Hotel", url: "https://www.happycow.net/reviews/itegue-taitu-hotel-addis-ababa-67103" },
      { label: "HappyCow: Azmera Shiro 22", url: "https://www.happycow.net/reviews/azmera-shiro-22-addis-ababa-349964" },
    ],
  },
  {
    slug: "day-trips-from-addis-ababa",
    title: "Day Trips from Addis Ababa: Where You Can Go Right Now",
    description: "Crater lakes at Bishoftu, a rock-hewn church and the Tiya stelae, and Wenchi crater lake, with drive times, routes, and the trips current travel advice rules out.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/tiya-stelae-carved-swords.jpg",
    imageAlt: "A standing stone at Tiya carved with a sword and symbols, with more stelae in the grass behind it",
    imageCredit: {
      label: "Photo by Richard Mortel, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Tiya_Stelae_Field,_ca._1300_(6)_(28507379574).jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-12-01",
    updatedAt: "2026-12-28",
    readingMinutes: 8,
    intro: "With Lalibela and Gondar off the map this season, more visitors are spending their whole trip in Addis Ababa. You can still get out of the city. Within a few hours' drive there are crater lakes, a church cut into the rock, a field of carved standing stones, and a crater lake with a monastery on an island. This guide covers the day trips that current travel advice allows, how long each one takes, and which popular trips to skip for now.",
    advisory: {
      checkedAt: "2026-12-01",
      text: "The UK advises against all travel to parts of North Shewa and West Shewa zones in Oromia, including the A3 road through North Shewa that leads to Debre Libanos. It advises against all but essential travel to most of East Shewa away from the expressway, and to the Addis Ababa to Ambo road. The trips in this guide avoid those areas. Advice can change quickly, so check it again the day before you go.",
      links: [
        { label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
        { label: "Holiday travel update for 2026-27", url: "/guides/genna-timkat-2027-holiday-travel" },
      ],
    },
    sections: [
      {
        heading: "Which day trips from Addis Ababa are possible right now?",
        paragraphs: [
          "Four trips work well this season. Each one either stays in the city or uses roads that current UK advice doesn't warn against. They're listed from the shortest to the longest.",
          "Distances below are approximate. Travel times depend heavily on traffic leaving Addis, which can add an hour on a weekday morning. Plan to be back before dark, because the UK advises against driving outside Addis at night.",
        ],
        bullets: [
          "Entoto, on the city's northern edge: half a day",
          "Bishoftu crater lakes, about 45 km south-east: half a day to a full day",
          "Melka Kunture, Adadi Mariam, and Tiya, about 90 km south-west: a full day",
          "Wenchi crater lake, about 155 km west: a long full day, or an overnight",
        ],
      },
      {
        heading: "Entoto: views and history without leaving the city",
        paragraphs: [
          "The Entoto hills rise above the north of Addis to more than 3,000 meters. Menelik II held court at Entoto before he founded Addis Ababa below it, and in 1889 he was crowned emperor at the church of Entoto Maryam. The church and its small museum are still there, along with Entoto Park's walking trails, cafes, and views back over the city.",
          "Go in the morning, when the air is clearest. It's colder up there than in the city, so bring a layer. On the way back down, stop in Shiro Meda, where weavers and shops sell handwoven scarves and traditional cotton clothing.",
          "In February 2026 the US embassy warned of groups robbing walkers in Entoto Park with knives and rocks, so go with a guide or a group and keep to the busy paths.",
        ],
        links: [{ label: "Is Addis Ababa safe? What visitors need to know", url: "/guides/is-addis-ababa-safe" }, { label: "Tankua's Entoto and Shiro Meda outing", url: "/weekend/outings/entoto-and-shiro-meda" }],
      },
      {
        heading: "Bishoftu: crater lakes on the expressway",
        paragraphs: [
          "Bishoftu, also called Debre Zeyit, is the easiest trip out of Addis. It takes about an hour on the Addis Ababa to Adama expressway, and the town is ringed by volcanic crater lakes, including Hora, Bishoftu, Kuriftu, and Babogaya. Lakeside resorts and restaurants serve lunch with a view, and you can walk parts of the crater rims.",
          "UK advice covers most of East Shewa zone, but it makes an exception for the expressway and the area within 10 km of it between Addis and Bishoftu. The lakes are inside that exception. Stay in the Bishoftu area rather than continuing to places off the expressway such as Sodere.",
          "Bishoftu also works as an overnight trip if you'd like a slower pace and a lakeside breakfast.",
        ],
        links: [{ label: "Bishoftu day trip: lakes, costs and how to get there", url: "/guides/bishoftu-day-trip-from-addis-ababa" }, { label: "Tankua's Bishoftu lakes overnight", url: "/weekend/outings/bishoftu-lakes-overnight" }],
      },
      {
        heading: "Melka Kunture, Adadi Mariam, and Tiya: one day, three eras",
        paragraphs: [
          "This loop south-west of Addis is the best single day trip for history. Most drivers do it as one route and return by late afternoon.",
          "Melka Kunture, about an hour from Addis on the Awash River, is a prehistoric site where archaeologists have found stone tools and fossils going back more than a million years. A small open-air museum shows finds where they were excavated.",
          "Adadi Mariam sits about 12 km off the main road. It's a church carved down into the rock, like the churches of Lalibela but much smaller. Local tradition links it to King Lalibela's time, and it's often dated to the 12th or 13th century. If you planned to see Lalibela this year, this is the closest you can get. It's an active church, so cover your shoulders and knees, take your shoes off when asked, and ask before photographing people.",
          "Tiya, about 30 km further south, is a UNESCO World Heritage Site. Its standing stones mark an old burial ground, and 32 of them are carved with symbols, most noticeably swords. They were probably raised between the 10th and 15th centuries, and researchers still debate who raised them. A local guide at the site will show you the most detailed carvings.",
        ],
        bullets: [
          "Leave Addis by 8 a.m. to finish in daylight.",
          "Visit Adadi Mariam and Tiya first, then stop at Melka Kunture on the way back.",
          "Carry cash for entrance fees and site guides.",
          "Bring water and snacks. Places to eat along the route are simple.",
        ],
      },
      {
        heading: "Wenchi crater lake: a long day in the highlands",
        paragraphs: [
          "Wenchi is a crater lake high in the hills west of Addis, about 155 km away. You walk or ride a horse down the crater wall, then take a boat across the lake to a small island monastery. It's the longest trip in this guide.",
          "Wenchi lies between Ambo and Woliso. Take the Woliso route. UK advice currently warns against all but essential travel on the Addis Ababa to Ambo road, so avoid going via Ambo.",
          "Expect about three and a half hours each way. Leave very early, or stay overnight near Woliso and visit Wenchi the next morning. It's cold and damp at the rim, so bring a warm layer and shoes with grip.",
        ],
      },
      {
        heading: "Which popular day trips should I skip for now?",
        paragraphs: [
          "Some trips that guidebooks recommend from Addis go into areas the UK currently advises against.",
        ],
        bullets: [
          "Debre Libanos monastery and the Portuguese Bridge: reached by the A3 road, and the UK advises against all travel on it in North Shewa",
          "Ambo and the Addis Ababa to Ambo road: all but essential travel only",
          "Sodere hot springs and East Shewa away from the expressway: all but essential travel only",
          "Lakes Ziway and Langano: the main road south is excepted, but the lakesides fall in zones covered by the advice, and they're too far for a comfortable day trip",
        ],
      },
      {
        heading: "How do I get there?",
        paragraphs: [
          "Hiring a car with a driver is the most practical choice. Public minibuses run to Bishoftu, but the other sites need your own transport, and a driver who knows the roads can plan around checkpoints and fuel queues. Agree the full route, timings, and price before you set off.",
          "Fuel is in short supply this season. Ask your driver or provider how they're handling it, and expect queues at petrol stations. Leave time in your plan for delays.",
          "Check the travel advice again the day before you go. Your driver will often know about local problems before the official advice does. If they suggest changing the plan, listen.",
        ],
        links: [
          { label: "Tankua's Addis Ababa city guide", url: "/guides/best-things-to-do-addis-ababa" },
          { label: "Weekend plans around Addis", url: "/weekend" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    showRelatedDepartures: true,
    sources: [
      { label: "UK FCDO - Ethiopia warnings and insurance (updated November 30, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      { label: "Lonely Planet - Adadi Mariam", url: "https://www.lonelyplanet.com/pois/1423609" },
      { label: "Lonely Planet - Tiya Stelae Field", url: "https://www.lonelyplanet.com/pois/1423613" },
      { label: "Wikipedia - Wonchi (volcano)", url: "https://en.wikipedia.org/wiki/Wonchi_(volcano)" },
      { label: "Wikipedia - Tiya (archaeological site)", url: "https://en.wikipedia.org/wiki/Tiya_(archaeological_site)" },
      { label: "Wikipedia - Menelik II", url: "https://en.wikipedia.org/wiki/Menelik_II" },
    ],
  },
  {
    slug: "genna-timkat-2027-holiday-travel",
    title: "Genna and Timket 2027: Planning Holiday Travel While the North Is Off Limits",
    description: "Dates for the fast, Genna, and Timket in 2026-27, what current travel advice means for Lalibela and Gondar, and how to spend the holidays in Addis Ababa instead.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/ethiopian-timkat-addis-ababa.jpg",
    imageAlt: "Orthodox priests hold an icon of Saint Mary beneath ceremonial umbrellas during Timket in Addis Ababa",
    imageCredit: {
      label: "Photo by Jean Rebiffé, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Celebrating_Timkat_in_Ethiopia.jpg",
      license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    },
    publishedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    readingMinutes: 8,
    intro: "December and January are when most people travel to Ethiopia, and when many in the diaspora come home. This year the usual plan of Christmas in Lalibela and Timket in Gondar doesn't work. The UK and Irish governments advise against all travel to Amhara, the region that includes both towns. The holidays are still worth the trip. This guide covers the dates, what has changed in the north, and how to spend Genna and Timket in Addis Ababa.",
    sections: [
      {
        heading: "What are the holiday dates this season?",
        paragraphs: [
          "The Advent fast, Tsome Nebiyat, began on November 24, 2026 and runs until Genna eve. Ethiopian Christmas, Genna, falls on Thursday, January 7, 2027, and the main services take place through the night of January 6. Ketera, the eve of Timket, is Monday, January 18. Timket itself is Tuesday, January 19.",
          "These dates follow the Ethiopian Orthodox calendar. In some years Genna and Timket move by a day. They don't move for 2026-27, but confirm with your hotel or a local church before you book a flight around a single service. If the calendar conversion is new to you, our calendar guide explains it.",
        ],
        bullets: [
          "Advent fast: November 24, 2026 to January 6, 2027",
          "Kulubi Gabriel pilgrimage: December 28 (Tahsas 19)",
          "Genna eve services: night of January 6",
          "Genna, a public holiday: Thursday, January 7",
          "Ketera processions: Monday, January 18, from early afternoon",
          "Timket: Tuesday, January 19, starting at dawn",
        ],
        links: [{ label: "Tankua's Ethiopian calendar guide", url: "/guides/ethiopian-calendar-and-time-guide" }],
      },
      {
        heading: "Can I still go to Lalibela or Gondar for the holidays?",
        paragraphs: [
          "Current advice says no. The UK Foreign Office advises against all travel to the whole of Amhara region, which includes Lalibela, Gondar, and Bahir Dar. It also advises against all travel to Tigray. That advice was last updated on November 23, 2026. Ireland's advice from November 12 is the same and describes fighting in and around Gondar, Bahir Dar, and Lalibela. The US lists Amhara at its highest level, Do Not Travel.",
          "Flights are also affected. Lalibela flights were reported suspended in late September after fighting near the town, and no restart date has been announced. The government suspended flights to all airports in Tigray on September 23. Some reports say Gondar and Bahir Dar flights are still running. A flight that operates doesn't make a destination safe, and the UK warns that northern flights can be cancelled at short notice.",
          "Check your insurance before you buy anything. Many policies don't cover travel to areas your government advises against, and that can include medical evacuation. If you booked a northern festival trip months ago, ask your operator now about moving it to Addis or postponing. Waiting until January leaves you fewer options.",
        ],
        links: [
          { label: "UK travel advice: warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
          { label: "Irish travel advice for Ethiopia", url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/ethiopia/" },
        ],
      },
      {
        heading: "What changes during the Advent fast?",
        paragraphs: [
          "Orthodox Christians who keep the fast don't eat meat, dairy, or eggs until Genna. You'll still find meat in restaurants, but fasting dishes take up more of the menu, and a fasting combination platter is easy to order almost anywhere. If you're vegan, this is the easiest time of year to eat in Ethiopia.",
          "If someone hosts you during the fast, they may serve you a meat dish and not eat any themselves. Don't press them to join you. In the last days before Genna, markets fill with people buying chickens, sheep, butter, and spices for the holiday meal, and prices go up. If you're cooking for a family gathering, shop early.",
        ],
        links: [{ label: "Tankua's guide to fasting food and ordering", url: "/guides/ethiopian-food-guide" }],
      },
      {
        heading: "How do I spend Genna in Addis Ababa?",
        paragraphs: [
          "The main service is the overnight vigil on January 6. In recent years, large crowds have gathered at Bole Medhane Alem, Bole Debre Salem, and Meskel Square. Many worshippers wear white, often with a netela, the thin cotton shawl. Services run late into the night and often finish in the early hours of January 7.",
          "You don't have to go to the biggest church. A neighborhood church with a friend or a guide who attends it is often a better first visit, and it's easier to leave when you're tired. Stand at the back or edge, keep your phone put away during prayer, and follow what the people around you do.",
          "On January 7, families break the fast together, usually with doro wot. Banks, government offices, and many businesses close for the day. Withdraw cash, confirm restaurant hours, and arrange transport before the holiday.",
        ],
        bullets: [
          "Wear modest clothing, with something warm for the night air",
          "Carry very little: a phone, some cash, and your hotel's address",
          "Agree on a meeting point in case you're separated in the crowd",
          "Book your ride back before you go, not at midnight",
        ],
        links: [{ label: "Genna in Addis Ababa, hour by hour", url: "/guides/genna-ethiopian-christmas-addis-ababa" }],
      },
      {
        heading: "How do I see Timket in Addis Ababa?",
        paragraphs: [
          "Timket is the easier festival to watch as a visitor because most of it happens outdoors. On Ketera, January 18, each church's tabot is carried through the streets from early afternoon. Priests walk under embroidered umbrellas while people sing, drum, and dance alongside them. In Addis, many processions go to Jan Meda, which has hosted Timket for more than a century. The tabots stay there overnight.",
          "Before dawn on January 19, the clergy bless the water and sprinkle the crowd. The tabots are carried back to their churches later that morning. Some parishes return their tabot a day later, so you may still see processions on January 20.",
          "You don't have to be at Jan Meda to see Timket. Every parish holds a procession, so the street outside your hotel may be the best spot you'll find. Jan Meda gets very crowded on the main morning and pickpocketing is common there. If you go, arrive early, stay near the edge, and don't step into the path of a procession or a tabot.",
        ],
        links: [
          { label: "Timket in Addis Ababa, hour by hour", url: "/guides/timkat-addis-ababa-jan-meda" },
          { label: "UNESCO: Ethiopian Epiphany", url: "https://ich.unesco.org/en/RL/ethiopian-epiphany-01491" },
          { label: "Tankua's festivals guide", url: "/guides/ethiopian-festivals-travel-guide" },
        ],
      },
      {
        heading: "Is it safe to join the holiday crowds?",
        paragraphs: [
          "The UK names Genna and Timket as days with large crowds and advises visitors to avoid large gatherings. It also warns that attacks can happen at religious events and public holidays. That doesn't mean you have to stay in your hotel, but it is a good reason to keep your plans modest.",
          "A small church instead of the biggest venue, a spot on the edge of a procession, and a known way home lower your risk without making you miss the holiday. Avoid demonstrations, follow police directions, and leave if a crowd starts to push.",
        ],
        links: [{ label: "UK travel advice: safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" }],
      },
      {
        heading: "What about the Kulubi Gabriel pilgrimage on December 28?",
        paragraphs: [
          "Tens of thousands of pilgrims walk up the hill to St. Gabriel's church at Kulubi, about 70 kilometres from Dire Dawa, every December 28. People in Addis will ask whether you're going. The usual road east crosses parts of Oromia that the UK advises against except for essential travel. In 2023, at least eight people were killed and others abducted when pilgrims were attacked on their way back near Metehara.",
          "If you want to go east, fly to Dire Dawa, check the current advice for East Hararghe, and only travel with someone who knows the area and is following the local news. Harar is a good add-on for the same flight.",
        ],
        links: [{ label: "Tankua's two-day Harar guide", url: "/guides/harar-travel-guide" }],
      },
      {
        heading: "What else should I plan for this season?",
        paragraphs: [
          "Book flights and hotels now. Diaspora visitors fill flights into Addis through December and early January, and good hotels near Bole sell out around Genna. The UK reports increased security checks at Bole, so leave extra time at the airport.",
          "Fuel is in short supply across the country, and queues at petrol stations can be long. Ask your hotel or tour provider how they're handling it, and keep a buffer around airport transfers. Outside Addis, the UK advises against driving after dark. Plan any day trips to finish in daylight.",
          "Outside the north, look up the advice for the specific zone you want to visit, not just the region. It varies within Oromia and the south. For a long trip, flying is usually a better choice than a long road journey this season.",
        ],
        links: [
          { label: "Tankua's Ethiopia entry requirements", url: "/guides/ethiopia-travel-requirements" },
          { label: "Tankua's Addis Ababa city guide", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "UK FCDO - Ethiopia warnings and insurance (updated November 23, 2026)", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      { label: "UK FCDO - Ethiopia safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "Irish Department of Foreign Affairs - Ethiopia travel advice", url: "https://www.ireland.ie/en/dfa/overseas-travel/advice/ethiopia/" },
      { label: "US Department of State - Ethiopia travel advisory", url: "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/ethiopia-travel-advisory.html" },
      { label: "Ethiopia Driver - Lalibela access and flight status (October 2026)", url: "https://ethiopiadriver.com/ethiopia/can-you-visit-lalibela-right-now" },
      { label: "UNESCO - Ethiopian Epiphany", url: "https://ich.unesco.org/en/RL/ethiopian-epiphany-01491" },
      { label: "Africanews - Christmas Eve in Addis Ababa, January 2026", url: "https://www.africanews.com/2026/01/07/ethiopias-orthodox-christians-celebrate-christmas-eve-in-addis-ababa/" },
      { label: "ENA - Ketera celebrated ahead of Timket", url: "https://www.ena.et/web/eng/w/eng_8142622" },
      { label: "AllAfrica - Attack on pilgrims returning from Kulubi, January 2024", url: "https://allafrica.com/stories/202401020391.html" },
    ],
  },
  {
    slug: "addis-ababa-airport-layover",
    title: "Can you leave Addis Ababa airport during a layover?",
    description: "Yes, if you meet Ethiopia's entry rules and have time to get back. Check your visa, baggage, and Ethiopian Airlines hotel options before you leave.",
    category: "Travel planning",
    location: "Addis Ababa",
    image: "/images/addis-ababa-bole-airport-terminal-2.jpg",
    imageAlt: "The glass exterior of Terminal 2 at Addis Ababa Bole International Airport",
    imageCredit: { label: "Photo by CAPTAIN RAJU, Wikimedia Commons (CC0)", url: "https://commons.wikimedia.org/wiki/File:Addis_Ababa_Bole_International_Airport_in_2024.01.jpg" },
    publishedAt: "2026-11-24",
    updatedAt: "2026-11-24",
    readingMinutes: 4,
    intro: "Yes. You can leave Addis Ababa Bole International Airport (ADD) during a layover if you meet Ethiopia's entry rules and can return before your airline's reporting time. Before you plan a stop, find out where you need to collect your bag.",
    sections: [
      {
        heading: "Do I need a visa for an Addis Ababa layover?",
        paragraphs: [
          "If you can stay in the international transfer area for your onward international flight, you can transit without an Ethiopian visa. Follow the transfer signs and ask at the transit desk if you need an onward boarding pass.",
          "If you want to go into Addis Ababa, you'll cross Ethiopian immigration. Check the rules for the passport you're traveling on. Depending on your eligibility, you may be able to use an approved tourist eVisa, get a visa on arrival, or enter under an exemption or transit arrangement.",
          "For a tourist eVisa, use the Ethiopian government's portal. The government asks for at least six months of passport validity from your intended entry date. Save the approved visa offline before you fly.",
        ],
        links: [
          { label: "Ethiopian Embassy visa guidance", url: "https://consular.ethiopianembassy.org/service-details_visa" },
          { label: "Official Ethiopian tourist eVisa", url: "https://www.evisa.gov.et/information/tourist" },
          { label: "Visa-on-arrival eligibility", url: "https://www.evisa.gov.et/information/touristOnArrivalVisa" },
        ],
      },
      {
        heading: "Where do I collect my checked bag?",
        paragraphs: [
          "At your first check-in, show the agent your onward flight and ask where you'll next see your bag. If you booked separate tickets and the agent says you must collect and recheck it in Addis, check that you can enter Ethiopia before you fly.",
          "Flying on to a city in Ethiopia? Ethiopian Airlines says to collect your checked bag and clear customs in Addis. That applies even if the bag tag shows your final airport. Drop the bag at domestic check-in after customs.",
        ],
        links: [{ label: "Ethiopian Airlines customs and baggage guidance", url: "https://www.ethiopianairlines.com/et/travel-update" }],
      },
      {
        heading: "Will Ethiopian Airlines give me a layover hotel?",
        paragraphs: [
          "Ethiopian Airlines lists a hotel benefit for qualifying 8 to 24 hour connections when it operates both flights on one ticket. Ask for the voucher at your first check-in. If you arrive without one, ask at the transit desk in Addis.",
          "The airline says the package typically covers a hotel, meals, and transfers, and that it can assist eligible passengers with a transit visa. Confirm where you're staying. The Skylight In-Terminal Hotel is inside Terminal 2. If staff assign a hotel outside the terminal, ask how immigration clearance works and when to catch the return shuttle.",
        ],
        links: [{ label: "Ethiopian Airlines stopover policy", url: "https://www.ethiopianairlines.com/services/services-at-the-airport/addis-ababa-stopovers" }],
      },
      {
        heading: "How much of my layover can I spend in the city?",
        paragraphs: [
          "Work backward from the time your airline asks you to report at Bole. Ethiopian Airlines lists three hours before international departures from Addis and four hours for flights to or from the United States. Confirm the reporting time for your flight before you leave.",
          "Say your flight departs at 18:00, your airline asks you to return by 15:00, and you reach the airport curb at 12:15. If you budget 45 minutes for each ride and 30 minutes for delays, you have 45 minutes at your stop. Use the drive times for your route and time of day when you do the math.",
          "Set the time you'll leave your stop before you get in the car. If your flight arrives late or immigration takes longer than expected, use your return time to decide whether to stay at the airport.",
        ],
        links: [{ label: "Ethiopian Airlines airport reporting times", url: "https://www.ethiopianairlines.com/book/check-in/check-in-at-the-airport" }],
      },
      {
        heading: "What's one short stop near the airport?",
        paragraphs: [
          "If you have time for one stop, pick coffee in Bole. Tomoca's roastery is on the ground floor of the Impress Building beside Kategna. Check the branch's hours and directions, and arrange your ride back before you order.",
          "With a longer daytime stop, pick one area to explore. If you're staying airside and want a bed or a shower, ask the transit desk about the in-terminal hotel and whether it has space for your connection.",
        ],
        links: [
          { label: "Tomoca hours and directions", url: "https://tomocacoffee.et/locations" },
          { label: "Tankua's Bole food and coffee route", url: "/weekend/outings/bole-injera-and-buna" },
          { label: "Tankua's Addis Ababa city guide", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Ethiopian Embassy visa guidance", url: "https://consular.ethiopianembassy.org/service-details_visa" },
      { label: "Ethiopian government tourist eVisa", url: "https://www.evisa.gov.et/information/tourist" },
      { label: "Ethiopian government visa-on-arrival eligibility", url: "https://www.evisa.gov.et/information/touristOnArrivalVisa" },
      { label: "Ethiopian Airlines customs and baggage guidance", url: "https://www.ethiopianairlines.com/et/travel-update" },
      { label: "Ethiopian Airlines Addis Ababa stopovers", url: "https://www.ethiopianairlines.com/services/services-at-the-airport/addis-ababa-stopovers" },
      { label: "Ethiopian Airlines airport check-in and reporting times", url: "https://www.ethiopianairlines.com/book/check-in/check-in-at-the-airport" },
      { label: "Tomoca's roastery address", url: "https://www.tomocacoffee.com/outlet.html" },
    ],
  },
  {
    slug: "ethiopian-calendar-and-time-guide",
    title: "Ethiopian Calendar and Time: A Practical Guide for Travelers",
    description: "Learn how Ethiopia's 13-month calendar and local clock work, with simple conversions and a checklist for confirming bookings and appointments.",
    category: "Travel planning",
    location: "Ethiopia",
    image: "/images/ethiopian-calendar-manuscript.jpg",
    imageAlt: "Red-ruled calendar tables handwritten in Ge'ez on parchment in a historical Ethiopian manuscript",
    imageCredit: {
      label: "Princeton University Library, Garrett Ethiopic Manuscripts no. 26, folio 1r",
      url: "https://digital-collections.princeton.edu/i/calendar/item/7d1d2a4c-6984-4f32-87dd-463fab8dadfb/metadata",
    },
    publishedAt: "2026-10-08",
    updatedAt: "2026-10-08",
    readingMinutes: 9,
    intro: "In Ethiopia, a meeting offered at 2 o'clock may mean 8:00 in the morning, and a date written in 2019 may describe an event happening in 2026 or 2027. Neither is a mistake. Ethiopia uses its own civil calendar and, in everyday conversation, a clock counted from dawn. This guide gives you the few rules that prevent almost every traveller mix-up.",
    sections: [
      {
        heading: "The two systems you will encounter",
        paragraphs: [
          "Hotels, airlines, international businesses, and many urban services commonly use the Gregorian calendar and the international 24-hour clock. Ethiopian government documents, local invitations, religious calendars, smaller businesses, and everyday conversations may use the Ethiopian calendar, Ethiopian time, or both. Context matters more than the language being spoken.",
          "Do not try to identify the system from confidence or appearance. A printed receipt can carry an Ethiopian date; a local tour operator may send an international time on WhatsApp. The reliable habit is to ask which calendar and which clock apply whenever a missed connection would matter.",
          "The US State Department and the Australian and British travel-advice services all warn travellers to double-check dates, bookings, and appointments in Ethiopia. That repeated advice points to the real issue: the systems are orderly, but an unstated system creates ambiguity.",
        ],
      },
      {
        heading: "How the Ethiopian calendar is built",
        paragraphs: [
          "The Ethiopian calendar has 12 months of 30 days, followed by a short 13th month called Pagume. Pagume has five days in an ordinary year and six in an Ethiopian leap year. Ethiopian New Year, Enkutatash, normally falls on September 11 in the Gregorian calendar and shifts to September 12 in the year before a Gregorian leap year.",
          "The Ethiopian year is roughly seven years behind the Gregorian year from Ethiopian New Year to December 31, and eight years behind from January 1 until the next Ethiopian New Year. This is why subtracting seven is sometimes right and sometimes wrong. The month and day must be part of the conversion.",
          "For example, October 8, 2026 is Meskerem 28, 2019 in the Ethiopian calendar. But treat examples as a way to understand the pattern, not as a conversion tool for visas, contracts, or flight changes. For consequential dates, have the other party write both versions in full.",
        ],
        bullets: [
          "12 regular months, each with 30 days",
          "Pagume adds five days, or six in a leap year",
          "New Year usually begins on September 11 Gregorian",
          "The year number is seven or eight years behind, depending on the date",
        ],
      },
      {
        heading: "The month names you are most likely to see",
        paragraphs: [
          "The year begins with Meskerem, followed by Tikimt, Hidar, Tahsas, Tir, Yekatit, Megabit, Miyazya, Ginbot, Sene, Hamle, Nehase, and Pagume. English spellings vary because names are transliterated from Ethiopian scripts. Yekatit may appear as Yakatit, for example, without referring to a different month.",
          "Visitors most often meet these names on festival announcements, museum notices, receipts, official paperwork, and event posters. Meskerem is especially visible around New Year and Meskel; Tir appears around Timket. Recognising the name is useful even when you still need help converting the date.",
          "A simple mental anchor is more useful than memorising 13 conversion ranges: Meskerem begins around September 11, and every full Ethiopian month after it lasts exactly 30 days. Ask a person or trusted converter for the final date rather than doing high-stakes arithmetic at a check-in desk.",
        ],
      },
      {
        heading: "Why 1 o'clock can mean 7:00",
        paragraphs: [
          "Traditional Ethiopian time counts the daylight cycle from roughly 6:00 in the morning. One o'clock in the daytime is therefore 7:00 a.m. international time; six o'clock is noon. The night cycle begins around 6:00 p.m., so one o'clock at night is 7:00 p.m. The Embassy of Ethiopia describes the system as roughly 12 hours of daylight followed by 12 hours of darkness.",
          "For the clock number, move six hours: Ethiopian 2 becomes 8 on the international clock, Ethiopian 6 becomes 12, and Ethiopian 10 becomes 4. You still need the part of day. 'Two in the morning' means 8:00 a.m.; 'two at night' means 8:00 p.m.",
          "Ethiopia's official time zone is East Africa Time, UTC+3, and the country does not need a seasonal clock change for this local system to work. Ethiopian time is a way of naming the hour, not a second time zone.",
        ],
        bullets: [
          "1 daytime = 7:00 a.m.",
          "2 daytime = 8:00 a.m.",
          "6 daytime = 12:00 noon",
          "1 at night = 7:00 p.m.",
          "6 at night = 12:00 midnight",
        ],
      },
      {
        heading: "Use the six-hour rule, then check the part of day",
        paragraphs: [
          "When someone gives a local hour from 1 through 6, add six to get the familiar clock number. For 7 through 12, subtract six. This converts the number only. Morning, afternoon, evening, or night tells you which half of the 24-hour day is intended.",
          "The quickest confirmation is not 'Do you mean Ethiopian time?' Ask for the equivalent: 'Two Ethiopian time, so eight in the morning, correct?' Repeating the day, date, and place in the same message makes the agreement easy to check later.",
          "Use 24-hour notation when precision matters. 'Pickup: Thursday 8 October at 08:00 international time, hotel lobby' is much harder to misunderstand than 'Thursday at two.' Keep the original message or screenshot until the service is complete.",
        ],
      },
      {
        heading: "Where travellers actually get caught out",
        paragraphs: [
          "Domestic flight tickets and major hotel confirmations generally use international dates and times, but never convert a ticket on your own. Read exactly what the airline or hotel issued. The greater risk is the connecting arrangement: a driver, guide, restaurant booking, church visit, or office appointment discussed separately by phone.",
          "Festival dates need special care because announcements can use an Ethiopian date, a Gregorian date, or both. Religious observances may also begin before the main public celebration. Confirm the Gregorian date for your travel year and ask when the activity you want to see actually starts.",
          "Official paperwork can look wrong to a visitor when it is simply dated in the Ethiopian calendar. Do not alter a date or assume that a document has expired based only on its year number. Ask the issuing office to identify the calendar and, when necessary, provide a Gregorian equivalent.",
        ],
      },
      {
        heading: "A confirmation template worth saving",
        paragraphs: [
          "Before paying a deposit or building a travel day around an appointment, put the agreement into one short written message. Include both the named day and the complete Gregorian date; together they catch many typing errors. Add the 24-hour international time and a precise meeting point.",
          "A useful message is: 'Please confirm: Thursday, 8 October 2026 Gregorian, at 08:00 international time, meeting inside the hotel lobby. Is that correct?' If the provider prefers Ethiopian notation, ask them to reply with both systems rather than replacing yours.",
          "For an early airport transfer, remote-area departure, or once-a-year festival, reconfirm the evening before. That is not distrustful. It is a normal safeguard in a place where two valid calendars and two valid ways of naming an hour share the same conversation.",
        ],
        bullets: [
          "Write the weekday and full Gregorian date",
          "Use 24-hour international time",
          "Name the exact meeting point",
          "Ask for a written yes or correction",
          "Reconfirm critical departures the day before",
        ],
      },
      {
        heading: "What to remember after you close this page",
        paragraphs: [
          "Ethiopia's calendar has 13 months; its year number is seven or eight years behind the Gregorian count. Local time begins its daytime count around dawn, making 1 daytime equal to 7:00 a.m. on the international clock. Those two facts explain the system, but one habit protects your itinerary: always name the calendar and clock.",
          "You do not need to perform every conversion yourself to travel well. Let airlines keep the notation printed on their tickets, let local specialists explain cultural dates, and insist on dual-format confirmation when timing matters. Curiosity helps you understand the system; explicit details make sure you arrive.",
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Embassy of Ethiopia - Ethiopian time and calendar", url: "https://ethiopianembassy.org/ethiopian-time/" },
      { label: "Embassy of Ethiopia - Overview and local time", url: "https://ethiopianembassy.org/overview-about-ethiopia/" },
      { label: "US Department of State - Ethiopia country information", url: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Ethiopia.html" },
      { label: "Australian Government - Ethiopia travel advice", url: "https://www.smartraveller.gov.au/destinations/africa/ethiopia" },
      { label: "UK Government - Ethiopia safety and security", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/safety-and-security" },
      { label: "Wikimedia Commons - Ge'ez writing photograph by Jironi B. (CC BY-SA 4.0)", url: "https://commons.wikimedia.org/wiki/File:Inscriptions_au_sol_-_alphasyllabaire_%C3%A9thiopien.jpg" },
    ],
  },
  {
    slug: "ethiopian-food-guide",
    title: "Ethiopian Food Guide: What to Eat and How to Order",
    description: "Discover what to eat in Ethiopia, from injera and shiro to doro wot, tibs, kitfo, and fasting food, with practical ordering and dining advice.",
    category: "Food & drink",
    location: "Ethiopia",
    image: "/images/ethiopian-food-guide.jpg",
    imageAlt: "Injera served with red lentils, green lentils, and cooked greens",
    publishedAt: "2026-10-07",
    updatedAt: "2026-10-07",
    readingMinutes: 11,
    intro: "A first Ethiopian menu can look like a wall of unfamiliar names. The easier way in is to understand the meal's structure: injera underneath, stews and vegetables on top, and several people reaching toward the same platter. Learn that system, plus a handful of useful words, and ordering becomes less about guessing and more about building the meal you actually want.",
    sections: [
      {
        heading: "Start with the plate, not a list of famous dishes",
        paragraphs: [
          "Much of the food travellers meet in Addis Ababa and the northern highlands is served on injera, a fermented flatbread with a soft texture, tart flavour, and porous surface. Pieces of injera scoop up wot—stew—along with lentils, chickpeas, greens, vegetables, and meat. The bread is utensil, plate, and part of the meal.",
          "A mixed platter is the best first order because contrast matters. One red, berbere-seasoned stew can feel heavy by itself; beside mild split peas, earthy greens, and cool salad, it makes sense. Ask for a combination or beyaynatu rather than ordering several full portions before you understand the restaurant's serving size.",
          "Ethiopia does not have one cuisine. The familiar injera-and-wot table is important, but food changes across regions and communities. Enset foods in the south, Harari cooking in the east, and Somali-influenced rice, pasta, and meat dishes deserve more than being treated as side notes to an Addis menu.",
        ],
      },
      {
        heading: "Injera: what it is and what to check before ordering",
        paragraphs: [
          "Injera is made by fermenting a cereal batter and cooking it on one side, which creates the small holes often called eyes. Teff is strongly associated with injera and is preferred in many settings, but the bread may also contain sorghum, barley, wheat, maize, or a blend. FAO sources document this variation; 'injera' does not automatically mean '100 percent teff.'",
          "That distinction matters for travellers avoiding gluten. Teff itself does not contain gluten, but mixed-flour injera can contain wheat, and kitchens may share surfaces or fermentation containers. Ask specifically whether the injera is made only from teff and explain if cross-contact is a medical concern. Do not rely on colour alone: white, brown, and darker injera can reflect grain variety and blending.",
          "Fresh injera should be pliable enough to tear and fold around a bite. Use a small piece to pinch the food rather than dragging your fingers through a sauce. The injera beneath the stews becomes saturated and is often the best part at the end.",
        ],
      },
      {
        heading: "The essential vegetarian dishes",
        paragraphs: [
          "Shiro is one of the most useful words to know. It is a smooth, savoury stew made from seasoned pulse flour, commonly chickpea or a blend. Texture, spice, and enrichment vary widely: it may arrive loose and simple, thick and bubbling in clay, or enriched with butter on non-fasting menus. Ask rather than assuming every shiro is vegan.",
          "Misir wot brings lentils into a red, berbere-seasoned stew. Kik alicha is usually the gentler counterpoint: split peas cooked without the same red-pepper intensity. Gomen refers to cooked leafy greens, while atkilt wot commonly combines cabbage, carrots, and potatoes in a mild preparation.",
          "Together, these dishes create a strong first platter: shiro for depth, misir for heat, kik alicha for balance, gomen for bitterness, and atkilt for sweetness. They are not consolation food for people avoiding meat. They are central to the range and rhythm of an Ethiopian table.",
        ],
        bullets: [
          "Shiro: smooth pulse-flour stew; confirm whether butter is used",
          "Misir wot: red lentil stew seasoned with berbere",
          "Kik alicha: mild split-pea stew",
          "Gomen: cooked leafy greens",
          "Atkilt wot: a mild cabbage, carrot, and potato dish",
        ],
      },
      {
        heading: "Fasting food is the easiest route to a vegan meal",
        paragraphs: [
          "Ethiopian Orthodox fasting practice excludes meat and animal products during designated periods. Restaurants often label the relevant menu as fasting food, yetsom, or tsom. The Ethiopian Embassy specifically recommends fasting dishes to vegetarian visitors because they are prepared without meat and animal products.",
          "A fasting combination can be one of the most varied meals on the menu, with lentils, split peas, greens, cabbage, potatoes, beets, and shiro sharing one injera. It is also widely available beyond specialist vegetarian restaurants, particularly on fasting days.",
          "Still communicate your needs. A restaurant may use separate recipes for fasting and non-fasting days, and serving utensils or cooking surfaces may be shared. Travellers with allergies or strict dietary requirements should name the ingredient they need to avoid, not rely only on the word vegetarian.",
        ],
      },
      {
        heading: "Doro wot, tibs, and other meat dishes worth understanding",
        paragraphs: [
          "Doro wot is the celebratory dish many visitors know by name: chicken and boiled egg in a concentrated red stew built around onions and berbere. It takes time to prepare and is associated with holidays and important gatherings. In a restaurant, one portion can be richer and larger than expected, so it works well as the centre of a shared meal rather than one item among many meats.",
          "Tibs is a broad category of sautéed meat rather than one fixed recipe. The meat, cut, seasoning, vegetables, butter, and serving vessel differ by restaurant and region. Ask what kind of meat is used, whether it is spicy, and whether it comes sizzling or in sauce. Shekla tibs commonly signals meat served hot from a clay vessel.",
          "Firfir or fitfit repurposes pieces of injera by mixing them with seasoned sauce, sometimes with meat. It is particularly satisfying at breakfast or when you already enjoy injera's tang. The name and preparation vary, so the menu description matters more than a universal definition.",
        ],
      },
      {
        heading: "Kitfo and raw-meat traditions: order with clear eyes",
        paragraphs: [
          "Kitfo is finely chopped or minced beef seasoned with spiced clarified butter and mitmita. It is traditionally served raw or lightly warmed, though restaurants commonly offer degrees of cooking. If you want it cooked, say so explicitly and confirm what the kitchen understands by leb leb or fully cooked rather than assuming the phrase means the same thing everywhere.",
          "Tire siga—pieces of raw beef—is another distinct tradition and social food, not a dare created for tourists. You can respect its place in Ethiopian food culture without eating it. Pressure from a guide, host, or fellow traveller is not a reason to ignore your health needs.",
          "The CDC advises international travellers to avoid raw or undercooked meat and unpasteurized dairy because both can carry pathogens. This is especially important for pregnant travellers, young children, older adults, and people with weakened immune systems. Choose thoroughly cooked meat served hot if you want the lower-risk option.",
        ],
      },
      {
        heading: "Spice without bravado: berbere, mitmita, and alicha",
        paragraphs: [
          "Berbere is a red spice blend, not simply powdered chilli. Recipes vary, but its heat and warm aromatic depth define many red stews. Mitmita is a different, often hotter blend used in smaller amounts and closely associated with kitfo. Neither has one nationally fixed formula.",
          "Alicha generally signals a milder preparation without the same red berbere profile. Mild does not mean bland: turmeric, ginger, garlic, onions, and other seasonings can still carry the dish. If you are heat-sensitive, ask for an alicha dish and keep a mild lentil or vegetable side on the platter.",
          "Saying 'I eat spicy food' is not a useful test of character. Start with a mixed meal, taste before adding condiments, and ask which item is hottest. This lets you understand the food instead of numbing every dish after the first bite.",
        ],
      },
      {
        heading: "Breakfast and regional foods beyond the standard platter",
        paragraphs: [
          "Chechebsa, also called kita firfir in some settings, combines torn flatbread with seasoned butter and spice. Genfo is a thick grain porridge shaped around a well of seasoned butter or sauce. Ful—slow-cooked fava beans with accompaniments—is another common breakfast, especially in cities and eastern Ethiopia.",
          "In the south, enset—the false banana—supports several important foods. Kocho is a fermented enset preparation often served with rich meat dishes such as kitfo. Its cultivation belongs to living agricultural systems, including the layered Gedeo landscape where enset, coffee, and other crops grow together.",
          "In Harar, Dire Dawa, and Somali communities, look beyond the injera template for rice, pasta, meat, and breads shaped by eastern trade and pastoral foodways. Ask what the restaurant is known for. The house speciality usually teaches you more than ordering the same combination in every city.",
        ],
      },
      {
        heading: "How to share the platter respectfully",
        paragraphs: [
          "Wash your hands before the meal and eat with the right hand. Tear a modest piece of injera, use it to lift one manageable bite, and work from the area in front of you rather than reaching across the entire platter. Avoid putting a bitten piece back into shared food.",
          "A host may offer a gursha—a bite placed directly into another person's mouth as a gesture of affection or respect. If you are comfortable, accept it graciously; if not, decline warmly. Do not initiate one with a stranger simply because you saw it online.",
          "Sharing a platter does not erase individual dietary boundaries. Tell the server about allergies, vegetarian requirements, or raw meat concerns before food is arranged together. If separation matters, request a distinct plate rather than trying to police different zones of one injera after service.",
        ],
      },
      {
        heading: "A first-order script that actually works",
        paragraphs: [
          "For two people, begin by asking the server for a mixed fasting platter and one house meat speciality on the side. Confirm the spice level, whether the injera is pure teff or blended, and whether butter is used. Add coffee after the meal only if you have time to enjoy it without rushing.",
          "For a fully plant-based meal, ask for the day's fasting combination and repeat that you want no meat, egg, milk, or butter. For a gentler introduction, choose kik alicha, atkilt, gomen, and a small portion of shiro. For more heat, add misir wot or a berbere-seasoned house dish.",
          "Most importantly, let the server guide you. Ask what is fresh today, what locals order there, and whether your combination is balanced. Good Ethiopian dining is not about checking off the maximum number of dish names. It is about how the flavours meet on the injera—and who is sharing it with you.",
        ],
        bullets: [
          "Best first order: a mixed platter plus one house speciality",
          "For vegan food: ask for the fasting or yetsom combination",
          "For mild food: request alicha dishes and confirm the heat level",
          "For food safety: choose meat cooked through and served hot",
        ],
      },
    ],
    relatedTourQuery: "food",
    sources: [
      { label: "Embassy of Ethiopia — Culture, food, and drinks", url: "https://ethiopianembassy.org/culture/" },
      { label: "FAO — Teff post-harvest operations and injera", url: "https://www.fao.org/fileadmin/user_upload/inpho/docs/Post_Harvest_Compendium_-_TEF.pdf" },
      { label: "FAO — Ethiopia school food and staple foods", url: "https://www.fao.org/platforms/school-food/around-the-world/africa/ethiopia/en" },
      { label: "CDC Yellow Book — Food and water precautions for travellers", url: "https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/food-and-water-precautions-for-travelers.html" },
      { label: "UNESCO World Heritage Centre — The Gedeo Cultural Landscape", url: "https://whc.unesco.org/en/list/1641" },
    ],
  },
  {
    slug: "ethiopian-coffee-ceremony-guide",
    title: "Ethiopian Coffee Ceremony: Steps, Meaning, and Guest Etiquette",
    description: "Understand the Ethiopian coffee ceremony, from roasting green beans to the three servings, with practical etiquette and honest cultural context.",
    category: "Culture",
    location: "Ethiopia",
    image: "/images/ethiopian-coffee-ceremony.jpg",
    imageAlt: "Coffee being poured from a decorated clay pot into a small cup",
    publishedAt: "2026-10-06",
    updatedAt: "2026-10-06",
    readingMinutes: 10,
    intro: "An Ethiopian coffee ceremony is not a brewing demonstration with conversation added around it. The conversation is the point. Green beans are washed, roasted, ground, brewed, and served while neighbours exchange news, relatives welcome a guest, or friends make time for one another. To understand the ceremony, watch what happens between the cups as closely as what happens inside them.",
    sections: [
      {
        heading: "First: the ceremony is living hospitality, not one fixed script",
        paragraphs: [
          "Across Ethiopia, coffee is prepared in homes, neighbourhood gathering places, restaurants, hotels, and roadside stalls. The details change by region, language, faith, household, and occasion. A family ceremony in Jimma will not necessarily look like a hotel presentation in Addis Ababa, and neither should be treated as the single authoritative version.",
          "What remains consistent is the investment of time. The host begins with raw coffee and prepares it in front of the guests. People stay, talk, and drink together. UNESCO describes the tradition as a practice that supports hospitality, dialogue, social cohesion, and the transmission of knowledge between generations.",
          "You may hear coffee called buna or bunna in English-language writing. Spellings reflect different Ethiopian languages and transliterations; they are not competing products. If you are a guest, follow the word your host uses rather than correcting it from a travel article.",
        ],
      },
      {
        heading: "Ethiopia is coffee's homeland—but the Kaldi story is a legend",
        paragraphs: [
          "The familiar story says that a goatherd named Kaldi noticed his animals becoming lively after eating red coffee cherries. It is a memorable origin tale, not a documented eyewitness account. Presenting it as settled history turns a complex story of plants, forests, trade, religion, and communities into a mascot.",
          "The stronger evidence is botanical and cultural. UNESCO identifies the Kafa Biosphere Reserve in southwest Ethiopia as a centre of origin and genetic diversity for wild Coffea arabica. Its mountain forests hold an exceptional range of wild coffee plants. Coffee later became closely connected to religious practice, trade, household life, and national identity.",
          "Coffee landscapes are also cultivated heritage. In the UNESCO-listed Gedeo Cultural Landscape, mature trees shelter enset, coffee, and other crops in a layered agroforestry system maintained through generations of local knowledge. A cup is connected to a landscape long before it reaches a ceremony tray.",
        ],
      },
      {
        heading: "Step 1: the space is prepared and the beans are roasted",
        paragraphs: [
          "A ceremonial setting may include fresh grass or flowers on the floor, incense, a low table, small cups, and a charcoal brazier. These elements vary. Their presence in a hotel does not automatically make an experience intimate, and their absence in a home does not make an invitation less genuine.",
          "The host washes green coffee beans, then roasts them in a pan over heat. The colour moves from green through gold to deep brown while the beans crack and release their aroma. Guests may be invited to draw in the fragrant smoke as the pan is carried near them.",
          "This is worth watching without a screen between you and the host. Ask before photographing, especially in a private home. A few considered images after permission are better than recording every movement of someone performing skilled work.",
        ],
      },
      {
        heading: "Step 2: grinding, brewing, and the long pour",
        paragraphs: [
          "The roasted beans are ground, traditionally with a mortar and pestle. The grounds are transferred to a jebena, the round-bodied clay coffee pot with a long neck and pouring spout. Water and coffee are heated together, and the brewer manages the foam, heat, and settling grounds by feel rather than by a universal timer.",
          "When the coffee is ready, the cups are arranged close together and filled in a controlled stream. The elevated pour is visually striking, but it is also practical: an experienced host fills a row of small cups evenly while keeping the service moving. Elders and honoured guests are commonly served first.",
          "Do not expect an espresso profile. Ceremony coffee may be dark, aromatic, and lightly textured with fine sediment. Sugar is common in many settings; salt, butter, spices, or a sprig of tena adam—rue—appear in particular regions and households. Ask what is customary where you are rather than treating one addition as the national rule.",
        ],
      },
      {
        heading: "The three servings: abol, tona, and bereka",
        paragraphs: [
          "A full ceremony traditionally continues through three servings, often written in English as abol, tona, and bereka or baraka. Transliteration varies. The first is brewed strongest; more water is added for later rounds, which become progressively lighter.",
          "UNESCO's account explains the names as first, second, and blessing. The final round, bereka, carries the sense of blessing that closes the gathering. Online summaries often assign each cup an elaborate, fixed spiritual meaning. Treat those neat formulas cautiously unless your host explains that meaning in their own tradition.",
          "Not every contemporary service includes all three rounds. A café may pour one cup; a formal tourism presentation may compress the sequence; a family gathering may extend for hours. Ask how much time to allow before accepting, and never agree to a home visit if your schedule requires you to hurry the host.",
        ],
        bullets: [
          "Abol: the first and strongest serving",
          "Tona: the second, lighter serving",
          "Bereka or baraka: the final serving associated with blessing",
        ],
      },
      {
        heading: "What to eat with Ethiopian coffee",
        paragraphs: [
          "Popcorn is the accompaniment many visitors notice first, especially in urban ceremonies. Roasted grain, seeds, nuts, or bread may appear instead. The food is not an accessory arranged for photography; it helps turn the preparation into a shared visit.",
          "Take what is offered in a modest amount and watch how others eat. If you have allergies, say so early and clearly. Coffee can be strong, and three rounds add up, so travellers sensitive to caffeine should be honest rather than repeatedly accepting cups they cannot comfortably drink.",
          "It is polite to appreciate the work, but theatrical praise is unnecessary. A sincere thank-you, attention to the conversation, and patience with the pace communicate more respect than declaring the drink the best coffee of your life.",
        ],
      },
      {
        heading: "Coffee ceremony etiquette for travellers",
        paragraphs: [
          "An invitation into a home is different from purchasing a scheduled experience. Follow your guide or host on shoes, seating, greetings, and photographs. Greet older people first when introduced, make space for those being served, and receive the cup carefully—often with the right hand or with the left supporting the right.",
          "Do not assume the woman preparing coffee is available as an unpaid model or interpreter. In many households women carry much of the ceremonial labour; respect includes noticing the work, learning the host's name, and ensuring any payment or gift is handled transparently when the visit was arranged commercially.",
          "If you cannot drink coffee for health, religious, pregnancy, or personal reasons, say so warmly. You can still participate in the conversation. If you can drink only one round, explain that at the beginning instead of disappearing between servings.",
        ],
        bullets: [
          "Ask before photographing people, roasting, prayer, or a private interior",
          "Allow the time your host recommends",
          "Accept or decline food and additional coffee clearly and graciously",
          "Never pressure someone to stage the ceremony again for content",
        ],
      },
      {
        heading: "Where to experience a coffee ceremony in Ethiopia",
        paragraphs: [
          "In Addis Ababa, traditional restaurants, cultural venues, coffee houses, and some hotels offer accessible introductions. These can be useful on a short visit, but ask whether the beans are roasted from green and whether the service includes explanation or only a decorative pour.",
          "A home ceremony arranged through a trusted local host or guide offers more conversation, but it also creates responsibility. Confirm that the household chose to participate, how hosts are compensated, how many visitors will attend, and whether photography is welcome. Intimacy should never be manufactured by ignoring consent.",
          "Travellers interested in coffee beyond the cup can build a route through southwest Ethiopia or the Gedeo highlands, subject to current access and travel advice. A responsible farm or forest visit should explain cultivation, processing, seasonality, prices, and local livelihoods—not simply repeat the phrase 'birthplace of coffee' beside a staged picking photograph.",
        ],
      },
      {
        heading: "The detail worth remembering",
        paragraphs: [
          "The most important object in an Ethiopian coffee ceremony is not the jebena. It is the time people agree to spend together. Roasting from green beans slows the visit down; repeated servings keep everyone present; conversation fills the space that an instant drink would erase.",
          "Come curious, but do not arrive with a checklist that forces every host to confirm what you read online. Notice the sequence, ask about local variations, and listen to what matters to the people sharing the coffee. That is how a famous tradition becomes a real encounter rather than another performance consumed on a trip.",
        ],
      },
    ],
    relatedTourQuery: "coffee",
    sources: [
      { label: "UNESCO — Ethiopia, the home of coffee", url: "https://courier.unesco.org/en/articles/ethiopia-home-coffee" },
      { label: "UNESCO — Ethiopia advances its traditional coffee ceremony nomination", url: "https://www.unesco.org/en/articles/brewing-heritage-ethiopia-advances-file-preparation-traditional-coffee-ceremony-unesco-intangible" },
      { label: "UNESCO Man and the Biosphere Programme — Kafa", url: "https://www.unesco.org/en/mab/kafa" },
      { label: "UNESCO World Heritage Centre — The Gedeo Cultural Landscape", url: "https://whc.unesco.org/en/list/1641" },
    ],
  },
  {
    slug: "harar-travel-guide",
    title: "Harar Travel Guide: Getting There, the Old Town and the Hyenas",
    description: "Fly from Addis Ababa to Dire Dawa, then drive about an hour to Harar. Two nights covers the walled old town, a Harari house, the markets, the museums and the evening hyena feeding.",
    category: "Destinations",
    location: "Harar",
    image: "/harar.png",
    imageAlt: "A local handler with a spotted hyena outside Harar at night",
    publishedAt: "2026-10-03",
    updatedAt: "2026-12-16",
    readingMinutes: 8,
    intro: "To reach Harar, fly from Addis Ababa to Dire Dawa, about an hour, then drive roughly 55 km to Harar, which takes about an hour. Stay two nights. That's enough for a guided walk through Jugol, the walled old town, a visit to a Harari house, the markets and museums, and the evening hyena feeding outside the walls.",
    sections: [
      {
        heading: "What is Harar known for?",
        paragraphs: [
          "Harar is a walled Muslim city in eastern Ethiopia, about 500 km east of Addis Ababa. Its old town, Harar Jugol, covers 48 hectares inside a wall built in the 16th century. UNESCO listed it as a World Heritage Site in 2006 and counts 82 mosques and 102 shrines inside the walls.",
          "Harar was a trading city for centuries, linking the highlands with the coast, and many Muslims regard it as a holy city. It's also known for its painted Harari houses, its coffee, its basketry, and the men who feed wild hyenas by hand after dark.",
        ],
        links: [{ label: "UNESCO: Harar Jugol, the Fortified Historic Town", url: "https://whc.unesco.org/en/list/1189" }],
      },
      {
        heading: "How do I get to Harar from Addis Ababa?",
        paragraphs: [
          "Fly. Ethiopian Airlines flies from Addis Ababa to Dire Dawa every day, and the flight takes about an hour. From Dire Dawa airport, a taxi or hotel transfer to Harar takes about an hour on a good road. Arrange the transfer before you land.",
          "The road from Addis Ababa takes a full day or more and runs partly along the Addis Ababa to Djibouti highway. UK travel advice warns of armed clashes on that road and advises against all but essential travel to Afar and parts of East Shewa, so the flight is the better choice. Harar and Dire Dawa themselves are not under any UK travel warning.",
        ],
        links: [{ label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" }],
      },
      {
        heading: "How many days do I need in Harar?",
        paragraphs: [
          "Two nights is the minimum that works. A day trip from Dire Dawa leaves no time for the hyena feeding or an early morning walk, when the lanes are cool and the markets are setting up.",
        ],
        bullets: [
          "Day 1: fly to Dire Dawa, drive to Harar, settle in, hyena feeding after dark",
          "Day 2: guided walk through Jugol in the morning, a Harari house, the markets, a museum in the afternoon",
          "Day 3: an early walk on your own, then back to Dire Dawa for the flight",
        ],
      },
      {
        heading: "What should I see inside the old town?",
        paragraphs: [
          "Hire a local guide for your first walk. The lanes are narrow, unsigned and easy to get lost in, and a guide can get you into a family home. Your hotel can arrange one.",
          "The old town has five historic gates plus the newer Harar Gate, where most visitors enter. Inside, the main sights are close together.",
        ],
        bullets: [
          "A traditional Harari house, with raised platforms, wall niches and painted baskets and plates hung on the walls",
          "Rimbaud House, a merchant's house linked to the French poet Arthur Rimbaud, who traded in Harar in the 1880s, now a museum with old photos of the city",
          "The Harari Cultural Museum, with clothing, jewellery and household objects",
          "The Grand Mosque (Jamia Mosque) from outside, and the shrines in the lanes around it",
          "The markets just inside and outside the walls, with spices, coffee, baskets, cloth and khat",
        ],
      },
      {
        heading: "How does the Harar hyena feeding work?",
        paragraphs: [
          "Most evenings after dark, a few local men call wild spotted hyenas to the edge of town and feed them scraps of meat, sometimes from a stick held in the mouth. Visitors watch and can try feeding from a stick themselves. Your guide or hotel can take you, and the feeders ask for a small fee.",
          "These are wild animals. Stay where the feeder tells you, don't move suddenly, and don't use a flash in their eyes. If you'd rather not feed them, watching from a few metres back is fine.",
        ],
      },
      {
        heading: "What should I wear and how should I behave in Harar?",
        paragraphs: [
          "Harar is conservative. Cover your shoulders and knees, and women should carry a scarf. Mosques are generally closed to non-Muslims, so view them from outside unless a guide confirms you can enter. Ask before photographing people, especially women and traders, and expect some to say no or ask for a payment.",
          "Many men chew khat in the afternoon. It's legal in Ethiopia, but you can't take it out of the country.",
        ],
        links: [{ label: "Ethiopian etiquette", url: "/guides/ethiopia-cultural-etiquette" }],
      },
      {
        heading: "When is the best time to visit Harar?",
        paragraphs: [
          "October to February is the most comfortable, with warm days and cool nights. March to May is hotter. The main rains fall from July to September, though Harar gets less rain than the highlands.",
          "Shuwalid, the Harari festival that UNESCO added to its cultural heritage list in 2023, takes place about a week after Eid al-Fitr. In 2027 that's around mid-March. During Ramadan, many cafes and restaurants close in the daytime.",
        ],
        links: [{ label: "Ethiopian festivals guide", url: "/guides/ethiopian-festivals-travel-guide" }],
      },
      {
        heading: "Where should I stay and what should I bring?",
        paragraphs: [
          "Stay inside or close to the walls. A few traditional Harari houses take guests, which is the best way to see how the homes work. Ask whether the bathroom is private and whether a car can reach the door, because many lanes are too narrow.",
          "Bring cash in birr. Small shops, guides and the hyena feeders don't take cards. Wear shoes with grip for the uneven lanes and carry water.",
        ],
        links: [{ label: "Money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
    ],
    relatedTourQuery: "Harar",
    sources: [
      { label: "UNESCO World Heritage Centre: Harar Jugol, the Fortified Historic Town", url: "https://whc.unesco.org/en/list/1189" },
      { label: "UNESCO Intangible Cultural Heritage: Shuwalid festival", url: "https://ich.unesco.org/en/RL/shuwalid-festival-01845" },
      { label: "UK FCDO: Ethiopia regional risks", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" },
    ],
  },
  {
    slug: "ethiopian-festivals-travel-guide",
    title: "Ethiopian Festivals 2027: Dates, Where to Go and How to Attend",
    description: "Genna is January 7, 2027, Timket January 19, Fasika (Easter) May 2, and Meskel September 28. Dates for every major festival, where to see them while the north is off limits, and how to attend as a visitor.",
    category: "Culture",
    location: "Ethiopia",
    image: "/images/ethiopian-timkat-addis-ababa.jpg",
    imageAlt: "Orthodox priests hold an icon of Saint Mary beneath ceremonial umbrellas during Timket in Addis Ababa",
    imageCredit: {
      label: "Photo by Jean Rebiff\u00e9, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Celebrating_Timkat_in_Ethiopia.jpg",
      license: { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    },
    publishedAt: "2026-10-02",
    updatedAt: "2026-12-16",
    readingMinutes: 8,
    intro: "Ethiopia's biggest festivals in 2027 are Genna (Christmas) on January 7, Timket (Epiphany) on January 19, Fasika (Easter) on May 2, Enkutatash (New Year) on September 12 and Meskel on September 28. Islamic holidays and Irreecha move each year. With Lalibela and Gondar under travel warnings, Addis Ababa is the best place to see most of them.",
    advisory: { checkedAt: "2026-12-16", text: "The UK advises against all travel to Amhara and Tigray, and the US says not to travel there. That rules out Genna in Lalibela, Timket in Gondar and Ashenda in the north for now. Every festival location suggested below is outside those regions. Check the current advice before you book.", links: northAdvisoryLinks },
    sections: [
      {
        heading: "When are Ethiopia's festivals in 2027?",
        paragraphs: [
          "Orthodox Christian festivals follow the Ethiopian calendar, so their Gregorian dates barely move from year to year. Islamic holidays follow the lunar calendar and arrive about 11 days earlier each year, and the exact day depends on the moon sighting. Irreecha and the southern New Year festivals are set by community leaders.",
        ],
        bullets: [
          "Genna (Christmas): Thursday, January 7, 2027, with services through the night of January 6",
          "Timket (Epiphany): Tuesday, January 19, 2027, with processions on the eve, January 18",
          "Eid al-Fitr: around March 9 or 10, 2027",
          "Shuwalid in Harar: about a week after Eid al-Fitr, so around mid-March 2027",
          "Fasika (Easter): Sunday, May 2, 2027, after a 55-day fast",
          "Eid al-Adha: around May 16, 2027",
          "Enkutatash (New Year): Sunday, September 12, 2027",
          "Meskel: Tuesday, September 28, 2027, with the bonfire on the evening of September 27",
          "Irreecha: early October 2027, usually the weekend after Meskel",
        ],
        links: [{ label: "Ethiopian calendar and time", url: "/guides/ethiopian-calendar-and-time-guide" }],
      },
      {
        heading: "Where can I see Timket in 2027?",
        paragraphs: [
          "In Addis Ababa, the biggest gathering is at Jan Meda, a large field in the north of the city. On the eve, January 18, priests carry the tabots, wrapped replicas of the Ark of the Covenant, from churches across the city to Jan Meda, with crowds in white, singing and drums. Prayers run through the night, and on the morning of January 19 the water is blessed and sprinkled over the crowd. The tabots start back to their churches at about 10:00, and Saint Michael churches return theirs the next day.",
          "Gondar's Fasilides Bath is the most famous Timket venue, but Gondar is in Amhara and off limits for now. You can see a procession from almost any Orthodox church in Addis, so ask your hotel which church is nearby.",
        ],
        links: [{ label: "Timket in Addis Ababa, hour by hour", url: "/guides/timkat-addis-ababa-jan-meda" }, { label: "Genna and Timket 2027 travel update", url: "/guides/genna-timkat-2027-holiday-travel" }],
      },
      {
        heading: "How is Genna celebrated?",
        paragraphs: [
          "Genna is Ethiopian Christmas. Most Orthodox Christians fast for 43 days before it, then go to church for an all-night service on January 6, dressed in white. The fast breaks after the service with doro wot, a spicy chicken stew, and family meals on January 7.",
          "In Addis, large churches such as Holy Trinity Cathedral and Bole Medhane Alem hold services that visitors can attend from the back or the churchyard. Lalibela is the famous Genna pilgrimage but is under travel warnings this season.",
        ],
        links: [
          { label: "Genna in Addis Ababa, hour by hour", url: "/guides/genna-ethiopian-christmas-addis-ababa" },
          { label: "Fasting food before Genna", url: "/guides/ethiopian-fasting-food-before-genna" },
          { label: "What to wear for Genna and Timket", url: "/guides/what-to-wear-genna-timkat-shiro-meda" },
        ],
      },
      {
        heading: "What happens at Meskel?",
        paragraphs: [
          "Meskel marks the finding of the True Cross. On the evening before, September 27 in 2027, people build a tall bonfire called a demera, topped with a cross and yellow Meskel daisies, and light it after a procession. The largest is in Meskel Square in central Addis Ababa, with clergy, choirs and a crowd of thousands. Smaller demeras burn in neighbourhoods across the country.",
          "UNESCO added Meskel to its list of intangible cultural heritage in 2013. Arrive early at Meskel Square for a view, and expect road closures in the city centre.",
        ],
        links: [{ label: "UNESCO: Meskel", url: "https://ich.unesco.org/en/RL/commemoration-feast-of-the-finding-of-the-true-holy-cross-of-christ-00858" }],
      },
      {
        heading: "What is Irreecha?",
        paragraphs: [
          "Irreecha is the Oromo thanksgiving festival at the end of the rainy season. People gather at lakes and rivers in their best clothes, carrying fresh grass and flowers, to give thanks. There are two main gatherings: Hora Finfinne in Addis Ababa, and Hora Harsadi in Bishoftu, about an hour away on the expressway, the day after.",
          "It's a religious and cultural event, not a parade. Go with an Oromo friend or guide if you can, dress modestly, and ask before photographing people.",
        ],
      },
      {
        heading: "Which regional festivals can I visit?",
        paragraphs: [
          "Several festivals outside the north are open to visitors and recognised by UNESCO.",
        ],
        bullets: [
          "Shuwalid in Harar: three days of prayer, music and visits to shrines after the six days of fasting that follow Ramadan. UNESCO listed it in 2023.",
          "Fichee-Chambalaalla in Hawassa: the Sidama New Year, with the date set each year by Sidama elders. UNESCO listed it in 2015.",
          "Gifaataa in Wolaita Sodo: the Wolaita New Year in September. UNESCO listed it in 2025.",
        ],
        links: [{ label: "Harar travel guide", url: "/guides/harar-travel-guide" }],
      },
      {
        heading: "How should visitors behave at Ethiopian festivals?",
        paragraphs: [
          "These are religious events first. Wear white or modest clothes, stay out of the path of processions and clergy, and don't climb on walls or church structures for a better view. Ask before photographing people, and don't use a flash during night services.",
          "Crowds can be very large. Keep your phone and cash in a front pocket, agree a meeting point with your group, and plan to walk part of the way home, because roads close and ride apps surge.",
        ],
        bullets: [
          "Book hotels early for Timket and Meskel weeks",
          "Expect banks and offices to close on the main day",
          "During Ramadan, many cafes and restaurants in Muslim areas close in the daytime",
        ],
        links: [{ label: "Getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" }],
      },
    ],
    relatedTourQuery: "Cultural",
    sources: [
      { label: "UNESCO: Ethiopian Epiphany (Timket)", url: "https://ich.unesco.org/en/RL/ethiopian-epiphany-01491" },
      { label: "UNESCO: Commemoration feast of the finding of the True Holy Cross (Meskel)", url: "https://ich.unesco.org/en/RL/commemoration-feast-of-the-finding-of-the-true-holy-cross-of-christ-00858" },
      { label: "Visit Ethiopia: Irreecha", url: "https://visitethiopia.et/event/irreecha" },
      { label: "UNESCO: Shuwalid festival", url: "https://ich.unesco.org/en/RL/shuwalid-festival-01845" },
      { label: "UNESCO: Fichee-Chambalaalla", url: "https://ich.unesco.org/en/RL/fichee-chambalaalla-new-year-festival-of-the-sidama-people-01054" },
      { label: "UNESCO: Gifaataa, Wolaita New Year festival", url: "https://ich.unesco.org/en/RL/gifaataa-wolaita-people-new-year-festival-02315" },
      { label: "UK FCDO: Ethiopia travel advice", url: "https://www.gov.uk/foreign-travel-advice/ethiopia" },
    ],
  },
  {
    slug: "best-things-to-do-addis-ababa",
    title: "Best Things to Do in Addis Ababa: Museums, Views, Markets and Music",
    description: "See Lucy at the National Museum, walk Unity Park, look over the city from Entoto, visit the Red Terror and Adwa memorials, shop Merkato with a guide and hear live music at Fendika. Grouped by area so you don't spend the day in traffic.",
    category: "City guides",
    location: "Addis Ababa",
    image: "/images/pexels-fanuel-33019023.jpg",
    imageAlt: "A busy modern avenue in Addis Ababa after rain",
    publishedAt: "2026-10-01",
    updatedAt: "2026-12-28",
    readingMinutes: 8,
    intro: "The best things to do in Addis Ababa are the National Museum, where a cast of the 3.2-million-year-old Lucy skeleton is on display, Unity Park in the old palace grounds, the view from Entoto, the Red Terror Martyrs' Memorial Museum, Holy Trinity Cathedral and the Adwa Victory Memorial. Group them by area, because traffic between neighbourhoods can take an hour.",
    sections: [
      {
        heading: "How should I plan a day in Addis Ababa?",
        paragraphs: [
          "Pick one area per half day. The city spreads across hills, traffic is heavy at rush hour, and crossing town for one sight can cost more time than the visit. The three clusters below cover most of what visitors come for.",
          "Ride apps are the easiest way to get between areas. Yango shows the fare before you book and you pay in birr.",
        ],
        links: [{ label: "Getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" }, { label: "Where to stay in Addis Ababa", url: "/guides/where-to-stay-addis-ababa" }],
      },
      {
        heading: "What is there to see around Arat Kilo and Sidist Kilo?",
        paragraphs: [
          "This is the old centre of the city and the best place to start.",
        ],
        bullets: [
          "National Museum of Ethiopia: fossils and archaeology, including a cast of Lucy, the Australopithecus skeleton found in Afar in 1974. The original is kept in the museum's vault.",
          "Ethnological Museum: in Emperor Haile Selassie's former palace on the Addis Ababa University campus at Sidist Kilo, with displays on the country's peoples and the emperor's bedroom and bathroom",
          "Holy Trinity Cathedral: the largest Orthodox cathedral in the city, with the tombs of Haile Selassie and Empress Menen",
          "Unity Park: the restored grounds of Menelik II's palace, with the old palace buildings, exhibitions, gardens and a small zoo",
          "Abrehot Library: a large public library where you can sit and read for free",
        ],
        links: [
          { label: "A museum morning around Arat Kilo", url: "/weekend/outings/arat-kilo-museum-morning" },
          { label: "Unity Park with the family", url: "/weekend/outings/unity-park-with-family" },
        ],
      },
      {
        heading: "What is there to see around Piassa and Merkato?",
        paragraphs: [
          "Piassa is the old Italian-era commercial district, and Merkato, to its west, is one of the largest open markets in Africa.",
        ],
        bullets: [
          "Adwa Victory Memorial: opened in 2024 to mark Ethiopia's 1896 victory over Italy, with a museum underground",
          "St George's Cathedral: the octagonal church Menelik II built after Adwa, where Empress Zewditu and Haile Selassie were crowned, with a small museum",
          "Tomoca: the coffee house in Piassa that has roasted coffee since 1953",
          "Merkato: go with a guide or a local friend, decide what you want to see or buy before you go, and keep your phone and cash out of sight",
        ],
        links: [
          { label: "Adwa history and old Piassa", url: "/weekend/outings/adwa-and-old-piassa" },
          { label: "Piassa coffee and a Merkato shop", url: "/weekend/outings/piassa-coffee-and-merkato" },
          { label: "Tankua's guide to Merkato market", url: "/guides/merkato-addis-ababa-market-guide" },
        ],
      },
      {
        heading: "What is there to see around Meskel Square and Kazanchis?",
        paragraphs: [
          "Meskel Square is the city's main public square and the site of the Meskel bonfire every September.",
        ],
        bullets: [
          "Red Terror Martyrs' Memorial Museum: on Meskel Square, about the killings under the Derg in the late 1970s, often with survivors as guides. Entry is free and donations are welcome.",
          "Friendship Park and the Science Museum: a newer park with a lake and fountains, next to a modern science museum",
          "Fendika, now at the Hyatt Regency on Meskel Square: live azmari music and traditional dance. Ring ahead to check what's on",
        ],
        links: [{ label: "Science exhibits and a Friendship Park walk", url: "/weekend/outings/science-museum-and-friendship-park" }],
      },
      {
        heading: "Where can I get a view over Addis Ababa?",
        paragraphs: [
          "Mount Entoto rises north of the city to over 3,000 metres. Entoto Park has walking paths, viewpoints and cafes, and nearby are the Entoto Maryam church and Menelik II's first palace. Go in the morning, when the air is clearer, and bring a warm layer, because it's noticeably colder than the city.",
          "In February 2026 the US embassy warned of groups robbing walkers in Entoto Park with knives and rocks, so go with a guide or a group and stay near the cafes and viewpoints.",
        ],
        links: [{ label: "Is Addis Ababa safe? What visitors need to know", url: "/guides/is-addis-ababa-safe" }, { label: "Entoto views and Shiro Meda textiles", url: "/weekend/outings/entoto-and-shiro-meda" }, { label: "Tankua's guide to Addis Ababa parks", url: "/guides/addis-ababa-parks-guide" }],
      },
      {
        heading: "What should I eat and drink in Addis Ababa?",
        paragraphs: [
          "Try injera with shiro, the chickpea stew, and on non-fasting days tibs or doro wot. Beyaynetu, a mixed plate of vegetable stews, is the easiest way to taste several dishes at once. A coffee ceremony, with beans roasted in front of you, is offered in many cafes and hotels.",
          "Bole has the widest choice of restaurants. Cultural restaurants there serve dinner with music and dancing from different regions.",
        ],
        links: [
          { label: "Ethiopian food guide", url: "/guides/ethiopian-food-guide" },
          { label: "Injera and buna in Bole", url: "/weekend/outings/bole-injera-and-buna" },
        ],
      },
      {
        heading: "What can I do if I only have one day?",
        paragraphs: [
          "Start at the National Museum at opening time, walk to Holy Trinity Cathedral, then spend the early afternoon at Unity Park. Finish at the Red Terror Museum before it closes and have dinner in Bole. If you have a second day, go up Entoto in the morning and spend the afternoon in Piassa.",
          "On a layover, check whether you can leave the airport before you plan anything.",
        ],
        links: [{ label: "Leaving the airport on a layover", url: "/guides/addis-ababa-airport-layover" }],
      },
      {
        heading: "What should I know before sightseeing in Addis Ababa?",
        paragraphs: [
          "The city sits at about 2,355 metres, so walk slowly on the first day and drink water. Mornings and evenings are cool, especially from November to January. Opening hours vary, and some museums close for lunch or one day a week, so check the day before. Carry birr in cash for entry fees and small purchases.",
        ],
        links: [
          { label: "Addis Ababa weather in December and January", url: "/guides/addis-ababa-weather-december-january" },
          { label: "Day trips from Addis Ababa", url: "/guides/day-trips-from-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Addis Ababa",
    sources: [
      { label: "Addis Ababa Tourism Commission", url: "https://aatc.gov.et/" },
      { label: "Visit Addis Ababa: things to do", url: "https://visitaddisababa.et/things-to-do" },
      { label: "Visit Addis Ababa: Unity Park", url: "https://visitaddisababa.et/things-to-do/unity-park" },
    ],
  },
  {
    slug: "ethiopia-travel-requirements",
    title: "Ethiopia Travel Requirements 2027: Visa, Passport, Yellow Fever and Customs",
    description: "Most visitors need a visa, best bought as an e-visa on evisa.gov.et before you fly into Addis Ababa. Your passport needs 6 months' validity. Yellow fever rules, cash limits, items that need approval and what travel advice says.",
    category: "Travel requirements",
    location: "Ethiopia",
    image: "/images/addis-ababa-bole-airport-interior.jpg",
    imageAlt: "Travelers walk through a bright terminal corridor at Addis Ababa Bole International Airport",
    imageCredit: {
      label: "Photo by CAPTAIN RAJU, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Addis_Ababa_Bole_International_Airport_in_2024.02.jpg",
      license: { label: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
    },
    publishedAt: "2026-09-30",
    updatedAt: "2026-12-31",
    readingMinutes: 7,
    intro: "Most visitors to Ethiopia need a visa. Apply for a tourist e-visa on evisa.gov.et before you travel, choosing 30 or 90 days, and fly into Addis Ababa Bole International Airport. Your passport must be machine-readable and valid for at least 6 months after you arrive. You need a yellow fever certificate if you're coming from a country with yellow fever risk.",
    sections: [
      {
        heading: "Do I need a visa for Ethiopia?",
        paragraphs: [
          "Yes, unless you hold an Ethiopian Origin ID (the Yellow Card), an Ethiopian residence permit or a diplomatic ID. Citizens of a few neighbouring countries have different rules, so check the official site for your passport.",
          "The tourist e-visa is the simplest route. Apply on evisa.gov.et, the Ethiopian Immigration and Citizenship Service's official site, with a colour scan of your passport and a passport photo. Choose 30 or 90 days, single entry. Copycat sites charge extra, so check the address before you pay.",
          "The fee is shown when you apply. In December 2026, two visa guides listed the official fees as US$62 for 30 days and US$152 for 90. Fees change, so go by what evisa.gov.et shows you. A tourist visa doesn't allow any work, including volunteering.",
        ],
        links: [{ label: "How much a trip to Ethiopia costs in 2027", url: "/guides/ethiopia-trip-cost" }, { label: "Official Ethiopian e-visa site", url: "https://www.evisa.gov.et/" }],
      },
      {
        heading: "Where do I have to arrive with an e-visa?",
        paragraphs: [
          "E-visa holders must arrive at Addis Ababa Bole International Airport. If you plan to enter overland, or fly straight to another Ethiopian city, check the rules with an Ethiopian embassy first.",
          "Print your e-visa approval and keep a copy on your phone. Airlines may ask to see it at check-in.",
        ],
        links: [{ label: "Leaving the airport on a layover", url: "/guides/addis-ababa-airport-layover" }],
      },
      {
        heading: "What are the passport rules?",
        paragraphs: [
          "Your passport must be machine-readable and valid for at least 6 months from the day you arrive. Leave a couple of blank pages for stamps.",
          "If you want to stay longer, you can apply for a 30 or 90 day extension in person at the Immigration and Citizenship Service head office in Addis Ababa. Overstaying costs 30 US dollars a day, according to UK government advice.",
        ],
      },
      {
        heading: "Do I need a yellow fever vaccination for Ethiopia?",
        paragraphs: [
          "Ethiopia asks for a yellow fever certificate if you arrive from a country with yellow fever transmission risk. Check the list for your route, including countries where you change planes.",
          "Separately, the US CDC recommends the vaccine for most travellers to Ethiopia aged 9 months or older because yellow fever occurs in parts of the country. Some countries you visit after Ethiopia may also ask for the certificate. A travel clinic can tell you what applies to your trip.",
        ],
        links: [{ label: "CDC: Ethiopia traveler health", url: "https://wwwnc.cdc.gov/travel/destinations/traveler/none/ethiopia" }],
      },
      {
        heading: "What other health preparation do I need?",
        paragraphs: [
          "See a travel clinic four to eight weeks before you go. Ask about routine vaccines, typhoid, hepatitis A, rabies if you'll be in rural areas, and malaria tablets. Malaria is a risk in lower areas of the country but not in Addis Ababa, which sits at about 2,355 metres.",
          "Altitude affects many visitors in the first days. Walk slowly, drink water and go easy on alcohol until you've adjusted.",
        ],
      },
      {
        heading: "How much cash can I bring into Ethiopia?",
        paragraphs: [
          "You can carry up to 3,000 birr in or out of the country. Declare foreign currency over 10,000 US dollars, or the equivalent, when you arrive, and keep the declaration form to take money back out.",
          "Change money at banks or your hotel and keep the receipts. Card payments work in larger hotels and some restaurants in Addis Ababa, but carry cash for everything else.",
        ],
        links: [{ label: "Money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "What can't I bring into Ethiopia?",
        paragraphs: [
          "UK government advice says drones, satellite phones and binoculars need approval before you bring them in. If you need any of these, for example binoculars for birdwatching, ask your tour operator to arrange the approval or check with an Ethiopian embassy.",
          "Khat is legal in Ethiopia but you can't take it out. Antiquities, including old church manuscripts, crosses and icons, need an export permit.",
        ],
        links: [{ label: "Ethiopia packing list", url: "/guides/ethiopia-packing-list" }],
      },
      {
        heading: "Which parts of Ethiopia have travel warnings?",
        paragraphs: [
          "Check your government's advice region by region. As of December 16, 2026, the UK advises against all travel to Tigray, Amhara and Gambela, to parts of Oromia, Afar and Benishangul-Gumuz, and to most border areas. It advises against all but essential travel to the rest of Afar and to several more zones of Oromia and the Somali region. Addis Ababa, Harar, Dire Dawa, Hawassa and Arba Minch are outside those warnings.",
          "Travel insurance usually won't pay out for a trip to an area your government advises against. Read your policy's exclusions, and make sure it covers medical evacuation.",
        ],
        links: [
          { label: "UK travel advice: regional risks", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" },
          { label: "Day trips you can take right now", url: "/guides/day-trips-from-addis-ababa" },
        ],
      },
      {
        heading: "What should I sort out once I land?",
        paragraphs: [
          "Buy a local SIM card at the airport with your passport, so ride apps and maps work from the start. Use a ride app or your hotel's transfer into the city.",
        ],
        links: [
          { label: "SIM cards and eSIMs", url: "/guides/ethiopia-sim-card-esim-mobile-data" },
          { label: "Getting around Addis Ababa", url: "/guides/getting-around-addis-ababa" },
        ],
      },
    ],
    relatedTourQuery: "Ethiopia",
    sources: [
      { label: "Ethiopian Immigration and Citizenship Service: e-visa information", url: "https://www.evisa.gov.et/information" },
      { label: "UK FCDO: Ethiopia entry requirements", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/entry-requirements" },
      { label: "UK FCDO: Ethiopia regional risks", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" },
      { label: "CDC: Ethiopia traveler view", url: "https://wwwnc.cdc.gov/travel/destinations/traveler/none/ethiopia" },
      { label: "US Department of State: Ethiopia country information", url: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Ethiopia.html" },
    ],
  },
  {
    slug: "7-day-ethiopia-itinerary-first-time-visitors",
    title: "7-Day Ethiopia Itinerary: Addis Ababa, Harar and the Crater Lakes",
    description: "With the north under travel warnings, a first week in Ethiopia works best as three days in Addis Ababa, two nights in walled Harar and a day at the Bishoftu crater lakes. Day by day, with flights, drive times and an Arba Minch alternative.",
    category: "Itineraries",
    location: "Ethiopia",
    image: "/images/weekend/lake-bishoftu.jpg",
    imageAlt: "The green water of Lake Bishoftu in its crater, with trees and houses along the rim",
    imageCredit: {
      label: "Photo by Gyrofrog, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Lake_Bishoftu_20250731_141517.jpg",
      license: { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" },
    },
    publishedAt: "2026-09-29",
    updatedAt: "2026-12-28",
    readingMinutes: 7,
    intro: "For a first week in Ethiopia while Lalibela, Gondar and the Simien Mountains are under travel warnings, spend three days in Addis Ababa, fly to Dire Dawa for two nights in the walled city of Harar, then finish with a day at the Bishoftu crater lakes. It needs two domestic flights and no long drives.",
    advisory: { checkedAt: "2026-12-16", text: "This route avoids Amhara and Tigray, where the UK advises against all travel and the US says not to travel. Harar, Dire Dawa, Arba Minch and the Bishoftu expressway are outside current UK warnings. Bishoftu sits in East Shewa, where the UK makes an exception for the expressway, so travel there on the expressway only. Check the advice again before you book.", links: northAdvisoryLinks },
    sections: [
      {
        heading: "What does the 7-day route look like?",
        paragraphs: [
          "The route uses Addis Ababa as a base, with one flight out and one flight back. Ethiopian Airlines flies from Addis Ababa to Dire Dawa daily, and the flight takes about an hour.",
        ],
        bullets: [
          "Days 1 to 3: Addis Ababa",
          "Days 4 and 5: Harar, via a flight to Dire Dawa",
          "Day 6: back to Addis Ababa",
          "Day 7: Bishoftu crater lakes, then your flight home",
        ],
      },
      {
        heading: "Day 1: what should I do when I arrive in Addis Ababa?",
        paragraphs: [
          "Keep it light. Addis sits at about 2,355 metres, and most people feel the altitude for the first day or two. Buy a SIM card at the airport, check in, and take a short walk or have a coffee near your hotel. Have dinner in Bole.",
        ],
        links: [{ label: "SIM cards and eSIMs", url: "/guides/ethiopia-sim-card-esim-mobile-data" }],
      },
      {
        heading: "Day 2: which museums should I see first?",
        paragraphs: [
          "Spend the day around Arat Kilo. Start at the National Museum to see the cast of Lucy, walk to Holy Trinity Cathedral, then spend the afternoon at Unity Park in the old palace grounds. End at the Red Terror Martyrs' Memorial Museum on Meskel Square if you have time.",
        ],
        links: [
          { label: "A museum morning around Arat Kilo", url: "/weekend/outings/arat-kilo-museum-morning" },
          { label: "Best things to do in Addis Ababa", url: "/guides/best-things-to-do-addis-ababa" },
        ],
      },
      {
        heading: "Day 3: where can I see the city from above?",
        paragraphs: [
          "Go up Mount Entoto in the morning for the view and the paths in Entoto Park. Go with a guide or a group, because walkers have been robbed there. In the afternoon, head to Piassa for the Adwa Victory Memorial, St George's Cathedral and coffee at Tomoca. In the evening, hear live music at Fendika, now at the Hyatt Regency on Meskel Square.",
        ],
        links: [{ label: "Is Addis Ababa safe? What visitors need to know", url: "/guides/is-addis-ababa-safe" }, { label: "Entoto views and Shiro Meda textiles", url: "/weekend/outings/entoto-and-shiro-meda" }],
      },
      {
        heading: "Days 4 and 5: how do I fit in Harar?",
        paragraphs: [
          "Take a morning flight to Dire Dawa and drive about an hour to Harar. Settle in, then go to the hyena feeding after dark. Spend day 5 on a guided walk through Jugol, the walled old town, with a Harari house, the markets and Rimbaud House.",
          "Stay inside or near the walls, and carry cash. Small shops and guides don't take cards.",
        ],
        links: [{ label: "Harar travel guide", url: "/guides/harar-travel-guide" }],
      },
      {
        heading: "Day 6: what do I do after flying back?",
        paragraphs: [
          "Take an early walk in Harar, then fly back to Addis Ababa from Dire Dawa. Use the afternoon for whatever you missed, or for shopping at Shiro Meda for scarves and cloth. Book a cultural restaurant for your last dinner, with music and dancing from different regions.",
        ],
      },
      {
        heading: "Day 7: is there time for a day trip before my flight?",
        paragraphs: [
          "Yes, if your flight leaves in the evening. Bishoftu is about an hour south of Addis on the expressway and has several crater lakes. Have lunch by Lake Bishoftu or Lake Babogaya and head straight to the airport. Leave at least three hours before an international departure.",
        ],
        links: [
          { label: "Day trips from Addis Ababa", url: "/guides/day-trips-from-addis-ababa" },
          { label: "A night beside Bishoftu's lakes", url: "/weekend/outings/bishoftu-lakes-overnight" },
        ],
      },
      {
        heading: "Can I go to Arba Minch instead of Harar?",
        paragraphs: [
          "Yes. Swap days 4 to 6 for Arba Minch, about an hour's flight south of Addis Ababa. Take a boat on Lake Chamo to see crocodiles and hippos, visit Nechisar National Park, and drive up to the Dorze villages in the highlands, known for their tall woven houses and weaving.",
          "Arba Minch suits travellers who want lakes and wildlife. Harar suits those more interested in history and city life. Both are outside current UK travel warnings.",
        ],
      },
      {
        heading: "What if the north reopens?",
        paragraphs: [
          "When the warnings for Amhara lift, the classic first-week route is Addis Ababa, Lalibela, Gondar and the Simien Mountains, linked by domestic flights. Our Lalibela and Simien guides show the current advice at the top.",
        ],
        links: [
          { label: "Lalibela travel guide", url: "/guides/lalibela-travel-guide" },
          { label: "Simien Mountains trekking guide", url: "/guides/simien-mountains-trekking-guide" },
        ],
      },
      {
        heading: "What should I book before I go?",
        paragraphs: [
          "Book the two domestic flights early, especially around Genna and Timket in January. Ethiopian Airlines often has lower domestic fares if you also fly into Ethiopia with them, so check before you buy separately. Arrange your Harar hotel and the Dire Dawa airport transfer in advance.",
        ],
        bullets: [
          "Tourist e-visa from evisa.gov.et",
          "Flights Addis Ababa to Dire Dawa and back",
          "Harar accommodation and airport transfer",
          "Travel insurance that covers medical evacuation",
        ],
        links: [{ label: "How much a trip to Ethiopia costs in 2027", url: "/guides/ethiopia-trip-cost" }, { label: "Ethiopia travel requirements", url: "/guides/ethiopia-travel-requirements" }],
      },
    ],
    relatedTourQuery: "Ethiopia",
  },
  {
    slug: "best-time-to-visit-ethiopia",
    title: "Best Time to Visit Ethiopia: A Month-by-Month Guide",
    description: "October to February is the best time for most of Ethiopia: dry highland days and the Genna and Timket festivals. The south and the Danakil run on different seasons. Here is when to go where.",
    category: "Trip planning",
    location: "Ethiopia",
    image: "/images/blue-nile-falls-ethiopia-august.jpg",
    imageAlt: "Water pours over the Blue Nile Falls near Bahir Dar, Ethiopia, sending mist over rocks in August",
    imageCredit: {
      label: "Photo by Giustino, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Blue_Nile_Falls_03.jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-09-15",
    updatedAt: "2026-12-09",
    readingMinutes: 8,
    intro: "October to February is the best time to visit most of Ethiopia. The main rains are over, highland skies are clear, and Genna (January 7) and Timket (January 19 in 2027) both fall in this window. The south and the Danakil run on different seasons, so pick your months by region, not by one national forecast.",
    advisory: { checkedAt: "2026-12-09", text: "October to February is the dry season, but most of the northern route is under travel warnings. As of early December, the UK still advises against all travel to Amhara and Tigray, which include Lalibela, Gondar, Bahir Dar, the Simien Mountains and Aksum, and the US says not to travel there. Local operators report that the area has been calm and that some northern flights are running again. Until the official advice changes, most travel insurance won't cover a trip there, so check your policy before you book.", links: northAdvisoryLinks },
    sections: [
      {
        heading: "When is the best time to visit Ethiopia?",
        paragraphs: [
          "For a first trip, go between October and February. Ethiopians divide the year into three seasons. Bega, the dry season, runs from about October to February. Belg brings shorter rains from about February to May. Kiremt, the main rainy season, runs from mid-June to mid-September and brings 50 to 80 percent of the year's rain, according to the World Bank's climate data.",
          "The difference is large. In Addis Ababa, December averages about 5 mm of rain and August about 210 mm. Most of the country's best-known sights sit in the highlands, which follow this pattern, so the dry months make road trips, treks and church visits easier.",
        ],
        bullets: [
          "First visit and the northern historical route: October to February",
          "Trekking in the Simien or Bale Mountains: October to March",
          "Danakil Depression: November to March",
          "Omo Valley: November to February, avoiding late March to June",
          "Festivals: early January for Genna and Timket, late September for Meskel",
        ],
      },
      {
        heading: "What is Ethiopia like month by month?",
        paragraphs: [
          "Here is the highland pattern, with notes where other regions differ. Festival dates are for 2027.",
        ],
        bullets: [
          "January: dry and the busiest month. Genna is January 7 and Timket January 19. Book flights and hotels months ahead.",
          "February: still dry in the highlands, warmer, with fewer visitors after Timket. A good month for trekking.",
          "March: warm and mostly dry in the north. Belg showers start in places. The Danakil starts getting very hot.",
          "April and May: belg rains, usually short afternoon showers in the highlands. The Omo Valley is at its wettest. Fasika, Ethiopian Easter, is May 2, 2027.",
          "June to August: kiremt. Heavy rain in the highlands, muddy trails, cloud on the peaks and slow roads. The Blue Nile Falls are at full flow.",
          "September: the rains ease and the hills turn green and yellow with meskel daisies. Ethiopian New Year is September 12 and Meskel September 28.",
          "October: clear and green, the best month for Simien wildflowers. The south gets a short rainy spell.",
          "November: dry across most of the country and quieter than December. The start of the Danakil season.",
          "December: the driest month in Addis. Diaspora visitors fill flights before Genna, and many Orthodox Christians keep the Advent fast.",
        ],
        links: [{ label: "Tankua's Addis Ababa weather guide for December and January", url: "/guides/addis-ababa-weather-december-january" }],
      },
      {
        heading: "When should I visit Lalibela, Gondar and the Simien Mountains?",
        paragraphs: [
          "Go between October and March. In the Simien Mountains, the rains fall mostly from June to August and often last into the first half of September. October brings green slopes and wildflowers. November to February has the clearest views but cold nights at camp.",
          "Genna in Lalibela and Timket in Gondar are the biggest events of the northern year. Rooms in both towns sell out early, and services and processions take priority over sightseeing. If you want quiet churches, go in February, March or November.",
        ],
        links: [
          { label: "Tankua's Lalibela travel guide", url: "/guides/lalibela-travel-guide" },
          { label: "Tankua's Simien Mountains trekking guide", url: "/guides/simien-mountains-trekking-guide" },
        ],
      },
      {
        heading: "When should I visit the Danakil Depression?",
        paragraphs: [
          "Go between November and March. The Danakil is one of the hottest places on earth. Daytime highs are in the high 30s °C in January and climb into the mid-40s by April. In the summer months they can pass 45 °C, and few operators run group trips then.",
          "Even in the cool season, trips start before dawn and rest through the middle of the day. Use an operator with experience in Afar who carries water, a cook and local escorts, and check the current advice for Afar before you book.",
        ],
        links: [{ label: "Tankua's Danakil Depression guide", url: "/guides/danakil-depression-travel-guide" }],
      },
      {
        heading: "When should I visit the Omo Valley and the south?",
        paragraphs: [
          "The south has its own rains. The Omo Valley has a long wet season from late March to June and a shorter one in October. Roads to the villages are dirt, and heavy rain can cut them, so the wet months mean lost days.",
          "November to February is the easiest time. June to September also works in the south, while the highlands are wet, though days are hot. Ask your operator which market days fall on your route, since those set the itinerary more than the weather does.",
        ],
      },
      {
        heading: "Is the rainy season a bad time to visit Ethiopia?",
        paragraphs: [
          "Not for every trip. From June to September, Addis Ababa has cool days with rain most afternoons. Hotels and guides are easier to book, the countryside is green, and waterfalls run at full strength.",
          "Treks and long drives are where the rain hurts. Trails turn to mud, clouds hide the views you came for, and landslides can close highland roads. If your trip is mostly Addis, the south or the east, the rainy season is fine. If it's a northern road trip or a trek, wait for October.",
        ],
      },
      {
        heading: "When are Ethiopia's main festivals in 2027?",
        paragraphs: [
          "Festival dates follow the Ethiopian calendar, so their Gregorian dates can shift by a day between years. These are the dates for 2027.",
        ],
        bullets: [
          "Genna, Ethiopian Christmas: Thursday, January 7, after an overnight service on January 6",
          "Timket, Epiphany: Tuesday, January 19, with Ketera processions on January 18",
          "Fasika, Ethiopian Easter: Sunday, May 2, after the 55-day Lent fast",
          "Enkutatash, Ethiopian New Year: Sunday, September 12",
          "Meskel: Tuesday, September 28, with the Demera bonfire the evening before",
        ],
        links: [
          { label: "Tankua's Ethiopian festivals guide", url: "/guides/ethiopian-festivals-travel-guide" },
          { label: "Tankua's Ethiopian calendar guide", url: "/guides/ethiopian-calendar-and-time-guide" },
        ],
      },
      {
        heading: "When is Ethiopia quietest?",
        paragraphs: [
          "Mid-December to late January is the peak. Diaspora families fly home for Genna and festival visitors arrive for Timket, so flights into Addis and northern hotels fill first. February, March and November give you dry weather with fewer people.",
          "June to August is the quietest stretch. It suits travelers who want Addis, the south or a relaxed pace, and who don't mind rain most afternoons.",
        ],
      },
    ],
    relatedTourQuery: "Ethiopia",
    sources: [
      { label: "World Bank Climate Change Knowledge Portal: Ethiopia current climate", url: "https://climateknowledgeportal.worldbank.org/node/1452" },
      { label: "WeatherSpark: Average weather in Addis Ababa", url: "https://weatherspark.com/y/100668/Average-Weather-in-Addis-Ababa-Ethiopia-Year-Round" },
      { label: "Brilliant Ethiopia: When to go to the Simien Mountains", url: "https://brilliant-ethiopia.com/when-to-go-to-the-simien-mountains" },
      { label: "Brilliant Ethiopia: When to visit the Omo Valley", url: "https://brilliant-ethiopia.com/when-to-visit-the-omo-valley" },
      { label: "Brilliant Ethiopia: Best time to visit the Danakil Depression", url: "https://brilliant-ethiopia.com/best-time-to-visit-the-danakil-depression" },
      { label: "Rove.me: Danakil Depression by month", url: "https://rove.me/to/ethiopia/danakil-depression" },
      { label: "Timeanddate: Ethiopia holidays 2027", url: "https://www.timeanddate.com/holidays/ethiopia/2027" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      { label: "US Embassy Addis Ababa: Security alert, November 19, 2026", url: "https://et.usembassy.gov/security-alert-u-s-embassy-addis-ababa-ethiopia-november-19-2026/" },
    ],
  },
  {
    slug: "lalibela-travel-guide",
    title: "Lalibela Travel Guide: Churches, Tickets and Practical Tips",
    description: "Lalibela's 11 rock-hewn churches need one to two full days. How the church groups fit together, what the ticket costs, what to wear, when to go and what to see nearby.",
    category: "Cultural travel",
    location: "Lalibela",
    image: "/images/pexels-ludo-van-den-nouweland-214324419-12344920.jpg",
    imageAlt: "A man in a white turban and shawl sits reading beside the carved stone walls of a Lalibela church",
    imageCredit: {
      label: "Photo by Ludo van den Nouweland, Pexels",
      url: "https://www.pexels.com/photo/12344920/",
      license: { label: "Pexels License", url: "https://www.pexels.com/license/" },
    },
    publishedAt: "2026-09-16",
    updatedAt: "2026-12-09",
    readingMinutes: 8,
    intro: "Plan at least one full day for Lalibela's 11 rock-hewn churches, and two if you can. Hire a local guide, wear shoes you can slip off, and expect the foreign visitor ticket to cost about US$50 for five days. The churches are still used for daily worship, so services come first.",
    advisory: { checkedAt: "2026-12-09", text: "Lalibela is in Amhara region. Local operators report that the town has been calm in recent weeks and that Ethiopian Airlines flights have restarted after the September suspension. The official advice hasn't changed: as of early December, the UK advises against all travel to Amhara and the US says not to travel there. Most travel insurance won't cover a trip against that advice, including medical evacuation. Check the current advice, your policy and your flight before you book.", links: northAdvisoryLinks },
    sections: [
      {
        heading: "What is Lalibela?",
        paragraphs: [
          "Lalibela is a small town in the Amhara highlands, at about 2,500 metres. It is known for 11 churches carved down into solid rock rather than built up from the ground. Tradition credits King Gebre Meskel Lalibela of the Zagwe dynasty, who ruled in the late 12th and early 13th centuries and set out to create a new Jerusalem. UNESCO listed the churches as a World Heritage Site in 1978.",
          "This is a working holy town, not a museum. Priests hold services every day, pilgrims walk here from across the country, and deacons study in the church compounds. You'll enjoy it more if you treat a visit as a guest in someone's church.",
        ],
      },
      {
        heading: "How are the Lalibela churches laid out?",
        paragraphs: [
          "The churches sit in two main groups joined by trenches, tunnels and passages, plus one church standing on its own. The northern group includes Bete Medhane Alem, thought to be the largest monolithic church in the world at about 33 by 23 metres. Next to it are Bete Maryam, Bete Meskel, Bete Denagel and Bete Golgotha-Mikael.",
          "The southeastern group includes Bete Amanuel, Bete Merkorios, Bete Abba Libanos, Bete Gabriel-Rufael and the small Bete Lehem. Bete Giyorgis, the Church of Saint George, stands apart to the west. It is cut in the shape of a cross into a pit about 15 metres deep, and it's the picture most people know.",
          "Most guides split the visit into sessions: one group in the morning, the other in the afternoon, and Bete Giyorgis as a separate stop.",
        ],
        links: [{ label: "UNESCO: Rock-Hewn Churches, Lalibela", url: "https://whc.unesco.org/en/list/18" }],
      },
      {
        heading: "How much does it cost to visit the Lalibela churches?",
        paragraphs: [
          "Several 2026 visitor guides put the ticket for foreign visitors at US$50, valid for five consecutive days and covering all 11 churches. Confirm the price at the ticket office, because fees change. Keep the ticket with you, since attendants check it at each group.",
          "A licensed guide costs extra. Agree the fee and what it covers before you start. Shoe minders at each church expect a small tip, so carry small birr notes. The churches usually close for a break around midday, roughly noon to 2 pm, so plan your sessions around it.",
        ],
        bullets: [
          "Ticket: about US$50 for five days, check locally",
          "Guide: agree the price in advance",
          "Carry small notes for shoe minders and tips",
          "Expect a midday closure of about two hours",
        ],
        links: [{ label: "Tankua's guide to money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "How many days do I need in Lalibela?",
        paragraphs: [
          "One full day covers both church groups and Bete Giyorgis at a steady pace. Two days let you split the groups, return to the churches you liked best, and add Asheton Maryam monastery. Three days leave time for Yemrehanna Kristos outside town.",
          "If you can, stay over a Sunday or a saint's day. Morning services, with chanting, drums and crowds in white, show you what the churches are for.",
        ],
      },
      {
        heading: "What should I wear and how should I behave?",
        paragraphs: [
          "Cover your shoulders and knees. Women may want a light scarf. You take your shoes off at every church door, so wear shoes that slip on and off, and bring socks: the stone floors are cold in the morning and rough in places. A small torch helps in the dark passages.",
          "Speak quietly, don't walk through a service, and follow what clergy and your guide tell you. Ask before you photograph priests or worshippers up close, and never use a flash during a service.",
        ],
        bullets: [
          "Slip-on shoes and a pair of socks",
          "Clothes that cover shoulders and knees",
          "A small torch for the tunnels",
          "Ask before photographing people",
        ],
      },
      {
        heading: "What can I see near Lalibela?",
        paragraphs: [
          "Asheton Maryam is a monastery on the mountain above town, reached through a narrow gap in the rock. The walk up takes two to three hours, or you can hire a mule. Go in the morning, carry water, and allow for the altitude.",
          "Yemrehanna Kristos is a church built of wood and stone inside a cave, unlike the rock-cut churches in town. It is about 40 to 45 km away by road, roughly an hour and a half each way by 4x4. A road only reached it in 2000, and it is still quieter than the town churches.",
        ],
        bullets: [
          "Asheton Maryam: half a day on foot or by mule",
          "Yemrehanna Kristos: half a day by 4x4",
          "Agree the price for transport, guide and entry before you set out",
        ],
      },
      {
        heading: "When is the best time to visit Lalibela?",
        paragraphs: [
          "October to February is dry, with clear days and cold nights. Genna on January 7 is Lalibela's biggest day of the year. Tens of thousands of pilgrims arrive, rooms sell out months ahead, and you'll see more worship than architecture.",
          "February, March and November are quieter and still dry. From June to September the main rains make paths slippery and the drive up from the airport slower, though the town is green and almost empty of visitors.",
        ],
        links: [{ label: "Tankua's guide to the best time to visit Ethiopia", url: "/guides/best-time-to-visit-ethiopia" }],
      },
      {
        heading: "How do I get to Lalibela?",
        paragraphs: [
          "Most visitors fly from Addis Ababa on Ethiopian Airlines. The airport is outside town, so book a transfer with your hotel. Check the flight status a few days before you travel, because northern flights have been suspended and changed at short notice.",
          "By road, Lalibela is a long two-day drive from Addis, and the route crosses parts of Amhara covered by the travel warnings. Flying is the better choice while the advice stands.",
        ],
      },
    ],
    relatedTourQuery: "Lalibela",
    sources: [
      { label: "UNESCO World Heritage Centre: Rock-Hewn Churches, Lalibela", url: "https://whc.unesco.org/en/list/18" },
      { label: "Encyclopaedia Britannica: Lalibela", url: "https://www.britannica.com/print/article/328345" },
      { label: "Wikipedia: Rock-Hewn Churches, Lalibela", url: "https://en.wikipedia.org/wiki/Rock-Hewn_Churches,_Lalibela" },
      { label: "Rough Guides: Asheton Maryam Monastery", url: "https://www.roughguides.com/destinations/africa/ethiopia/lalibela-around/around-lalibela/asheton-maryam-monastery/" },
      { label: "Lonely Planet: Yemrehanna Kristos", url: "https://www.lonelyplanet.com/ethiopia/lalibela/attractions/yemrehanna-kristos/a/poi-sig/1424842/355297" },
      { label: "Wikipedia: Yemrehana Krestos Church", url: "https://en.wikipedia.org/wiki/Yemrehana_Krestos_Church" },
      { label: "Against the Compass: Visiting Lalibela (tickets and hours)", url: "https://againstthecompass.com/en/visit-lalibela/" },
      { label: "Hilltop Lodge Lalibela: Church ticket guide", url: "https://hilltoplodgelalibela.com/lalibela-church-ticket-guide-prices-access-and-visitor-tips/" },
      { label: "Drive Ethiopia: Is it safe to travel to Lalibela?", url: "https://driveethiopia.com/blog/is-it-safe-to-travel-to-lalibela/" },
      { label: "UK FCDO: Ethiopia warnings and insurance", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
      { label: "US Embassy Addis Ababa: Security alert, November 19, 2026", url: "https://et.usembassy.gov/security-alert-u-s-embassy-addis-ababa-ethiopia-november-19-2026/" },
    ],
  },
  {
    slug: "simien-mountains-trekking-guide",
    title: "Simien Mountains Trekking Guide: Routes, Altitude and Planning",
    description: "Most Simien treks start in Debark and run 3 to 4 days to Chenek, or 7 or more to reach Ras Dashen at about 4,550 m. Routes, altitude, cold, wildlife, scouts and the current Amhara travel advice.",
    category: "Trekking",
    location: "Simien Mountains",
    image: "/images/simien-mountains-ethiopia.jpg",
    imageAlt: "Rocky peaks and green valleys in Ethiopia's Simien Mountains beneath a bank of low clouds",
    imageCredit: {
      label: "Photo by Hulivili, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Semien_Mountains_13.jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-09-17",
    updatedAt: "2026-12-16",
    readingMinutes: 8,
    intro: "Most Simien Mountains treks start at the park office in Debark, about 100 km north of Gondar. The classic trek runs 3 to 4 days to Chenek camp at around 3,600 m. Reaching Ras Dashen, Ethiopia's highest peak at about 4,550 m, takes 7 days or more. Every group walks with an armed park scout.",
    advisory: { checkedAt: "2026-12-16", text: "The Simien Mountains, Debark and Gondar are all in Amhara region. As of December 16, 2026, the UK advises against all travel to Amhara and the US says not to travel there. Most travel insurance won't cover a trip against that advice, and a mountain trek is where you'd most need medical evacuation cover. Don't pay a deposit until the advice changes, and check it again before you book.", links: northAdvisoryLinks },
    sections: [
      {
        heading: "What are the Simien Mountains?",
        paragraphs: [
          "The Simien Mountains are a high plateau in northern Ethiopia that ends in cliffs dropping more than 1,000 metres to the lowlands. Most of the trekking sits between 3,000 and 4,500 metres. The national park was set up in 1969, and UNESCO listed it as a World Heritage Site in 1978.",
          "People live and farm inside and around the park. You'll walk past villages, barley fields and herders with their animals as well as the cliffs. Expect to share the trail with farmers and their animals.",
        ],
        links: [{ label: "UNESCO: Simien National Park", url: "https://whc.unesco.org/en/list/9" }],
      },
      {
        heading: "Which Simien trek should I choose?",
        paragraphs: [
          "Pick the route by the number of days you have. The park road passes Sankaber and Chenek and runs close to Geech, so on the classic route a driver can shorten the trek or pick you up early.",
          "A day trip from Gondar covers the cliffs near Sankaber and a gelada group or two. Expect 5 to 6 hours of driving there and back, and you'll miss the early morning, when the light on the cliffs is best.",
          "The 3 to 4 day trek from Sankaber to Geech and Chenek is the one most people do. It takes in the Jinbar waterfall, the viewpoints at Imet Gogo and Saha, and the cliffs at Chenek. Daily walking is usually 5 to 7 hours.",
          "Ras Dashen needs 7 days or more. From Chenek the route crosses the Bwahit pass at about 4,200 m, drops to Ambiko camp, and climbs to the summit and back in a long day of 8 to 10 hours. This is a remote route with little vehicle support.",
        ],
        bullets: [
          "1 day: Sankaber viewpoints from Gondar",
          "3 to 4 days: Sankaber, Geech and Chenek",
          "7 days or more: Chenek, Bwahit pass, Ambiko and Ras Dashen",
        ],
      },
      {
        heading: "When is the best time to trek in the Simiens?",
        paragraphs: [
          "October to March is the dry season and the usual trekking window. October and November are green after the rains, with clear air. December and January are the driest months and the coldest at night.",
          "The main rains fall from June to September. Trails get muddy, cloud often hides the views, and some operators stop running long routes. April and May are warm and dry but hazy.",
        ],
        links: [{ label: "Best time to visit Ethiopia", url: "/guides/best-time-to-visit-ethiopia" }],
      },
      {
        heading: "How cold does it get, and what should I pack?",
        paragraphs: [
          "Nights at Geech and Chenek can drop to around freezing in December and January. In full sun at midday you may walk in a T-shirt. Plan for both on the same day.",
          "Ask your operator what they supply. Many provide tents, sleeping mats and meals, but not sleeping bags rated for cold nights. Camps have basic toilets and no showers.",
        ],
        bullets: [
          "A sleeping bag rated to about minus 5 degrees C, or confirm the operator's",
          "A warm jacket, hat and gloves for evenings",
          "A waterproof shell, even in the dry season",
          "Broken-in walking shoes or boots",
          "Sunscreen, sunglasses and a brimmed hat",
          "A headlamp, water bottles and purification tablets",
        ],
        links: [{ label: "Ethiopia packing list", url: "/guides/ethiopia-packing-list" }],
      },
      {
        heading: "How do I handle the altitude?",
        paragraphs: [
          "Chenek sits at around 3,600 m and the Bwahit pass at about 4,200 m. Going that high fast can cause altitude sickness, and fitness doesn't protect you. Spend a night or two in Gondar or Debark before you start, and walk slowly on the first day.",
          "Tell your guide at once about a headache, nausea, dizziness or unusual tiredness. If symptoms get worse, go down. On the Simien road a vehicle can usually carry you lower within a few hours.",
        ],
      },
      {
        heading: "What wildlife will I see in the Simien Mountains?",
        paragraphs: [
          "Gelada monkeys are the animal you're almost certain to see. Large groups graze on the grass at the cliff edge near Sankaber and Geech, often close to the trail. Walia ibex, a wild goat found only in these mountains, live on the steep ledges around Chenek. Early morning is the best time to spot them.",
          "Ethiopian wolves are rare here and sightings are a matter of luck, mostly on the high ground near Bwahit. Look up for lammergeiers, the large bearded vultures that ride the updrafts along the cliffs.",
          "Keep the distance your scout or guide asks for. Don't feed the animals, and don't walk into a gelada group for a photo.",
        ],
      },
      {
        heading: "Do I need a guide and a scout?",
        paragraphs: [
          "Yes. Park rules require every trekking group to walk with an armed scout from the park. Most visitors also hire a guide, a cook and mules for luggage through a tour operator or at the park office in Debark.",
          "Park entry, scout, guide, camping and mule fees are paid in Debark, and published figures differ a lot from one source to the next. Ask your operator for an itemised price that lists each of these, and check whether fees are charged per person or per group. Agree tips for the scout and crew before you set off.",
        ],
        bullets: [
          "Ask for an itemised quote: park fees, scout, guide, cook, mules, transport",
          "Confirm who supplies tents, sleeping bags and food",
          "Ask what happens if someone gets sick on day two",
        ],
      },
    ],
    relatedTourQuery: "Simien Mountains",
    sources: [
      { label: "UNESCO World Heritage Centre: Simien National Park", url: "https://whc.unesco.org/en/list/9" },
      { label: "UK FCDO: Ethiopia travel advice", url: "https://www.gov.uk/foreign-travel-advice/ethiopia" },
      { label: "US State Department: Ethiopia travel advisory", url: "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/ethiopia-travel-advisory.html" },
    ],
  },
  {
    slug: "danakil-depression-travel-guide",
    title: "Danakil Depression: Can You Visit in 2027, and What the Trip Involves",
    description: "Not right now. The UK advises against travel to Afar, the main access through Tigray is off limits, and foreigners can't currently use Afar's airports. What Dallol and Erta Ale are, how tours normally run, and what to check before you plan.",
    category: "Adventure",
    location: "Danakil Depression",
    image: "/images/pexels-atypeek-12131129.jpg",
    imageAlt: "Yellow, white and rust-coloured mineral terraces around green acid pools at Dallol in the Danakil Depression",
    publishedAt: "2026-09-18",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    intro: "You can't sensibly visit the Danakil Depression at the moment. The UK advises against all but essential travel to Afar region and against all travel near the Eritrean border and the Tigray boundary. The usual starting point, Mekele, is in Tigray, where all travel is advised against. Foreign nationals also can't currently use airports in Afar.",
    advisory: { checkedAt: "2026-12-16", text: "The UK advises against all travel within 20 km of the Eritrean border and within 50 km of the Tigray boundary, and against all but essential travel to the rest of Afar. It also says foreign nationals are currently unable to travel to airports in Afar because of restrictions by the Ethiopian authorities. Most travel insurance won't cover a trip against this advice.", links: [{ label: "UK travel advice: regional risks", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" }] },
    sections: [
      {
        heading: "What is the Danakil Depression?",
        paragraphs: [
          "The Danakil Depression is a desert basin in the Afar region of northeastern Ethiopia, near the Eritrean border. Parts of it lie more than 100 metres below sea level, and Dallol, at its centre, has among the highest average temperatures of any inhabited place on Earth.",
          "Visitors come for three things: the yellow, green and orange hot springs and salt formations at Dallol, the salt flats where Afar workers cut salt blocks by hand and load them onto camel caravans, and Erta Ale, a shield volcano that has held a lava lake in its crater for much of the past century.",
        ],
      },
      {
        heading: "Why can't I visit the Danakil right now?",
        paragraphs: [
          "Three things block it. Dallol and the salt flats sit close to the Eritrean border, inside or near the zone where the UK advises against all travel. The rest of Afar is under advice against all but essential travel. And most tours start in Mekele, in Tigray, where the UK advises against all travel.",
          "The UK also reports that foreign nationals are currently unable to travel to airports in Afar because of restrictions set by the Ethiopian authorities, which rules out flying to Semera. Travel insurance generally won't cover a trip against this advice, and the Danakil is a place where you'd need evacuation cover.",
          "If you see a tour advertised for the coming months, ask the operator how they get there, which permits they hold, and how they handle medical emergencies, then compare that with your government's current advice.",
        ],
      },
      {
        heading: "How do Danakil tours normally work?",
        paragraphs: [
          "When the region is open, trips usually last 3 or 4 days in a group of 4x4 vehicles with a cook, local Afar guides and an armed police escort, which has been required for visitors. Tours start in Mekele or, less often, Semera, the Afar regional capital.",
          "A typical trip spends one day at Dallol and the salt flats, sleeps in basic camps or village huts, and includes an evening hike of about three hours up Erta Ale to camp on the crater rim and see the lava at night. Accommodation is very basic, often a mattress under the sky.",
        ],
        bullets: [
          "Day 1: drive to the salt flats and camp",
          "Day 2: Dallol hot springs early, before the heat, then the salt caravans",
          "Day 3: drive to Erta Ale and hike to the rim at dusk",
          "Day 4: sunrise at the crater, then the drive out",
        ],
      },
      {
        heading: "When is the best time to visit the Danakil?",
        paragraphs: [
          "November to February is the only comfortable window. Daytime temperatures then are often in the 30s Celsius, and they climb well above 40 degrees from May to September. Even in the cooler months, visit Dallol early in the morning.",
        ],
      },
      {
        heading: "What should I check before booking when the region reopens?",
        paragraphs: [
          "Choose an operator that has run the trip for years and can explain exactly how it works now. Routes, permits and escorts change, and some stops may be closed.",
        ],
        bullets: [
          "Your government's current advice for Afar and Tigray, and what your insurance covers",
          "The starting point and how you get there",
          "How many vehicles, and what happens if one breaks down",
          "How much water is carried per person per day",
          "Whether a satellite phone is carried, and the evacuation plan",
          "Where you sleep each night and whether bedding is provided",
        ],
      },
      {
        heading: "How should I prepare for the heat and the volcano?",
        paragraphs: [
          "Wear loose, light clothing that covers your skin, a wide-brimmed hat and sunglasses. Drink before you're thirsty and add oral rehydration salts. For Erta Ale, bring a headlamp, closed walking shoes for sharp lava rock, and a mask or scarf for the sulphur fumes.",
          "At Dallol, stay on the paths your guide shows. The crust can be thin over hot acidic water. Don't touch the pools or take rocks or salt.",
          "Anyone with a heart condition or who struggles in heat should get medical advice before booking.",
        ],
        links: [{ label: "Ethiopia packing list", url: "/guides/ethiopia-packing-list" }],
      },
    ],
    relatedTourQuery: "Danakil",
    sources: [
      { label: "UK FCDO: Ethiopia regional risks", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/regional-risks" },
      { label: "UK FCDO: Ethiopia travel advice", url: "https://www.gov.uk/foreign-travel-advice/ethiopia" },
    ],
  },
  {
    slug: "ethiopia-packing-list",
    title: "What to Pack for Ethiopia: A Checklist by Season and Trip",
    description: "Pack layers for cold highland nights, sun protection for strong altitude sun, a scarf and slip-on shoes for churches, a Type C or F plug adapter and some cash. What changes for the rainy season, trekking, Harar and the lowlands.",
    category: "Trip planning",
    location: "Ethiopia",
    image: "/images/beautiful-woman-with-backpack-smiling-holding-binoculars.jpg",
    imageAlt: "Traveler carrying a backpack and binoculars",
    publishedAt: "2026-09-19",
    updatedAt: "2026-12-16",
    readingMinutes: 6,
    intro: "For most trips to Ethiopia, pack layers for cold mornings and evenings, sun protection, comfortable walking shoes, a scarf and slip-on shoes for church visits, a Type C or F plug adapter, and a rain jacket from June to September. Addis Ababa sits at about 2,355 metres, so nights are cool all year even when days are warm.",
    sections: [
      {
        heading: "What clothes should I pack for Ethiopia?",
        paragraphs: [
          "Plan for big swings between day and night. In Addis Ababa, December and January days reach the low to mid 20s Celsius and nights drop to single figures. Bring a fleece or light down jacket you can wear in the evening, and lighter layers for the afternoon.",
          "Ethiopia is conservative about dress. Long trousers or a long skirt and tops that cover your shoulders work everywhere, from churches to Harar's old town. Shorts are fine for hiking but stand out in town.",
        ],
        bullets: [
          "Breathable shirts and long trousers or skirts",
          "A warm mid layer: fleece or light down jacket",
          "A waterproof shell, essential from June to September",
          "A light scarf or shawl for church visits and sun",
          "Shoes you can slip off at churches and mosques",
        ],
        links: [{ label: "Addis Ababa weather in December and January", url: "/guides/addis-ababa-weather-december-january" }],
      },
      {
        heading: "What changes in the rainy season?",
        paragraphs: [
          "The main rains fall from June to September, with heavy afternoon showers in the highlands. Pack a proper rain jacket, quick-drying trousers, shoes that cope with mud, and a dry bag or plastic bags for electronics. A small umbrella is useful in the city.",
        ],
        links: [{ label: "Best time to visit Ethiopia", url: "/guides/best-time-to-visit-ethiopia" }],
      },
      {
        heading: "What shoes do I need?",
        paragraphs: [
          "Comfortable walking shoes with good grip cover city sightseeing, Entoto and Harar's uneven lanes. Add a pair of sandals or slip-ons for church visits, where you'll take your shoes off. For trekking, bring broken-in hiking boots.",
        ],
      },
      {
        heading: "What plug adapter do I need for Ethiopia?",
        paragraphs: [
          "Ethiopia uses 220 volts. Sockets usually take the European two-pin plugs, Types C and F, and some hotels also have Type L. A universal adapter covers all of these. Power cuts happen, so bring a power bank for your phone.",
        ],
      },
      {
        heading: "What health items should I bring?",
        paragraphs: [
          "Bring enough of any prescription medicine for the whole trip, with a copy of the prescription. Add a small first-aid kit with rehydration salts, something for an upset stomach, plasters and pain relief. Sunscreen and lip balm with SPF matter at altitude, where the sun is stronger than it feels.",
          "If you're going to lower areas with malaria risk, bring insect repellent and any tablets a travel clinic prescribes. Addis Ababa has no malaria.",
        ],
        links: [{ label: "Ethiopia travel requirements", url: "/guides/ethiopia-travel-requirements" }],
      },
      {
        heading: "Which documents and money should I carry?",
        paragraphs: [
          "Carry your passport, a printed copy of your e-visa approval, your travel insurance details and copies of everything on your phone. Bring some US dollars or euros in clean, recent notes to change at a bank. You can't bring more than 3,000 birr into the country.",
        ],
        bullets: [
          "Passport valid for 6 months after arrival",
          "Printed e-visa approval",
          "Insurance policy and emergency number",
          "Clean, recent US dollar or euro notes",
          "A card for ATMs and larger hotels",
        ],
        links: [{ label: "Money in Ethiopia", url: "/guides/money-in-ethiopia-birr-cash-cards-telebirr" }],
      },
      {
        heading: "Is there anything I shouldn't pack?",
        paragraphs: [
          "UK government advice says drones, satellite phones and binoculars need approval before you bring them into Ethiopia. Leave the drone at home unless an operator has arranged a permit, and ask your tour operator about binoculars for birdwatching or wildlife trips.",
        ],
        links: [{ label: "UK entry requirements for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/entry-requirements" }],
      },
      {
        heading: "What extra do I need for trekking or the lowlands?",
        paragraphs: [
          "For multi-day treks in the highlands, add a sleeping bag rated to about minus 5 degrees C unless your operator provides one, warm hat and gloves, a headlamp and water purification tablets.",
          "For hot lowland areas such as Dire Dawa, Arba Minch or the Rift Valley lakes, pack loose, light clothes that cover your skin, a wide-brimmed hat and more water than you think you'll need.",
        ],
        links: [
          { label: "Simien Mountains trekking guide", url: "/guides/simien-mountains-trekking-guide" },
          { label: "Harar travel guide", url: "/guides/harar-travel-guide" },
        ],
      },
    ],
    relatedTourQuery: "Ethiopia",
  },
  {
    slug: "ethiopia-cultural-etiquette",
    title: "Ethiopian Etiquette: Greetings, Meals, Churches and Photos",
    description: "Greet people with a handshake and take your time, eat with your right hand, cover up and take off your shoes in churches, and ask before every photo. What to expect at meals, coffee and religious sites in Ethiopia.",
    category: "Culture",
    location: "Ethiopia",
    image: "/images/ethiopian-coffee-hospitality-addis.jpg",
    imageAlt: "A woman in traditional dress prepares coffee during a ceremony in Addis Ababa, Ethiopia",
    imageCredit: {
      label: "Photo by Irene2005, Wikimedia Commons, resized",
      url: "https://commons.wikimedia.org/wiki/File:Ethiopian_coffee_ceremony_-_Addis_Ababa.jpg",
      license: { label: "CC BY 2.0", url: "https://creativecommons.org/licenses/by/2.0/" },
    },
    publishedAt: "2026-09-20",
    updatedAt: "2026-12-16",
    readingMinutes: 8,
    intro: "Ethiopian etiquette comes down to a few habits. Greet people warmly and don't rush it. Eat and pass things with your right hand. Cover your shoulders and knees and take off your shoes in churches and mosques. Ask before you photograph anyone. Ethiopia has more than 80 ethnic groups, so customs vary, and a local guide can fill in the rest.",
    sections: [
      {
        heading: "How do Ethiopians greet each other?",
        paragraphs: [
          "Greetings take time. People shake hands, often holding the handshake while they ask after your health, your family and your work. Close friends, especially men, add a light bump of the right shoulder. Answer each question and ask in return. Cutting straight to business can come across as cold.",
          "When an older person comes into the room, stand up to greet them. Some people offer a hand with the other hand touching their own forearm, which is a sign of respect. In more conservative Muslim and rural communities, some women and men don't shake hands with the opposite sex, so let the other person offer first.",
          "A few words of Amharic go a long way in Addis Ababa and the north. Selam means hello, and ameseginalehu means thank you. In Oromia, try akkam for hello and galatoomi for thank you.",
        ],
      },
      {
        heading: "How should I address people by name?",
        paragraphs: [
          "Most Ethiopians don't have a family surname. A person's second name is their father's first name. Abebe Bikila's father was named Bikila, so calling him Mr Bikila would mean addressing his father. Use the first name with a title.",
          "Ato means Mr, Weyzero means Mrs and Weyzerit means Miss. In conversation, Ato Abebe or Weyzero Tigist is polite and normal, including in offices and on the phone.",
        ],
      },
      {
        heading: "What are the table manners at an Ethiopian meal?",
        paragraphs: [
          "Meals are usually shared from one large plate of injera, the soft sour flatbread, with stews served on top. Wash your hands first. Someone often brings a jug and bowl to the table. Tear off a piece of injera with your right hand, use it to pick up the food in front of you, and don't lick your fingers.",
          "Use your right hand for eating, passing food and handing over money. The left hand is traditionally kept for hygiene.",
          "Your host may feed you a rolled mouthful by hand. This is gursha, a sign of friendship and respect. Accept it. Hosts will keep offering more food, and refusing once is expected. To stop, say you're full and leave a little food on the plate.",
        ],
        links: [{ label: "Ethiopian food guide", url: "/guides/ethiopian-food-guide" }],
      },
      {
        heading: "What should I know about fasting?",
        paragraphs: [
          "Ethiopian Orthodox Christians fast on most Wednesdays and Fridays and through several longer fasts, including about 55 days before Easter and 43 days before Genna, Ethiopian Christmas on January 7. Fasting here means a vegan diet: no meat, dairy or eggs. Many people also skip food until midday.",
          "Fasting food is easy to find and good, especially beyaynetu, a mixed plate of vegetable and lentil stews. Restaurants still serve meat to anyone who asks, so you won't go hungry. Don't press meat or drinks on someone who is fasting, and during Ramadan avoid eating or drinking in front of Muslim hosts in the daytime.",
        ],
        links: [{ label: "Fasting food before Genna", url: "/guides/ethiopian-fasting-food-before-genna" }],
      },
      {
        heading: "What happens at a coffee ceremony?",
        paragraphs: [
          "If you're invited to coffee, plan on about an hour. The host roasts green beans over charcoal, carries the smoking pan around so guests can smell it, then grinds and brews the coffee in a clay pot called a jebena. Popcorn or roasted barley often comes with it.",
          "There are usually three rounds, called abol, tona and bereka. Staying for at least the first round is polite, and staying for all three shows real appreciation. Leaving straight after one sip can read as rude.",
        ],
        links: [{ label: "The Ethiopian coffee ceremony", url: "/guides/ethiopian-coffee-ceremony-guide" }],
      },
      {
        heading: "What should I wear and do in Ethiopian churches and mosques?",
        paragraphs: [
          "Cover your shoulders and knees. Women usually cover their hair in Orthodox churches, and a light scarf, like the white netela worn by local women, does the job. Take off your shoes before going inside. Shoes you can slip on and off save time at sites like Lalibela.",
          "Some areas of a church are only for clergy, and some monasteries don't admit women. Accept these rules without argument. During a service, stay at the back and keep quiet, and don't walk in front of people who are praying. Many churches charge visitors a fee and ask for an extra fee to take photos inside.",
        ],
        bullets: [
          "Carry a scarf and shoes you can slip off",
          "Turn off the flash and switch your phone to silent",
          "Ask before photographing priests, worshippers or church interiors",
        ],
        links: [{ label: "What to wear for Genna, Timket and Shiro Meda", url: "/guides/what-to-wear-genna-timkat-shiro-meda" }],
      },
      {
        heading: "Can I take photos of people in Ethiopia?",
        paragraphs: [
          "Ask first, every time, and accept a no without bargaining. In some places, especially in the Omo Valley and at markets, people expect a small payment for a portrait. Agree the amount before you lift the camera.",
          "Be careful with children. Ask a parent, and don't hand out sweets, pens or money to get a photo. It teaches children to chase tourists. Don't photograph soldiers, police, military sites, airports or government buildings. Officers can delete your photos or hold you for questioning.",
        ],
      },
      {
        heading: "What other customs should visitors know?",
        paragraphs: [
          "Ethiopia counts time from sunrise, so 7 in the morning is 1 o'clock local time. When someone gives you a time, ask whether they mean the Ethiopian clock or the international one. The calendar is also about 7 to 8 years behind the Gregorian one.",
          "Public kissing and hugging between couples is frowned on outside nightlife areas in Addis Ababa. Bargaining is normal at markets and with some taxi drivers, but keep it friendly. Prices in shops and restaurants are fixed. In restaurants, rounding up the bill or leaving about 10 percent is a common tip.",
        ],
        links: [{ label: "Ethiopian calendar and time", url: "/guides/ethiopian-calendar-and-time-guide" }],
      },
    ],
    relatedTourQuery: "Cultural",
  },
];

export function getGuide(slug: string) {
  return travelGuides.find((guide) => guide.slug === slug);
}

/** Guides to show at the end of a guide. The next guide in the list is always one of them, so every guide gets a link. */
export function getRelatedGuides(guide: TravelGuide, count = 4) {
  const next = travelGuides[(travelGuides.indexOf(guide) + 1) % travelGuides.length];
  const linked = new Set(guide.sections.flatMap((section) => section.links?.map((link) => link.url) ?? []));
  const score = (other: TravelGuide) =>
    (other.location === guide.location ? 2 : 0) + (other.category === guide.category ? 1 : 0) - (linked.has(`/guides/${other.slug}`) ? 3 : 0);
  const closest = travelGuides
    .filter((other) => other !== guide && other !== next)
    .sort((a, b) => score(b) - score(a));
  return [...closest.slice(0, count - 1), next];
}
