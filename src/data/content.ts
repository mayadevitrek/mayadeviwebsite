export const company = {
  name: "Maya Devi Trekking",
  website: "https://www.mayadevitrek.com/",
  email: "",
  whatsapp: "9779849380594",
};
export const team: { name: string; bio: string }[] = [];
export const stories: {
  name: string;
  country: string;
  trek: string;
  review: string;
  photo?: string;
  video?: string;
}[] = [];
export const departures: { date: string; trek: string }[] = [];
export const gallery: Record<string, string> = {
  dawn: "First light over the Khumbu as a hiker pauses above the clouds",
  bridge: "A footbridge strung with prayer flags high above a glacial river",
  gompa: "Monastery courtyard beneath a wall of snow",
  dingboche: "Stone walls and blue roofs on the valley floor",
  caravan: "A train of yaks on a rocky path above the tree line",
  tea: "A warm cup of tea at a lodge window overlooking the mountains",
  bloom: "A path through rhododendrons in full bloom",
  "dal-bhat": "A lodge lunch of rice, lentils, greens and pickles",
  pass: "A string of trekkers approaching a snow-covered pass",
  hero: "A walker watching the dawn light on a Himalayan summit",
  "annapurna-wide":
    "Prayer flags above a hillside village beneath Machapuchare at sunrise",
  "gokyo-wide": "A hiker looking out over a lake in Gokyo",
  namche: "Prayer flags above the curved terraces of Namche Bazaar",
  monastery: "Turning copper prayer wheels in the Himalayas",
  everest: "Glacial moraine and tents below Everest",
  annapurna: "A hillside path beneath Machapuchare",
  manaslu: "Forest, homes and the snowy Manaslu range",
  langtang: "Yaks grazing in the Langtang Valley",
  mustang: "White monastery against the cliffs of Mustang",
  gokyo: "Turquoise lakes below snowy summits in Gokyo",
};
export const guides: Record<string, [string, string][]> = {
  guide: [
    [
      "Entry and visas",
      "Check passport validity, visa eligibility, entry points and fees with Nepal’s Department of Immigration before booking. Arrival visas depend on nationality and travel documents. Keep physical copies of your documents.",
    ],
    [
      "Permits and local rules",
      "Confirm current park entry, TIMS, guide and restricted-area requirements with the Nepal Tourism Board and your operator. Upper Mustang and Manaslu need special arrangements in advance.",
    ],
    [
      "Getting around",
      "Plan extra nights between mountain travel and international flights. Weather can ground flights to Lukla or Jomsom. Monsoon damage can close roads and change trailheads.",
    ],
    [
      "Culture and hospitality",
      "Greet hosts with namaste. Ask before taking portraits or entering a shrine. Follow the local direction around mani stones and stupas, generally clockwise. Remove shoes when asked.",
    ],
    [
      "Responsible trekking",
      "Carry out packaging and batteries. Refill and treat water. Choose local lodges, respect quiet hours and agree fair porter loads and provisions before leaving.",
    ],
  ],
  essentials: [
    [
      "Before you pack",
      "Bring layers you can wear together, broken-in boots and dry bags. Confirm sleeping bag ratings, baggage allowances and porter limits for your departure.",
    ],
    [
      "Lodge life",
      "Rooms are usually simple. Ask about bedding, hot water, charging and toilet facilities. Carry small Nepalese rupee notes beyond the last reliable ATM.",
    ],
    [
      "Food and water",
      "Dal bhat, soups and noodles are common along established routes. Discuss allergies and dietary requirements in advance. Carry a reliable treatment method for drinking water.",
    ],
  ],
  safety: [
    [
      "Recognise altitude illness",
      "Headache with nausea, dizziness or unusual fatigue after ascent can signal altitude illness. Stop ascending with symptoms, inform your guide and seek medical advice. Descend if symptoms worsen.",
    ],
    [
      "Urgent warning signs",
      "Confusion, trouble walking straight or breathlessness at rest require immediate help. Arrange urgent assisted descent and emergency medical care. Never leave someone with symptoms alone.",
    ],
    [
      "Preparing for the trail",
      "Build up to consecutive hill walks with your pack. Practise descents, stairs and long slow climbs. Fitness does not protect against altitude illness. Discuss health and medication with a travel clinician.",
    ],
    [
      "Acclimatization and rescue",
      "Agree a conservative sleeping-height schedule, rest days, turnaround criteria and emergency communications before setting off. Check insurance covers your full altitude and evacuation. Sample stages are not ascent advice.",
    ],
  ],
  faq: [
    [
      "When should I trek?",
      "Spring and autumn are common choices. Consider the rain shadow of Upper Mustang in summer, with spare days for transport. Conditions vary from year to year.",
    ],
    [
      "Can I join a group?",
      "Ask about confirmed departures, minimum group requirements and permits for your route. The planner can also describe a private trip.",
    ],
    [
      "What does a trek cost?",
      "Request a dated written quote for your group. Check the currency, meals, transport, permits, porter support, insurance exclusions and cancellation rules.",
    ],
    [
      "Will the planner reserve my trip?",
      "No. It prepares a message you can save and share with Maya Devi Trekking. Discuss availability and terms directly before paying.",
    ],
    [
      "Can I navigate with these maps?",
      "No. Routes and elevations are illustrations for discussion. Use current local advice, appropriate navigation tools and a qualified guide.",
    ],
  ],
  about: [
    [
      "Maya Devi Trekking",
      "We’re Maya Devi Trekking, a trekking company in Nepal. The six journeys here range from the forests of Langtang to the high passes of Manaslu. Each one starts with a question about how you want to spend your time.",
    ],
    [
      "A trip shaped around you",
      "Would you trade an extra viewpoint for a morning in a village? Does someone in your group need a slower pace? Tell us what matters to you so we can talk through the route, rest days and places to stay.",
    ],
  ],
  privacy: [
    [
      "WhatsApp inquiries",
      "Choosing WhatsApp opens a wa.me link containing the answers and contact details in your draft. WhatsApp receives that text when you open the link, which may also appear in browser history. Check the message and tap Send to share it with Maya Devi Trekking. Avoid including sensitive information.",
    ],
    [
      "Your device",
      "Saved treks, comparison choices and packing progress use local storage on this browser. Remove individual items or clear this site’s data to delete them. The inquiry stays in memory until you leave or reload the planner.",
    ],
    [
      "Sharing and hosting",
      "Copying and downloading create your own copies. External websites have their own privacy practices. GitHub Pages may log requests including IP addresses. This preview has no analytics, booking server or payment collection.",
    ],
  ],
  terms: [
    [
      "Planning preview",
      "Use this site to compare ideas and draft an inquiry. No offer, booking, price or traveler agreement is created here. Get current details and written terms directly from the operator.",
    ],
    [
      "Travel decisions",
      "Illustrated landscapes, approximate heights, typical seasons and sample itineraries cannot establish real conditions or suitability. Seek current professional guidance. Never use the diagrams for navigation or rescue.",
    ],
  ],
};
export const posts: Record<
  string,
  { title: string; image: string; paragraphs: string[] }
