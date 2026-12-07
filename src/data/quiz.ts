import type { QuizQuestion, QuizSet } from '@/lib/quiz-types';

export type { QuizQuestion, QuizSet };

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
      'Pawisan, malagkit, at pagod sa init.',
      'Malinaw na ang isip at hindi na lasing sa alak.',
      'Giniginaw sa lamig ng ulan',
      'Busog na busog sa pulutan o handaan',
    ],
    correctIndex: 1,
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
      'Mayabang.',
      'Mahangin sa tabing-dagat',
      'Madilim na ang langit',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-tinuto',
    question: 'Kung taga-Lucena ka, anong ulam sa Quezon ang gawa sa dahon ng gabi, gata ng niyog, at tinapa o hipon?',
    choices: [
      'Tinuto / Laing / Pinangat',
      'Sinigang sa miso',
      'Kare-kare',
      'Pinakbet',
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
      'Hindi marunong, walang kakayahan o mahina.',
    ],
    correctIndex: 3,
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
      'Isabang at Alitao',
      'Morong at Ransohan',
      'Talolong at Ipil',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-welcome-arch',
    question: 'Kung taga-Lucena ka, saan makikita ang arko ng may nakalagay nga "Welcome to the city of Lucena"?',
    choices: [
      'Nañagas at Luisa',
      'BJMP Dalahican Rd',
      'Quezon High at West 1',
      'Crossing Diversion Road',
    ],
    correctIndex: 2,
  },

];

