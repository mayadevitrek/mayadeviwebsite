export type Stage = [place: string, meters: number, note: string];
export interface Trek {
  id: string;
  name: string;
  region: string;
  peak: string;
  summit: number;
  level: "Moderate" | "Challenging" | "Strenuous";
  type: string;
  scenery: string;
  intro: string;
  permits: string;
  access: string;
  months: number[];
  center: [number, number];
  stages: Stage[];
  price: number | null;
}
const seasons = [3, 4, 5, 10, 11];
export const treks: Trek[] = [
  {
    id: "everest",
    name: "Everest Base Camp",
    region: "Everest",
    peak: "Everest",
    summit: 8849,
    center: [86.85, 27.97],
    level: "Challenging",
    type: "Base camp",
    scenery: "Peaks",
    price: null,
    months: seasons,
    intro:
      "Follow the Dudh Koshi through Sherpa villages, past Tengboche’s monastery and onto the moraine of the Khumbu Glacier.",
    permits: "Sagarmatha National Park and Khumbu local entrance requirements",
    access: "Flight to Lukla from Kathmandu or Ramechhap",
    stages: [
      ["Phakding", 2610, "Land in Lukla and follow the river downstream."],
      [
        "Namche Bazaar",
        3440,
        "Cross the high bridges and climb through pine forest.",
      ],
      [
        "Namche Bazaar",
        3440,
        "Acclimatization day. Rest or take a short local walk.",
      ],
      ["Tengboche", 3860, "Follow the hillside toward the monastery."],
      ["Dingboche", 4410, "Pass Pangboche and walk into open alpine country."],
      [
        "Dingboche",
        4410,
        "Acclimatization day. Review symptoms and plans with your guide.",
      ],
      ["Lobuche", 4910, "Climb past the memorials at Thukla."],
      [
        "Everest Base Camp",
        5364,
        "Walk the moraine, then return to Gorak Shep for the night.",
      ],
      ["Pheriche", 4240, "Retrace the valley to lower pasture."],
      ["Namche Bazaar", 3440, "Return through the rhododendron forest."],
      ["Lukla", 2860, "Cross the suspension bridges back to Lukla."],
      ["Kathmandu", 1400, "Fly out, allowing extra days for weather delays."],
    ],
  },
  {
    id: "annapurna",
    name: "Annapurna Base Camp",
    region: "Annapurna",
    peak: "Annapurna I",
    summit: 8091,
    center: [83.88, 28.53],
    level: "Challenging",
    type: "Base camp",
    scenery: "Peaks",
    price: null,
    months: seasons,
    intro:
      "Walk from terraced foothills through a narrow bamboo gorge to a natural amphitheatre beneath Annapurna’s south face.",
    permits: "Annapurna Conservation Area entry and current TIMS rules",
    access: "Road transfer from Pokhara",
    stages: [
      ["Ghandruk", 1940, "Walk stone lanes through a Gurung village."],
      [
        "Chhomrong",
        2170,
        "Contour around terraced fields above the Modi Khola.",
      ],
      ["Bamboo", 2310, "Descend the steps and enter the forest."],
      ["Himalaya", 2920, "Follow bamboo groves toward the gorge."],
      [
        "Deurali",
        3230,
        "Take a short stage and check current avalanche advice.",
      ],
      ["Machapuchare Base Camp", 3700, "Walk into the open sanctuary."],
      [
        "Annapurna Base Camp",
        4130,
        "Watch the peaks emerge around the basin and return to Machapuchare.",
      ],
      ["Bamboo", 2310, "Retrace the gorge to the forest."],
      ["Jhinu Danda", 1780, "Climb through Chhomrong and descend to Jhinu."],
      ["Pokhara", 822, "Walk to the road and transfer to the lakeside."],
    ],
  },
  {
    id: "manaslu",
    name: "Manaslu Circuit",
    region: "Manaslu",
    peak: "Manaslu",
    summit: 8163,
    center: [84.56, 28.57],
    level: "Strenuous",
    type: "Circuit",
    scenery: "Villages",
    price: null,
    months: [4, 5, 10, 11],
    intro:
      "Trace the Budhi Gandaki into the high villages of the Nubri Valley, then cross Larkya La into the forests of the Marsyangdi.",
    permits:
      "Manaslu restricted area, Manaslu and Annapurna conservation areas and local permissions",
    access: "Road journey from Kathmandu to the Budhi Gandaki valley",
    stages: [
      ["Machha Khola", 930, "Travel by road to the river valley."],
      ["Jagat", 1340, "Walk beside the Budhi Gandaki."],
      ["Deng", 1860, "Pass small settlements beyond the gorge."],
      ["Namrung", 2630, "Climb through forest toward Nubri."],
      ["Lho", 3180, "Approach the village beneath Manaslu."],
      ["Samagaun", 3530, "Pass Shyala on the way to the broad valley."],
      ["Samagaun", 3530, "Acclimatization day. Spend time in the village."],
      ["Samdo", 3875, "Follow the valley north."],
      ["Samdo", 3875, "Acclimatization day. Check the pass with local guides."],
      ["Dharamsala", 4460, "Take a short approach to the pass shelter."],
      [
        "Larkya La",
        5106,
        "Conditions permitting, cross early and descend to Bimthang.",
      ],
      ["Tilije", 2300, "Descend through pine forest."],
      ["Dharapani", 1860, "Join the Marsyangdi valley."],
      ["Kathmandu", 1400, "Transfer via Besisahar."],
    ],
  },
  {
    id: "langtang",
    name: "Langtang Valley",
    region: "Langtang",
    peak: "Langtang Lirung",
    summit: 7227,
    center: [85.56, 28.21],
    level: "Moderate",
    type: "Valley",
    scenery: "Villages",
    price: null,
    months: [3, 4, 5, 10, 11, 12],
    intro:
      "Climb through mossy forest to open yak pastures, Tamang settlements and the monastery at Kyanjin Gompa.",
    permits: "Langtang National Park entry and current TIMS rules",
    access: "Road transfer from Kathmandu to Syabrubesi",
    stages: [
      ["Syabrubesi", 1503, "Travel north to the valley entrance."],
      ["Lama Hotel", 2480, "Follow the Langtang Khola through forest."],
      ["Ghodatabela", 3030, "Watch the gorge open into pasture."],
      ["Langtang", 3430, "Pass small farming settlements."],
      ["Kyanjin Gompa", 3870, "Follow the mani walls to Kyanjin."],
      [
        "Kyanjin Gompa",
        3870,
        "Acclimatization day. Explore the village at a comfortable pace.",
      ],
      ["Lama Hotel", 2480, "Return through Langtang and the forest."],
      ["Syabrubesi", 1503, "Descend to the roadhead."],
      ["Kathmandu", 1400, "Return by road."],
    ],
  },
  {
    id: "mustang",
    name: "Upper Mustang",
    region: "Mustang",
    peak: "Nilgiri North",
    summit: 7061,
    center: [83.96, 29.18],
    level: "Challenging",
    type: "Cultural",
    scenery: "Desert",
    price: null,
    months: [4, 5, 6, 7, 8, 9, 10],
    intro:
      "Beyond the Kali Gandaki, wind-carved red cliffs and barley fields frame the walled town of Lo Manthang.",
    permits:
      "Upper Mustang restricted area and Annapurna Conservation Area permissions",
    access: "Road or flight from Pokhara toward Jomsom",
    stages: [
      ["Kagbeni", 2810, "Approach the old lanes of Kagbeni via Jomsom."],
      ["Chele", 3050, "Pass caves above the riverbed."],
      [
        "Syangboche",
        3800,
        "Climb the dry ridges and descend toward the settlement.",
      ],
      ["Ghami", 3520, "Walk through ochre hills and terraced plots."],
      ["Tsarang", 3560, "Follow the mani wall and cross into Tsarang."],
      ["Lo La", 3950, "Look down toward Lo Manthang and descend to the town."],
      ["Lo Manthang", 3840, "Rest and visit monasteries where permitted."],
      ["Tsarang", 3560, "Return along the high valley."],
      ["Ghami", 3520, "Walk past the red cliffs."],
      ["Chele", 3050, "Return south with a road transfer over the ridges."],
      ["Jomsom", 2720, "Follow the river through Kagbeni."],
      ["Pokhara", 822, "Transfer to Pokhara, weather permitting."],
    ],
  },
  {
    id: "gokyo",
    name: "Gokyo Lakes",
    region: "Everest",
    peak: "Cho Oyu",
    summit: 8188,
    center: [86.69, 27.95],
    level: "Challenging",
    type: "Valley",
    scenery: "Lakes",
    price: null,
    months: seasons,
    intro:
      "Turn away from the main Everest trail and follow a chain of glacier-fed turquoise lakes beneath Cho Oyu.",
    permits: "Sagarmatha National Park and Khumbu local entrance requirements",
    access: "Flight to Lukla from Kathmandu or Ramechhap",
    stages: [
      ["Phakding", 2610, "Walk from Lukla beside the river."],
      ["Namche Bazaar", 3440, "Approach Namche through pine forest."],
      ["Namche Bazaar", 3440, "Acclimatization day. Explore the market town."],
      ["Phortse Thanga", 3680, "Branch off toward the Gokyo valley."],
      ["Dole", 4038, "Climb through birch forest."],
      ["Machhermo", 4470, "Walk between summer pastures."],
      [
        "Machhermo",
        4470,
        "Acclimatization day. Discuss conditions with your guide.",
      ],
      ["Gokyo", 4790, "Walk past the first lakes to the village."],
      ["Gokyo", 4790, "Spend a day by the lake below the glacier."],
      ["Dole", 4038, "Return through the high valley."],
      ["Namche Bazaar", 3440, "Follow the hillside trail toward Namche."],
      ["Lukla", 2860, "Walk down to the river and on to Lukla."],
      ["Kathmandu", 1400, "Allow for flight changes on the way back."],
    ],
  },
];
export const height = (t: Trek) => Math.max(...t.stages.map((d) => d[1]));
export const altitude = (m: number) => m.toLocaleString("en-US") + " m";
export const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(
  " ",
);
export const season = (t: Trek) =>
  t.months.map((m) => months[m - 1]).join(", ");
export const byId = (id: string) => treks.find((t) => t.id === id);
export const url = (t: Trek) => "treks/" + t.id + "/";
export const conditions = [
  "Cold, short days. Snow can close passes.",
  "Winter lingers above the forest.",
  "Spring begins lower down. Expect snow at altitude.",
  "Rhododendron season and warmer approaches.",
  "Longer days with more afternoon cloud.",
  "Monsoon builds. Road delays become more likely.",
  "Heavy rain south of the range. Consider the rain shadow.",
  "Wet approaches and landslide risk, even on the way to Mustang.",
  "Monsoon withdrawal varies by year.",
  "Often clear with busy trails and lodges.",
  "Cool, generally clear days and cold nights.",
  "Short days and increasing winter snow.",
];