> = {
  "two-khumbu-trails": {
    title: "Two paths out of Namche",
    image: "namche",
    paragraphs: [
      "Stand on the terraces of Namche and the trail choices look almost alike. Both follow the folds of the Khumbu, with the river well below your feet. The difference comes after the turn near Sanasa.",
      "On the base camp route the trail drops to the river before the climb to Tengboche. The monastery sits on a ridge, facing a skyline that includes Ama Dablam. Further up, trees give way to stone walls and glacial debris.",
      "The Gokyo trail turns into a quieter side valley. At its head, water takes the place of rock. If lakes are what you want to wake up beside, this is the fork to discuss with your guide. Both routes need time to acclimatize.",
    ],
  },
  "tea-house": {
    title: "An evening in a teahouse",
    image: "tea",
    paragraphs: [
      "The dining room is often the warmest space in a Himalayan lodge. Leave wet boots where your host suggests, find a seat and put in a dinner order early. A small kitchen may be feeding several groups at once.",
      "Dal bhat brings rice and lentil soup with vegetables, often with a sharp spoonful of achar. Ask what grew nearby. The answer changes with the height of the village and the time of year.",
      "Before bed, fill your water bottle, treat the water and check the morning plan. A little cash for charging, hot showers and tea can make the next stop simpler.",
    ],
  },
};
export const titles: Record<string, string> = {
  "": "Beyond the Ordinary. Into the Himalayas.",
  treks: "Explore Treks",
  saved: "Saved Treks",
  compare: "Compare Treks",
  explorer: "Himalayan Explorer",
  expedition: "Virtual Expedition",
  planner: "Plan Your Trek",
  finder: "Find Your Perfect Trek",
  upcoming: "Upcoming Treks",
  past: "Past Expeditions",
  about: "About Maya Devi Trekking",
  team: "Meet Our Team",
  stories: "Traveler Stories",
  gallery: "Photo & Video Gallery",
  guide: "Nepal Travel Guide",
  essentials: "Trekking Essentials",
  safety: "Safety & Preparation",
  blog: "Trail Journal",
  faq: "Frequently Asked Questions",
  contact: "Contact Us",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  "404": "Off the trail",
};
