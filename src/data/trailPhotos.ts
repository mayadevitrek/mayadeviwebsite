// Captions follow the numbered photographs in public/images/trails.
export const trailPhotos: Record<string, string[] | undefined> = {
  "mustang": ["Fields outside Lo Manthang", "Stream through Kagbeni", "Kagbeni below the snowy peaks"],
  "annapurna": [
    "Rhododendrons below the Annapurna range",
    "Glacial river in a rocky valley",
    "Prayer flags beneath the peaks",
    "First light above the base camp lodge",
    "A curious goat along the trail"
  ],
  "everest": [
    "Everest Base Camp among the ice pinnacles",
    "Trekkers crossing the moraine",
    "Lodges on the slopes of Namche Bazaar",
    "A group celebration at base camp",
    "Blue rooftops above the valley",
    "The sign pointing to Everest Base Camp",
    "Mountain views from the village",
    "Porters on the high trail",
    "The runway at Lukla",
    "Trekkers gathered below the icefall",
    "A helicopter landing in the Khumbu",
    "Pack animals beside the lodges",
    "A suspension bridge above the river",
    "Prayer flags framing the mountains"
  ],
  "gokyo": [
    "Gokyo Lake beside the glacier",
    "Looking down on the lakes from the ridge",
    "Lakeside lodges in Gokyo",
    "A snowy summit above the ridge",
    "Evening light on the peaks",
    "A clear morning in the Gokyo valley"
  ],
  "langtang": [
    "Looking across Langtang Valley",
    "A grazing herd below the peaks",
    "A village beneath a sweep of blue sky",
    "The rocky path to the snow line",
    "Glacier below a cloud bank",
    "A high viewpoint above the glacier",
    "Steep walls of the Langtang valley",
    "A track through the alpine meadows",
    "Cloud shadows on the mountainsides"
  ],
  "manaslu": [
    "A glacial lake below the peaks",
    "Sun halo over the forest",
    "A quiet stop in the upper valley",
    "A rocky stream along the trail",
    "Snow on the high pass",
    "A village after snowfall"
  ]
};

export const covers: Record<string, string> = {
  "dawn": "trails/everest/8",
  "hero": "trails/langtang/6",
  "annapurna-wide": "trails/annapurna/1",
  "gokyo-wide": "trails/gokyo/1",
  "everest": "trails/everest/15",
  "annapurna": "trails/annapurna/3",
  "langtang": "trails/langtang/3",
  "manaslu": "trails/manaslu/1",
  "gokyo": "trails/gokyo/3",
  "mustang": "mustang/1",
  "bridge": "trails/everest/13",
  "namche": "trails/everest/3",
  "gompa": "trails/everest/7",
  "dingboche": "trails/everest/5",
  "caravan": "trails/everest/12",
  "tea": "trails/annapurna/4",
  "bloom": "trails/annapurna/1",
  "dal-bhat": "trails/everest/7",
  "pass": "trails/manaslu/5",
  "monastery": "trails/everest/10"
};
export const photoPath = (id: string) => covers[id] ?? id;