export const LUCENA_QUIZ_QUESTIONS_SET_2: QuizQuestion[] = [
  {
    id: 'q-banggerahan',
    question: 'Kung taga-Lucena ka, anong bahagi ng lumang bahay ang "banggerahan"?',
    choices: [
      'Balkonahe sa harap ng bahay',
      'Lababo o patuyuan ng mga hinugasang pinggan na nakausli sa bintana',
      'Silungan ng mga alagang hayop sa silong',
      'Tagoang bodega ng mga palay at kopra',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-bilao',
    question: 'Kung taga-Lucena ka, ano ang "bilao"?',
    choices: [
      'Malaking kawa na pinaglulutuan ng kalamay',
      'Bilog at mababaw na lalagyang gawa sa nilalang kawayan',
      'Mahabang kahoy na pambayo ng palay',
      'Mangkok na gawa sa bao ng niyog',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-silong',
    question: 'Kung taga-Lucena ka, ano ang silong ng bahay?',
    choices: [
      'Balkonahe o balcony',
      'Espasyo sa ialalim ng sahig ng bahay na ginagawang imbakan o kulungan ng mga alagang hayop.',
      'Bubong ng bahay na gawa sa dahon at palapa ng mga niyog.',
      'Isang silid sa bahay na gawa sa kawayan.',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-pinais',
    question: 'Kung taga-Lucena ka, anong ulam ang "pinais"?',
    choices: [
      'Inihaw na bangus na may kamatis at sibuyas',
      'Hipon at kinudkod na buko na binalot sa dahon ng saging at pinasingawan sa gata',
      'Piniritong tulingan na ibinabad sa suka',
      'Sinabawang tulya na may malunggay',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-tamales',
    question: 'Kung taga-Lucena ka, ano ang pangunahing sangkap ng "tamales" na sikat na meryenda noon?',
    choices: [
      'Giniling na mais at gatas ng kalabaw',
      'Giniling na bigas, gata, mani, at manok o baboy na binalot sa dahon ng saging',
      'Kamoteng kahoy at asukal na pula',
      'Malagkit na bigas at ube halaya',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-puklo',
    question: 'Kung taga-Lucena ka, ano ang "salawal"?',
    choices: [
      'Pantalon ng maong.',
      'Pambahay na shorts o pang ilalim.',
      'Pormal na kasuotan ng isang babae.',
      'Kasuotan tuwing tag-lamig o tag-ulan.',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-kalamunding',
    question: 'Kung taga-Lucena ka, ano ang "karsonsilyo,"?',
    choices: [
      'Damit panloob ng dalagita.',
      'Panloob na kasuoton ng isang lalake.',
      'Costume o attire noong unang panahon.',
      'Kasuotan pampaa na pwede sa lalake at pwede din sa babae.',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-tiklis',
    question: 'Kung taga-Lucena ka, ano ang "tiklis"?',
    choices: [
      'Malaking basket na yari sa yantok o kawayan na lagayan ng gulay o prutas',
      'Maliit na kutsilyo na pambalat ng niyog',
      'Lubid na pantali sa kalabaw',
      'Sako na pinaglalagyan ng uling',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-talakitok-cotta',
    question: 'Kung taga-Lucena ka, saang barangay matatagpuan ang "Lucena Fish Port Complex"?',
    choices: [
      'Barangay Dalahican',
      'Barangay Cotta',
      'Barangay Mayao Crossing',
      'Barangay Bocohan',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-sentenaryo',
    question: 'Kung taga-Lucena ka, saang lugar sa lungsod matatagpuan ang "Lucena City Government Complex" o ang bagong City Hall?',
    choices: [
      'Barangay Kanlurang Mayao',
      'Barangay Ibabang Iyam',
      'Barangay Market View',
      'Barangay Isabang',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-tagayan',
    question: 'Kung taga-Lucena ka, sino ang "tanggero" sa isang inuman ng lambanog?',
    choices: [
      'Ang tagaluto ng pulutan',
      'Ang tagasalin at taga-abot ng baso sa bawat umiinom',
      'Ang unang nalalasing sa grupo',
      'Ang nagbabayad ng inumin',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-sinsay',
    question: 'Kung taga-Lucena ka, ano ang "bolador o burador"?',
    choices: [
      'Maliit na saranggola.',
      'Malaking saranggola.',
      'Boka-boka.',
      'Guryon',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-balisongsong',
    question: 'Kung taga-Lucena ka, ang Longganisang Lucban ay?',
    choices: [
      'Giniling na manok, maraming bawang, asin, paminta at atsuete at binalot sa bituka ng manok.',
      'Giniling na baboy at taba, maraming bawang, dahon ng oregano, asin, paminta at atsuete na binalot sa taba ng baboy.',
      'Giniling na baboy, kulay pula at matamis ang lasa.',
      'Giniling na baboy at manok na may halong bawang, asin, paminta at atsuete na binalot sa bituka ng baboy.',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-buraot',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin kapag tinawag kang "ambon" o "umaambon" sa labas?',
    choices: [
      'Malakas na bagyo',
      'Mahinang ulan',
      'Matinding sikat ng araw',
      'Makapal na hamog sa umaga',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-niyogyugan',
    question: 'Kung taga-Lucena ka, tuwing anong buwan ginaganap sa Perez Park ang provincial-wide na "Niyogyugan Festival"?',
    choices: [
      'Mayo',
      'Agosto',
      'Oktubre',
      'Enero',
    ],
    correctIndex: 1,
  },
  {
    id: 'q-burat-ka',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin ng "burat ka"?',
    choices: [
      'Mayabang ka mag-basketball.',
      'Supalpal sa basketball.',
      'Hindi marunong maglaro ng basketball.',
      'Reperi sa basketball.',
    ],
    correctIndex: 1,
  },
    {
    id: 'q-sm-lucena',
    question: 'Kung taga-Lucena ka, saang barangay matatagpuan ang SM City Lucena?',
    choices: [
      'Barangay Ibabang Dupay',
      'Barangay Gulang-Gulang',
      'Barangay Bocohan',
      'Barangay Isabang',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-quezon-high',
    question: 'Kung taga-Lucena ka, ano ang sikat na tawag ng mga lokal sa Quezon National High School (QNHS)?',
    choices: [
      'Quezon High',
      'Lucena High',
      'Capitol High',
      'Perez High',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-lucena-grand-terminal',
    question: 'Kung taga-Lucena ka, saang barangay matatagpuan ang Lucena Grand Central Terminal?',
    choices: [
      'Barangay Ilayang Dupay',
      'Barangay Dalahican',
      'Barangay Talao-Talao',
      'Barangay Ransohan',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-merchan-street',
    question: 'Kung taga-Lucena ka, saang sikat na kalye sa poblacion matatagpuan ang maraming lumang tindahan, bangko, at sakayan ng jeep?',
    choices: [
      'Quezon Avenue / Merchan Street',
      'Diversion Road',
      'Dalahican Road',
      'Eco-Tourism Road',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-kalamay-hati',
    question: 'Kung taga-Lucena ka, ano ang "papag"?',
    choices: [
      'Higaan na gawa sa pinagdugtong-dugtong na patpat ng kawayan o matibay na kahoy.',
      'Upuan na gawa sa pinagdugtong-dugtong na patpat ng kawayan o matibay na kahoy.',
      'Lamesa na gawa sa pinagdugtong-dugtong na patpat ng kawayan o matibay na kahoy.',
      'Tanggalin ang alikabok.',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-garne',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin kapag sinabing "garne"?',
    choices: [
      'Ganito',
      'Ganoon',
      'Doon sa malayo',
      'Hindi pwede',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-talao-talao',
    question: 'Kung taga-Lucena ka, aling barangay sikat sna public beach?',
    choices: [
      'Barangay Talao-Talao',
      'Barangay Ransohan',
      'Barangay Barra',
      'Barangay Dalahican',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-kiping',
    question: 'Kung taga-Lucena ka, saan gawa ang makulay na palamuting "kiping" na nakikita tuwing pista sa Quezon?',
    choices: [
      'Giniling na bigas na pinatuyo sa dahon ng kabal',
      'Makukulay na papel de hapon',
      'Pinatuyong balat ng niyog',
      'Manipis na hiwa ng kamoteng kahoy',
    ],
    correctIndex: 0,
  },
  {
    id: 'q-barik',
    question: 'Kung taga-Lucena ka, ano ang ibig sabihin ng "magbarik" o "nagbabarik"?',
    choices: [
      'Umiinom ng alak o lambanog',
      'Nagsasaka sa bukid',
      'Nangingisda sa dagat',
      'Nagluluto sa kusina',
    ],
    correctIndex: 0,
  },
];

export const QUIZ_SETS: QuizSet[] = [
  {
    id: 'lucena-vol-1',
    title: 'Lucenahin Quiz Vol. 1',
    shortLabel: 'Vol. 1',
    isPublished: true,
    questions: LUCENA_QUIZ_QUESTIONS,
  },
  {
    id: 'lucena-vol-2',
    title: 'Lucenahin Quiz Vol. 2',
    shortLabel: 'Vol. 2',
    isPublished: false, // Flip to true when ready to launch Set 2!
    questions: LUCENA_QUIZ_QUESTIONS_SET_2,
  },

];

export function getPublishedQuizSets(): QuizSet[] {
  return QUIZ_SETS.filter((set) => set.isPublished);
}