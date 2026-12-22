// One row per day, ordered from morning to night. Keys are local image filenames.
export const frames = [
  [215, 289, 24, 152, 217],
  [219, 426, 44, 48, 190],
  [42, 417, 278, 330, 544],
  [496, 221, 501, 69, 210],
  [488, 84, 76, 457, 208],
  [450, 449, 448, 447, 491],
  [82, 61, 64, 452, 211],
  [487, 311, 500, 492, 586],
  [523, 46, 432, 90, 443],
  [97, 431, 589, 108, 143],
];
// The route preview and the gallery share one photograph per stage.
export const highlights = frames.map(
  (row, day) => "sanctuary/" + row[[0, 2, 2, 2, 1, 2, 0, 3, 2, 4][day]],
);
export const photos: Record<
  number,
  {
    title: string;
    author: string;
    license: string;
    terms: string;
    source: string;
  }
> = {
  "24": {
    title: "Ghandruk-234-Ortsbild-2013-gje",
    author: "Gerd Eichmann",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Ghandruk-234-Ortsbild-2013-gje.jpg",
  },
  "42": {
    title: "Tea House during Annapurna Base Camp trek, Chhomrong Hill-2994",
    author: "Bijay Chaurasia",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Tea_House_during_Annapurna_Base_Camp_trek,_Chhomrong_Hill-2994.jpg",
  },
  "44": {
    title: "Chhomrong",
    author: "Nirojsedhai",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Chhomrong.jpg",
  },
  "46": {
    title: "Intl guest house chhomrong",
    author: "Sgroey",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Intl_guest_house_chhomrong.jpg",
  },
  "48": {
    title:
      "ABC - View north from Chhomrong on the Annapurna Base Camp trek, Nepal, 2016",
    author: "Josep M. Gracia",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:ABC_-_View_north_from_Chhomrong_on_the_Annapurna_Base_Camp_trek,_Nepal,_2016.jpg",
  },
  "61": {
    title: "Annapurna Base camp with Machhapuchre view",
    author: "Nepalkismat",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Annapurna_Base_camp_with_Machhapuchre_view.jpg",
  },
  "64": {
    title: "Annapurna Base Camp evening view",
    author: "Samir Rai",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Annapurna_Base_Camp_evening_view.jpg",
  },
  "69": {
    title: "Annapurna Base Camp Trekk (211511105)",
    author: "Жанна Сорокина",
    license: "CC0",
    terms: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
    source:
      "https://commons.wikimedia.org/wiki/File:Annapurna_Base_Camp_Trekk_(211511105).jpeg",
  },
  "76": {
    title:
      "Modi river along trekking way to Annapurna Base Camp- Kaski District-3302",
    author: "Bijay chaurasia",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Modi_river_along_trekking_way_to_Annapurna_Base_Camp-_Kaski_District-3302.jpg",
  },
  "82": {
    title: "Dawn's Embrace at Annapurna Base Camp",
    author: "Gaurav Bhandari",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Dawn%27s_Embrace_at_Annapurna_Base_Camp.jpg",
  },
  "84": {
    title: "ABC - Deurali on the Annapurna Base Camp trek, Nepal, 2016",
    author: "Josep M. Gracia",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:ABC_-_Deurali_on_the_Annapurna_Base_Camp_trek,_Nepal,_2016.jpg",
  },
  "90": {
    title: "Modi Khola - panoramio",
    author: "Alexey Komarov",
    license: "CC BY 3.0",
    terms: "https://creativecommons.org/licenses/by/3.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=59155595",
  },
  "97": {
    title: "Jhinu Danda Bridge (Kadoorie Bridge)-1",
    author: "Bijay Chaurasia",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=91712494",
  },
  "108": {
    title: "Pokhara Phewa Tal 05",
    author: "Prabina Karki",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Pokhara_Phewa_Tal_05.JPG",
  },
  "143": {
    title: "Phewa Lake Pokhara 2023 (159)",
    author: "Nabin K. Sapkota",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Phewa_Lake_Pokhara_2023_(159).jpg",
  },
  "152": {
    title: "Annapurna South from Ghandruk (4525940208)",
    author: "Greg Willis from Denver, CO, usa",
    license: "CC BY-SA 2.0",
    terms: "https://creativecommons.org/licenses/by-sa/2.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=24310345",
  },
  "190": {
    title: "Fishtail and its sorrounding Seen from Chomrong",
    author: "Saroj Pandey",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=40226928",
  },
  "208": {
    title: "Night view from Annapurna Base Camp",
    author: "Bijaya2043",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Night_view_from_Annapurna_Base_Camp.JPG",
  },
  "210": {
    title: "Sangmelo5",
    author: "Sangmelo",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Sangmelo5.jpg",
  },
  "211": {
    title: "Under stars and snows",
    author: "Ummidnp",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Under_stars_and_snows.jpg",
  },
  "215": {
    title: "Early morning in ghandruk",
    author: "Anupg44",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Early_morning_in_ghandruk.jpg",
  },
  "217": {
    title: "Morning View from Ghandruk",
    author: "Ameet Ranjit Photography",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Morning_View_from_Ghandruk.jpg",
  },
  "219": {
    title: "Morning Ghandruk",
    author: "Utsab Raj Giri",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Morning_Ghandruk.jpg",
  },
  "221": {
    title: "Machhapuchhre (Mt. Fishtail) Seen from Dovan",
    author: "Saroj Pandey",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Machhapuchhre_(Mt._Fishtail)_Seen_from_Dovan.jpg",
  },
  "278": {
    title: "Forest of Annapurna conservation area",
    author: "Adheeshbikram",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Forest_of_Annapurna_conservation_area.jpg",
  },
  "289": {
    title: "Nepali dal-bhat-tarkari",
    author: "Subhashish Panigrahi",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Nepali_dal-bhat-tarkari.jpg",
  },
  "311": {
    title: "Buff Momo",
    author: "Gaurav Dhwaj Khadka",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Buff_Momo.jpg",
  },
  "330": {
    title: "Chiya",
    author: "Gaurav Dhwaj Khadka",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Chiya.jpg",
  },
  "417": {
    title: "Majestic view of Machhapuchchhre from Sinuwa",
    author: "Biman Shrestha",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Majestic_view_of_Machhapuchchhre_from_Sinuwa.jpg",
  },
  "426": {
    title: "Jhinudanda-44-Kimrong Khola-Bruecke-2013-gje",
    author: "Gerd Eichmann",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=85463961",
  },
  "431": {
    title: "Ghandruk-Jhinudanda-20-Getreideterrassen-Mulis-2013-gje",
    author: "Gerd Eichmann",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=85463203",
  },
  "432": {
    title: "Jhinudanda-06-Aufstieg-Terrassen-2013-gje",
    author: "Gerd Eichmann",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=85463921",
  },
  "443": {
    title: "Jhinudanda-10-Schneeruecken-2013-gje",
    author: "Gerd Eichmann",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=85463924",
  },
  "447": {
    title: "Mt. MachhaPuchhre as seen from the Machhapuchhre Base Camp",
    author: "Pujan Thapa",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=59279064",
  },
  "448": {
    title: "Machhapuchhre Base Camp",
    author: "Jodhani.micky",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=33011173",
  },
  "449": {
    title: "On the way to Machhapuchhre Base Camp",
    author: "Jodhani.micky",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=33011175",
  },
  "450": {
    title: "On the way to Machhapuchhre Base Camp 1",
    author: "Jodhani.micky",
    license: "CC BY-SA 3.0",
    terms: "https://creativecommons.org/licenses/by-sa/3.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=33011176",
  },
  "452": {
    title: "Sunset on Machhapuchhre from Annapurna base camp",
    author: "Nirojsedhai",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=107121830",
  },
  "457": {
    title: "View from Deurali to MBC",
    author: "MarijaGrujovska",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=49151187",
  },
  "487": {
    title: "Annapurna mbc",
    author: "Sthasourik",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Annapurna_mbc.jpg",
  },
  "488": {
    title: "ABC - Trail toward Machhapuchchhre Base Camp, Nepal, 2016",
    author: "Josep M. Gracia",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:ABC_-_Trail_toward_Machhapuchchhre_Base_Camp,_Nepal,_2016.jpg",
  },
  "491": {
    title: "Mt. Annapurna as seen from Machhapuchhre Basecamp",
    author: "Pujan Thapa",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=59279066",
  },
  "492": {
    title: "Rhododendron Forest-Annapurna Conservation area",
    author: "Nr221",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Rhododendron_Forest-Annapurna_Conservation_area.jpg",
  },
  "496": {
    title: "Annapurna forest",
    author: "Shedeur",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Annapurna_forest.jpg",
  },
  "500": {
    title: "Waterfall with niroj",
    author: "Nir gurung",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=79987456",
  },
  "501": {
    title: "Waterfall way to ABC",
    author: "Mithunkunwar9",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=167637247",
  },
  "523": {
    title: "Rhododendron forest near Tarapani (4525917050)",
    author: "Greg Willis from Denver, CO, usa",
    license: "CC BY-SA 2.0",
    terms: "https://creativecommons.org/licenses/by-sa/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Rhododendron_forest_near_Tarapani_(4525917050).jpg",
  },
  "544": {
    title: "Forest in Himalayas",
    author: "Anna Stavenskaya",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0",
    source: "https://commons.wikimedia.org/wiki/File:Forest_in_Himalayas.jpg",
  },
  "586": {
    title: "Wood stove nepal",
    author: "Sgroey",
    license: "CC BY-SA 4.0",
    terms: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/w/index.php?curid=186334677",
  },
  "589": {
    title: "Phewa Lake in Pokhara (15715573565)",
    author: "Jean-Marie Hullot from France",
    license: "CC BY 2.0",
    terms: "https://creativecommons.org/licenses/by/2.0",
    source:
      "https://commons.wikimedia.org/wiki/File:Phewa_Lake_in_Pokhara_(15715573565).jpg",
  },
};
