// Day numbers refer to the sample itinerary.
type Chapter = [day: number, photo: string, headline: string, copy: string];
export const chapters: Record<string, Chapter[]> = {
  everest: [
    [
      1,
      "trails/everest/13",
      "Above the river",
      "The Dudh Koshi is the colour of milk glass. On the footbridge you can feel the steps of the walker ahead.",
    ],
    [
      2,
      "trails/everest/3",
      "A town in the bend",
      "One last turn through the pines opens onto a whole amphitheatre of houses. The higher streets of Namche have the best view of the lower ones.",
    ],
    [
      4,
      "trails/everest/7",
      "On the ridge",
      "At Tengboche, the ridge is just wide enough for a monastery, a handful of lodges and a long look at Ama Dablam.",
    ],
    [
      6,
      "trails/everest/5",
      "A day to stay still",
      "Stone walls draw lines across the valley. A second night here gives you time to rest and check how you feel before going higher.",
    ],
    [
      7,
      "trails/everest/12",
      "The last pastures",
      "A bell carries further than a voice. Step aside on the uphill side of the path and let the yak train pass.",
    ],
    [
      8,
      "trails/everest/2",
      "At the foot of Everest",
      "The trail runs out in a world of ice and broken rock. Listen for the glacier. The return walk to Gorak Shep is still ahead.",
    ],
  ],
  annapurna: [
    [
      1,
      "trails/annapurna/2",
      "The foothills",
      "Smoke rises from a kitchen in Ghandruk. In the distance, the sharp line of Machapuchare catches the morning light.",
    ],
    [
      2,
      "trails/annapurna/1",
      "Steps through the forest",
      "In spring, red rhododendrons light up the canopy. The stone steps ahead have been worn smooth by generations of village traffic.",
    ],
    [
      5,
      "trails/annapurna/5",
      "A pause in the gorge",
      "A hot cup by a window. A conversation about the snow higher up. Ask your guide about the conditions ahead before setting off.",
    ],
    [
      7,
      "trails/annapurna/3",
      "The sanctuary",
      "The valley opens like a theatre. Follow the light around the snowy rim as dawn reaches the walls of Annapurna.",
    ],
    [
      8,
      "trails/annapurna/4",
      "Back below the trees",
      "The forest closes around the path again. At the end of the descent, the first spoonful of dal bhat tastes especially good.",
    ],
  ],
  manaslu: [
    [
      2,
      "trails/manaslu/4",
      "Into the gorge",
      "The river cuts straight through the mountain. The footpath has to improvise, moving from bank to bank.",
    ],
    [
      5,
      "trails/manaslu/3",
      "A first look",
      "Above the stone roofs of Lho, Manaslu rises so steeply that its summit seems to hang over the village.",
    ],
    [
      7,
      "trails/manaslu/2",
      "A quiet circuit",
      "A rest day in Samagaun leaves room for a slow village walk. Follow the local direction around prayer walls.",
    ],
    [
      9,
      "trails/manaslu/6",
      "Waiting for a window",
      "The kettle steams. Maps come out. Check the weather, your health and the state of the pass before leaving Samdo.",
    ],
    [
      11,
      "trails/manaslu/5",
      "Across Larkya La",
      "If conditions allow, an early start leads onto the high saddle. Beyond the flags the long descent towards Bimthang begins.",
    ],
  ],
  langtang: [
    [
      2,
      "trails/langtang/8",
      "The sound of water",
      "For much of the first walk, the river is easier to hear than to see through the forest.",
    ],
    [
      3,
      "trails/langtang/7",
      "Where the canopy breaks",
      "The gorge begins to widen. Look back into the trees from the edge of the first open pasture.",
    ],
    [
      5,
      "trails/langtang/2",
      "At the head of the valley",
      "The path passes between old stone walls. Yaks graze in the grass below the ice flanks of Langtang Lirung.",
    ],
    [
      6,
      "trails/langtang/3",
      "A slower morning",
      "Stay another night at Kyanjin. Ask before entering the monastery and give people space to go about their day.",
    ],
    [
      7,
      "trails/langtang/6",
      "The return path",
      "Walking in the opposite direction, you notice every little settlement you hurried past on the way up. Stop for lunch in one of them.",
    ],
  ],
  mustang: [
    [
      1,
      "mustang/2",
      "Wind in the lanes",
      "A small teahouse in Kagbeni offers shelter from the afternoon wind that works its way up the Kali Gandaki.",
    ],
    [
      3,
      "mustang/1",
      "In the rain shadow",
      "The land takes its colour from the rock. Look for pockets of vivid green where water reaches the fields.",
    ],
    [
      5,
      "mustang/3",
      "The long wall",
      "Pass the carved stones with your guide. The road to Tsarang runs through a landscape shaped by centuries of trade.",
    ],
    [
      7,
      "mustang/1",
      "Inside the old town",
      "In Lo Manthang, take a day to explore on foot. Ask your host what grows in the fields outside the town walls.",
    ],
  ],
  gokyo: [
    [
      2,
      "trails/gokyo/6",
      "A fork in the trail",
      "Namche is the meeting point. Above it, the path to the lakes turns away from the main Everest route.",
    ],
    [
      5,
      "trails/gokyo/4",
      "Up the side valley",
      "The trail rises between summer grazing grounds. At the edge of the forest the sound of bells drifts down from above.",
    ],
    [
      7,
      "trails/gokyo/2",
      "An extra morning",
      "With another night in Machhermo, the morning can start slowly. Check the plan for the next ascent with your guide.",
    ],
    [
      8,
      "trails/gokyo/3",
      "A chain of blue",
      "There is a flash of turquoise between dark moraines, then another. Follow the string of lakes towards the village.",
    ],
    [
      9,
      "trails/gokyo/1",
      "Still water",
      "Before the wind picks up, the mountains appear twice. Stay by the shore and watch the first ripples break the reflection.",
    ],
  ],
};
