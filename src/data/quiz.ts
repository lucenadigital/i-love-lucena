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
];
