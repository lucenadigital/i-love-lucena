export interface QuizQuestion {
  id: string;
  question: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export const LUCENA_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-magdayag',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin ng "magdayag"?',
    choices: [
      'Magwalis ng bakuran',
      'Maghugas ng mga pinggan o pinagkainan',
      'Magsampay ng nilabhan',
      'Magluto ng sinaing',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-kopra',
    question: 'Kung taga-Lucena ka, ano ang "kopra"?',
    choices: [
      'Sariwang buko na pang-salad',
      'Pinatuyong laman ng niyog na ginagawang langis',
      'Dahon ng niyog na ginagawang walis',
      'Matamis na latik sa kakanin',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-amama',
    question: 'Kung taga-Lucena ka, sino ang tinatawag na "Amama"?',
    choices: [
      'Ninong sa binyag',
      'Panganay na kapatid na lalaki',
      'Lolo (ama ng iyong ama o ina)',
      'Tiyuhin sa probinsya',
    ],
    correctIndex: 2,
  },
  {
    id: 'q-inana',
    question: 'Kung taga-Lucena ka, sino naman ang "Inana"?',
    choices: [
      'Lola (ina ng iyong ama o ina)',
      'Ninang sa kasal',
      'Ate o nakatatandang kapatid na babae',
      'Hipag',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-alampay',
    question: 'Kung taga-Lucena ka, ano ang "alampay"?',
    choices: [
      'Sapin sa paa kapag umuulan',
      'Telang balabal na isinasampay sa balikat',
      'Tali sa buhok ng mga babae',
      'Pamunas sa mesa pagkatapos kumain',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-chami',
    question: 'Kung taga-Lucena ka, anong sikat na pansit ang may malapot at matamis-maanghang na sarsa?',
    choices: [
      'Pansit Habhab',
      'Pansit Chami',
      'Pansit Malabon',
      'Pansit Bato',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-pasayahan',
    question: 'Kung taga-Lucena ka, anong makulay na kapistahan ang ipinagdiriwang tuwing buwan ng Mayo?',
    choices: [
      'Pahiyas Festival',
      'Niyogyugan Festival',
      'Pasayahan sa Lucena',
      'Higantes Festival',
    ],
    correctIndex: 2,
  },
  {
    id: 'q-tubal',
    question: 'Kung taga-Lucena ka, ano ang "tubal"?',
    choices: [
      'Malinis na damit sa aparador',
      'Maruming damit na lalabhan',
      'Bagong biling sapatos',
      'Basang tuwalya',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-sambalilo',
    question: 'Kung taga-Lucena ka, ano ang "sambalilo"?',
    choices: [
      'Payong',
      'Sumbrero',
      'Tsinelas',
      'Sinturon',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-perez-park',
    question: 'Kung taga-Lucena ka, saang makasaysayang parke sa tabi ng Capitol madalas tumambay ang mga pamilya?',
    choices: [
      'Burnham Park',
      'Perez Park',
      'Rizal Park',
      "People's Park",
    ],
    correctIndex: 1,
  },
    {
    id: 'q-dalahican',
    question: 'Kung taga-Lucena ka, saang barangay matatagpuan ang sikat na pantalan (port) papuntang Marinduque at Romblon, pati ang tindahan ng sariwang isda?',
    choices: [
      'Barangay Ibabang Dupay',
      'Barangay Dalahican',
      'Barangay Gulang-Gulang',
      'Barangay Cotta',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-cathedral',
    question: 'Kung taga-Lucena ka, sino ang patron ng makasaysayang katedral sa poblacion ng lungsod?',
    choices: [
      'San Luis Obispo',
      'San Fernando (St. Ferdinand)',
      'San Isidro Labrador',
      'Nuestra Señora de la Paz',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-abuyog',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin kapag sinabing "abuyog" o "inaabuyog"?',
    choices: [
      'Pinapatulog o idinuduyan ang bata',
      'Pinapagalitan nang malakas',
      'Inuutusan bumili sa tindahan',
      'Binibihisan para sa fiesta',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-balinghoy',
    question: 'Kung taga-Lucena ka, anong halamang-ugat ang tinatawag na "balinghoy"?',
    choices: [
      'Kamote',
      'Kamoteng kahoy (cassava)',
      'Gabi',
      'Ube',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-lambanog',
    question: 'Kung taga-Lucena ka, saan gawa ang tradisyonal na inuming "lambanog" ng Quezon?',
    choices: [
      'Katas ng tubo (sugarcane)',
      'Tuba o dagta ng bulaklak ng niyog',
      'Pinakuluang mais',
      'Katas ng saging na saba',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-balisongsong',
    question: 'Kung taga-Lucena ka, ano ang "balisongsong"?',
    choices: [
      'Kakaning nakabalot sa dahon ng saging na hugis apa (cone)',
      'Matulis na kutsilyo sa kusina',
      'Uri ng hangin kapag may bagyo',
      'Basket na yari sa kawayan',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-budin',
    question: 'Kung taga-Lucena ka, anong matamis na panghimagas ang gawa sa kinudkod na balinghoy (cassava) at gata na may latik o keso sa ibabaw?',
    choices: [
      'Bibingka',
      'Budin (Cassava Cake)',
      'Tikoy',
      'Puto Maya',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-guyam',
    question: 'Kung taga-Lucena ka, anong maliit na insekto ang tinatawag na "guyam"?',
    choices: [
      'Lamok',
      'Langgam',
      'Langaw',
      'IpIs',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-hulas',
    question: 'Kung taga-Lucena ka, ano ang pakiramdam kapag sinabing "hulas na hulas ka na"?',
    choices: [
      'Busog na busog sa handaan',
      'Pawisan, malagkit, at pagod sa init',
      'Giniginaw sa lamig ng ulan',
      'Antok na antok na',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-karibok',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin ng "nagkakaribok"?',
    choices: [
      'Nagkakagulo o nagmamadali nang sabay-sabay',
      'Nagtatawanan nang malakas',
      'Nag-iinuman sa kanto',
      'Natutulog nang mahimbing',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-lukban',
    question: 'Kung taga-Lucena ka, anong prutas ang tinatawag na "lukban"?',
    choices: [
      'Suha (pomelo)',
      'Dalanghita',
      'Santol',
      'Bayabas',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-minatamis-bao',
    question: 'Kung taga-Lucena ka, ano ang "minatamis na bao"?',
    choices: [
      'Coconut jam na palaman sa pandesal',
      'Matamis na saging na saba',
      'Pinatuyong mangga',
      'Kendi na gawa sa sampalok',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-mabanas',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin kapag sinabing "mabanas"?',
    choices: [
      'Mainit at maalinsangan ang panahon',
      'Maulan at maputik ang kalsada',
      'Mahangin sa tabing-dagat',
      'Madilim na ang langit',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-kalamay-hati',
    question: 'Kung taga-Lucena ka, ano ang "kalamay-hati"?',
    choices: [
      'Malagkit na kakaning luto sa gata at panutsa na may latik',
      'Sabaw ng tulya na may malunggay',
      'Pritong saging na may asukal',
      'Sinangag na may tuyo',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-tinuto',
    question: 'Kung taga-Lucena ka, anong ulam sa Quezon ang gawa sa dahon ng gabi, gata ng niyog, at tinapa o hipon?',
    choices: [
      'Tinuto / Laing',
      'Sinigang sa miso',
      'Kare-kare',
      'Pinakbet',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-sakol',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin ng "nakasakol"?',
    choices: [
      'Kumakain gamit ang kamay (naka-kamay)',
      'Nakaupo sa hagdanan',
      'Nakapayong habang naglalakad',
      'Nakatago sa likod ng pinto',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-pangkal',
    question: 'Kung taga-Lucena ka, ano ang tawag sa taong "pangkal"?',
    choices: [
      'Tamad o ayaw kumilos',
      'Masipag magtrabaho',
      'Madaldal sa kapitbahay',
      'Kuripot sa pera',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-yano',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin ng salitang "yano" sa pangungusap na "Yano ka na!"?',
    choices: [
      'Sobra ka na / Grabe ka na',
      'Halika na rito',
      'Umuwi ka na',
      'Kumain ka na',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-two-rivers',
    question: 'Kung taga-Lucena ka, anong dalawang ilog ang nakapalibot sa poblacion ng Lucena City?',
    choices: [
      'Iyam at Dumacaa',
      'Pasig at Marikina',
      'Pagsanjan at Pansipit',
      'Agno at Pampanga',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-hardinero',
    question: 'Kung taga-Lucena ka, anong sikat na kainan sa bayan ang kilala sa classic mami, siopao, at pancit ng mga batang Lucena?',
    choices: [
      'Hardinero / De Luxe',
      'Max’s Restaurant',
      'Aristocrat',
      'Savory',
    ],
    correctIndex: 0,
  },

];
