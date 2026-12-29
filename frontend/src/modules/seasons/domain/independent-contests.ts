import type { SeasonEvent } from './entities';

export type IndependentResult = {
  place?: string;
  prize?: string;
  nomination?: string;
  name: string;
  detail?: string;
  division?: string;
  members?: string[];
  people?: string[];
};

export type IndependentContest = {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
  location: string;
  source: string;
  sourceLabel?: string;
  additionalSources?: { url: string; label: string }[];
  standings?: string;
  team?: boolean;
  results: IndependentResult[];
};

// Rosters changed between tournaments, even for teams with identical names.
const urgenchPottosin2017 = {
  name: 'TUIT Urgench Branch #1',
  members: ['Shavkat Aminov', 'Murodjon Davronov', 'Qudrat Ibadullayev'],
  people: ['icpc-shavkat-aminov', 'icpc-murodjon-davronov', 'icpc-qudrat-ibadullayev'],
};

const awesomePottosin2020To2022 = {
  name: 'Awesome Team',
  members: ['Akmal Ashirmatov', 'Shaxzod Toshpulatov'],
  people: ['icpc-akmal-ashirmatov', 'icpc-shaxzod-toshpulatov'],
};

// Keep group prizes as ranges when the organizer didn't publish individual places.
export const independentContests: IndependentContest[] = [
  {
    id: 'revo-cup-2026',
    name: 'REVO CUP 2026',
    startDate: '2026-12-12',
    location: 'Urganch · Al-Xorazmiy universiteti',
    source: 'https://revolution.uz/blog/revo-cup-2026-a-competitive-stage-for-top-programmers',
    standings: 'https://kep.uz/contests/507/standings',
    results: [
      {
        place: '1',
        name: 'Jahongirshoh Avazxonov',
        nomination: 'First Blood',
        detail: '11 ta masala · 487 daq. · 30 mln so‘m',
        people: ['jahongirshoh-avazxonov'],
      },
      {
        place: '2',
        name: 'Yury Pisarchyk',
        nomination: 'Eng katta yoshli ishtirokchi · First Blood',
        detail: '11 ta masala · 649 daq. · 20 mln so‘m',
      },
      {
        place: '3',
        name: 'Asilbek Sunnatov',
        nomination: 'First Blood',
        detail: '10 ta masala · 521 daq. · 10 mln so‘m',
        people: ['asilbek-sunnatov'],
      },
      {
        place: '4',
        name: 'Ulug‘bek Raxmatullayev',
        nomination: 'First Blood',
        detail: '10 ta masala · 580 daq. · 2 mln so‘m',
        people: ['ulugbek-raxmatullayev'],
      },
      {
        place: '5',
        name: 'Sardor Salimov',
        nomination: 'So‘nggi qabul qilingan yechim',
        detail: '9 ta masala · 459 daq. · 2 mln so‘m',
        people: ['sardor-salimov'],
      },
      {
        place: '6',
        name: 'Muhammadqodir Muhammadov',
        nomination: 'First Blood',
        detail: '8 ta masala · 357 daq. · 2 mln so‘m',
        people: ['muhammadqodir-muhammadov'],
      },
      {
        place: '7',
        name: 'Bobosher Musurmonov',
        nomination: 'Eng yaxshi yechim',
        detail: '8 ta masala · 481 daq. · 2 mln so‘m',
        people: ['bobosher-musurmonov'],
      },
      { place: '8', name: 'Asilbek Axmatov', detail: '7 ta masala · 181 daq. · 2 mln so‘m' },
      {
        place: '9',
        name: 'Shakhzod Toshpulatov',
        detail: '7 ta masala · 192 daq. · 2 mln so‘m',
        people: ['icpc-shaxzod-toshpulatov'],
      },
      {
        place: '10',
        name: 'Rayxona Sanakulova',
        nomination: 'Eng yaxshi qiz ishtirokchi',
        detail: '7 ta masala · 237 daq. · 2 mln so‘m',
        people: ['rayxona-sanakulova'],
      },
      {
        place: '14',
        name: 'Islom Iskandarov',
        nomination: 'Eng qat’iyatli ishtirokchi',
        detail: '7 ta masala · 396 daq. · 1 mln so‘m',
        people: ['icpc-islom-iskandarov'],
      },
    ],
  },
  {
    id: 'kbtu-open-fall-2026',
    name: 'KBTU Open Fall 2026',
    startDate: '2026-11-22',
    location: 'Olmaota · Rasmiy hisobdagi O‘zbekiston jamoalari',
    source: 'https://uzicpc.uz/news/kbtu-open-fall-2026/',
    standings: 'https://codeforces.com/spectator/ranklist/420da2621998f4f2da1ef8f4d5ac68ef',
    team: true,
    results: [
      {
        place: '3',
        name: 'Three Dinosaurs',
        members: ['Husanboy Mansuraliyev', 'Mardon Hazratov', 'Muhammadayubxon Erkinov'],
        people: ['husanboy-mansuraliyev', 'mardon-hazratov', 'muhammadayubxon-erkinov'],
        detail: '7 ta masala · 1892 daq.',
      },
      {
        place: '6',
        name: 'Attack on Contest: THE LAST ATTACK',
        members: ['Davlatbek Mirokilov', 'Azizbek Ma’rufjonov', 'Shohruh Rahmatillayev'],
        people: ['icpc-davlatbek-mirokilov', 'icpc-azizbek-marufjonov', 'shohruh-rahmatillayev'],
        detail: '6 ta masala · 564 daq.',
      },
      {
        place: '16',
        name: 'One Last Plov',
        members: ['Svyatoslav Kim', 'Rafael Ashrapov', 'Kirill Rezontov'],
        people: ['icpc-svyatoslav-kim', 'icpc-rafael-ashrapov'],
        detail: '5 ta masala · 413 daq.',
      },
      {
        place: '29',
        name: 'Tomorrow’s Problem',
        members: ['Nurbaxsh Avezmuroodov', 'Raxima Uteshova', 'Durdona Akramova'],
        detail: '5 ta masala · 1175 daq.',
      },
      {
        place: '77',
        name: 'Algo arena',
        members: ['Nilufar Normurodova', 'Javohir Saimov', 'Mahmudjon Madaminov'],
        detail: '2 ta masala · 334 daq.',
      },
    ],
  },
  {
    id: 'it-park-code-cup-2026',
    name: 'IT Park Code Cup 2026',
    startDate: '2026-08-01',
    location: 'Toshkent · TATU · Jamoaviy final',
    source:
      'https://www.it-park.uz/en/itpark/news/winners-of-the-it-park-code-cup-team-contest-announced',
    team: true,
    results: [
      {
        place: '1',
        name: 'TATU',
        members: ['Davlatbek Mirokilov', 'Azizbek Ma’rufjonov', 'Shohruh Rahmatillayev'],
        people: ['icpc-davlatbek-mirokilov', 'icpc-azizbek-marufjonov', 'shohruh-rahmatillayev'],
      },
      {
        place: '2',
        name: 'Yangi O‘zbekiston universiteti',
        members: ['Mardon Hazratov', 'Muhammadayubxon Erkinov', 'Husanboy Mansuraliyev'],
        people: ['mardon-hazratov', 'muhammadayubxon-erkinov', 'husanboy-mansuraliyev'],
      },
      {
        place: '3',
        name: 'MDU Toshkent filiali',
        members: ['Svyatoslav Kim', 'Kirill Rezontov', 'Rodion Sofienkov'],
        people: ['icpc-svyatoslav-kim'],
      },
    ],
  },
  {
    id: 'robo-coders-2026',
    name: 'Robo Coders 2026',
    startDate: '2026-04-28',
    endDate: '2026-04-30',
    location: 'Toshkent · Kelajak muhandislari',
    source: 'https://yito.uz/en/projects/kelajak-muhandislari-festivali',
    results: [
      {
        place: '1',
        name: 'Davlatbek Mirokilov',
        detail: 'TATU',
        people: ['icpc-davlatbek-mirokilov'],
      },
      {
        place: '2',
        name: 'Husanboy Mansuraliyev',
        detail: 'New Uzbekistan University',
        people: ['husanboy-mansuraliyev'],
      },
      {
        place: '3',
        name: 'Ravshan Rahmiddinov',
        detail: 'TATU',
        people: ['ravshan-rahmiddinov'],
      },
    ],
  },
  {
    id: 'kbtu-open-fall-2025',
    name: 'KBTU Open Fall 2025',
    startDate: '2025-11-30',
    location: 'Olmaota va onlayn · Umumiy jadval',
    source: 'https://kbtuopen.com/archive?edition=2025%20Fall',
    standings: 'https://codeforces.com/group/CxlJiqC3dv/contest/655030/standings',
    team: true,
    results: [
      {
        place: '4',
        name: 'Don’t Panic, Sirojiddin!',
        members: ['Davlatbek Mirokilov', 'Azizbek Ma’rufjonov', 'Shohruh Rahmatillayev'],
        people: ['icpc-davlatbek-mirokilov', 'icpc-azizbek-marufjonov', 'shohruh-rahmatillayev'],
        detail: 'Hisobdan tashqari · 9 ta masala · 1418 daq.',
      },
      {
        place: '10',
        name: 'Awesome Team',
        members: ['Rafael Ashrapov', 'Svyatoslav Kim', 'Rodion Sofenkov'],
        people: ['icpc-rafael-ashrapov', 'icpc-svyatoslav-kim'],
        detail: 'Umumiy jadval · 7 ta masala · 645 daq.',
      },
    ],
  },
  {
    id: 'msitf-2025',
    name: 'MSITF 2025 · Dasturlash',
    startDate: '2025-05-29',
    endDate: '2025-06-01',
    location: 'Toshkent · G‘alaba bog‘i · Mudofaa sohasida innovatsion texnologiyalar festivali',
    source: 'https://tuit.uz/en/post/tatu-talabalari-msitf-2025-da-rekord-natijalarni-qayd-etdi',
    results: [
      { place: '1', name: 'Shohruh Rahmatillayev', people: ['shohruh-rahmatillayev'] },
      { place: '2', name: 'Davlatbek Mirokilov', people: ['icpc-davlatbek-mirokilov'] },
    ],
  },
  {
    id: 'revo-cup-2025',
    name: 'REVO CUP 2025',
    startDate: '2025-04-05',
    location: 'Urganch · Sport dasturlash',
    source: 'https://revolution.uz/uz/blog/revo-cup-2025-it-olympiad-results',
    results: [
      {
        place: '1',
        name: 'Sunatullo Hojiyev',
        detail: '12 mln so‘m',
        people: ['icpc-sunatullo-hojiyev'],
      },
      { place: '2', name: 'Asilbek Sunnatov', detail: '9 mln so‘m', people: ['asilbek-sunnatov'] },
      {
        place: '3',
        name: 'Jahonali Xaydaraliyev',
        detail: '6 mln so‘m',
        people: ['jahonali-xaydaraliyev'],
      },
      {
        place: '4–10',
        name: 'Davlatbek Mirokilov',
        nomination: 'Eng tezkor ishtirokchi',
        detail: '1 mln so‘m',
        people: ['icpc-davlatbek-mirokilov'],
      },
      {
        place: '4–10',
        name: 'Isamatdin Baybolov',
        detail: '1 mln so‘m',
        people: ['isamatdin-baybolov'],
      },
      {
        place: '4–10',
        name: 'Timur Kadirbergenov',
        detail: '1 mln so‘m',
        people: ['timur-kadirbergenov'],
      },
    ],
  },
  {
    id: 'kbtu-open-fall-2024',
    name: 'KBTU Open Fall 2024',
    startDate: '2024-12-08',
    location: 'Olmaota va onlayn · Umumiy jadval',
    source: 'https://kbtuopen.com/archive?edition=2024%20Fall',
    standings: 'https://codeforces.com/group/CxlJiqC3dv/contest/572275/standings',
    team: true,
    results: [
      {
        place: '12',
        name: 'DASH',
        members: ['Davlatbek Mirokilov', 'Azizbek Ma’rufjonov', 'Shohruh Rahmatillayev'],
        people: ['icpc-davlatbek-mirokilov', 'icpc-azizbek-marufjonov', 'shohruh-rahmatillayev'],
        detail: 'Hisobdan tashqari · 7 ta masala · 1507 daq.',
      },
    ],
  },
  {
    id: 'it-marafon-2024-1',
    name: 'IT Marafon 2024 · 1-bosqich',
    startDate: '2024-09-15',
    location: 'Onlayn · RoboContest umumiy jadvali',
    source: 'https://robocontest.uz/contests/1699',
    standings: 'https://robocontest.uz/contests/1699?tab=standings',
    results: [
      {
        place: '1',
        name: 'Jahonali Xaydaraliyev',
        people: ['jahonali-xaydaraliyev'],
        detail: '6 ta masala · 90 ball · 327 daq.',
      },
      {
        place: '2',
        name: 'Sardor Salimov',
        people: ['sardor-salimov'],
        detail: '6 ta masala · 90 ball · 343 daq.',
      },
      {
        place: '3',
        name: 'Nazarbek Baltabaev',
        detail: '6 ta masala · 90 ball · 377 daq.',
      },
      {
        place: '4',
        name: 'Timur Kadirbergenov',
        people: ['timur-kadirbergenov'],
        detail: '6 ta masala · 90 ball · 479 daq.',
      },
      {
        place: '10',
        name: 'Maqsud Baxriddinov',
        people: ['maqsud-baxriddinov'],
        detail: '5 ta masala · 70 ball · 237 daq.',
      },
      {
        place: '12',
        name: 'Bobosher Musurmonov',
        people: ['bobosher-musurmonov'],
        detail: 'Mahalliy hisobda 11-o‘rin · 4 ta masala · 60 ball · 277 daq.',
      },
    ],
  },
  {
    id: 'kep-junior-2024',
    name: 'KEP Junior Algorithmics 2024',
    startDate: '2024-07-07',
    location: 'Xorazm · IT Park · Final',
    source: 'https://t.me/KEPuzChannel/1156',
    standings: 'https://kep.uz/contests/390/standings',
    results: [
      {
        place: '1',
        name: 'Asilbek Sunnatov',
        division: 'Kattalar · 10–11-sinf',
        prize: '4 mln so‘m',
        detail: '8 ta masala · 219 daq.',
        people: ['asilbek-sunnatov'],
      },
      {
        place: '2',
        name: 'Javohir Toshtemirov',
        division: 'Kattalar · 10–11-sinf',
        prize: '3 mln so‘m',
        detail: '7 ta masala · 193 daq.',
        people: ['javohir-toshtemirov'],
      },
      {
        place: '3',
        name: 'Husanboy Mansuraliyev',
        division: 'Kattalar · 10–11-sinf',
        prize: '2 mln so‘m',
        detail: '7 ta masala · 357 daq.',
        people: ['husanboy-mansuraliyev'],
      },
      {
        place: '1',
        name: 'Timur Kadirbergenov',
        division: 'Yosh toifa · 5–9-sinf',
        prize: '3 mln so‘m',
        detail: '6 ta masala · 258 daq.',
        people: ['timur-kadirbergenov'],
      },
      {
        place: '2',
        name: 'Humoyun Abduraupov',
        division: 'Yosh toifa · 5–9-sinf',
        prize: '2 mln so‘m',
        detail: '5 ta masala · 214 daq.',
        people: ['humoyun-abduraufov'],
      },
      {
        place: '3',
        name: 'Farhodjon Ergashov',
        division: 'Yosh toifa · 5–9-sinf',
        prize: '1 mln so‘m',
        detail: '3 ta masala · 43 daq.',
      },
      {
        place: '1',
        name: 'Parvina Firuzovna',
        division: 'Arena',
        prize: '1,5 mln so‘m',
      },
      {
        place: '2',
        name: 'Timur Kadirbergenov',
        division: 'Arena',
        prize: '1 mln so‘m',
        people: ['timur-kadirbergenov'],
      },
      {
        place: '3',
        name: 'Javohir Toshtemirov',
        division: 'Arena',
        prize: '500 ming so‘m',
        people: ['javohir-toshtemirov'],
      },
      {
        name: 'Shohruh Rahmatillayev',
        division: 'Maxsus nominatsiyalar',
        detail: 'Eng yaxshi yechim (F) · Umumiy 5-o‘rin · 7 ta masala · 468 daq.',
        people: ['shohruh-rahmatillayev'],
      },
      {
        name: 'Zarnigor Raximova',
        division: 'Maxsus nominatsiyalar',
        detail: 'Dasturchi qiz · Umumiy 4-o‘rin · 7 ta masala · 451 daq.',
        people: ['zarnigor-raximova'],
      },
      {
        name: 'Diyorbek Sharofov',
        division: 'Maxsus nominatsiyalar',
        detail: 'Yosh iqtidor',
      },
      {
        name: 'Mardon Hazratov',
        division: 'Maxsus nominatsiyalar',
        detail: 'Tasodifiy sovrin · Umumiy 6-o‘rin · 7 ta masala · 472 daq.',
        people: ['mardon-hazratov'],
      },
      {
        name: 'Sarvar Saydullayev',
        division: 'Maxsus nominatsiyalar',
        detail: 'Musobaqa sensatsiyasi',
      },
      {
        name: 'Og‘abek Yo‘ldoshov',
        division: 'Maxsus nominatsiyalar',
        detail: 'Al-Xorazmiy izdoshi',
      },
    ],
  },
  {
    id: 'msitf-2024',
    name: 'MSITF 2024 · Dasturlash',
    startDate: '2024-05-02',
    endDate: '2024-05-04',
    location: 'Toshkent · G‘alaba bog‘i · Mudofaa sohasida innovatsion texnologiyalar festivali',
    source: 'https://t.me/muimiuz/5269',
    sourceLabel: 'O‘quvchilar natijalari',
    additionalSources: [
      { url: 'https://t.me/ictschooluz/12359', label: 'Al-Xorazmiy maktabi' },
      { url: 'https://t.me/muimiuz/5268', label: 'Vaucher' },
      { url: 'https://t.me/tuituz_official/20301', label: 'TATU xabari' },
      { url: 'https://t.me/newuzbekistanuniversity/2882', label: 'NewUU xabari' },
      { url: 'https://t.me/adu_uz/34213', label: 'ADU xabari' },
    ],
    results: [
      {
        division: 'O‘quvchilar',
        place: '1',
        name: 'Asilbek Sunnatov',
        people: ['asilbek-sunnatov'],
      },
      {
        division: 'O‘quvchilar',
        place: '2',
        name: 'Javohir Toshtemirov',
        people: ['javohir-toshtemirov'],
        prize: '20 mln so‘mlik vaucher',
      },
      { division: 'O‘quvchilar', place: '3', name: 'Anasxon Komilov' },
      {
        division: 'Talabalar',
        place: '2',
        name: 'TATU vakili',
        detail: 'Universitet xabarida ismi berilmagan',
      },
      {
        division: 'Talabalar',
        place: '3',
        name: 'Azamat Rustamov',
        people: ['azamat-rustamov'],
        prize: '10 mln so‘mlik vaucher',
      },
      {
        division: 'Talabalar',
        name: 'Xusanboy Sobirjonov',
        nomination: 'Dasturlash bo‘yicha faol ishtirokchi',
        detail: 'Andijon davlat universiteti',
      },
    ],
  },
  {
    id: 'terrobyte-2024',
    name: 'TERROBYTE 2024',
    startDate: '2024-04-23',
    endDate: '2024-04-25',
    location: 'Toshkent · Turin politexnika universiteti · Sport dasturlash',
    source: 'https://turin.uz/uz/terrobyte-hackathon-2024-2/',
    results: [
      {
        place: '1',
        division: 'Yosh dasturchi',
        name: 'Asilbek Sunnatov',
        detail: '8 mln so‘m',
        people: ['asilbek-sunnatov'],
      },
      {
        place: '2',
        division: 'Yosh dasturchi',
        name: 'Husanboy Mansuraliyev',
        detail: '6 mln so‘m',
        people: ['husanboy-mansuraliyev'],
      },
      {
        place: '3',
        division: 'Yosh dasturchi',
        name: 'Ulug‘bek Rahmatullayev',
        detail: '3 mln so‘m',
        people: ['ulugbek-raxmatullayev'],
      },
      {
        place: '1',
        division: 'Dasturchi qizlar',
        name: 'Zarnigor Raximova',
        detail: '8 mln so‘m',
        people: ['zarnigor-raximova'],
      },
      { place: '2', division: 'Dasturchi qizlar', name: 'Soliha Dagarova', detail: '6 mln so‘m' },
      {
        place: '3',
        division: 'Dasturchi qizlar',
        name: 'Oysha Mirzatillayeva',
        detail: '4 mln so‘m',
        people: ['oysha-mirzatillayeva'],
      },
    ],
  },
  {
    id: 'rtrm-cup-2024-students',
    name: 'RTRM Cup 2024 · Talabalar',
    startDate: '2024-03-17',
    location: 'Oflayn bosqich · 8 ta masala',
    source: 'https://robocontest.uz/contests/1393',
    standings: 'https://robocontest.uz/contests/1393?tab=standings',
    team: true,
    results: [
      { place: '1', name: 'Awesome Team', detail: '6 ta masala · 444 daq.' },
      { place: '2', name: 'AlgoExperts', detail: '5 ta masala · 455 daq.' },
      {
        place: '3',
        name: 'Never Gonna Let You Down',
        members: ['Dilshodbek Xo‘jayev', 'Dilyorbek Valijonov', 'Muhammadayubxon Erkinov'],
        people: ['dilshodbek-xojayev', 'dilyorbek-valijonov', 'muhammadayubxon-erkinov'],
        detail: '5 ta masala · 536 daq.',
      },
      {
        place: '4',
        name: 'Code Of Duty',
        members: ['Quvonchbek Umurzoqov', 'Jamshid Qodirov', 'Davlatbek Mirokilov'],
        people: ['icpc-davlatbek-mirokilov'],
        detail: '5 ta masala · 558 daq.',
      },
      {
        place: '5',
        name: 'DP... What’s DP?',
        members: ['Maqsud Baxriddinov', 'Shehroz Nurliyev', 'Azimjon Yusufov'],
        people: ['maqsud-baxriddinov'],
        detail: '4 ta masala · 271 daq.',
      },
      {
        place: '6',
        name: 'Tomorrow’s problem',
        members: ['Nurbaxsh Avezmurodov', 'Azizbek Ma’rufjonov', 'Sadriddin Dusanov'],
        people: ['icpc-azizbek-marufjonov'],
        detail: '4 ta masala · 273 daq.',
      },
      { place: '7', name: 'SamCoding', detail: '4 ta masala · 358 daq.' },
      {
        place: '8',
        name: 'B-Force',
        members: ['Azamat Rustamov', 'Bobosher Musurmonov', 'Olimjon Olimov'],
        people: ['azamat-rustamov', 'bobosher-musurmonov'],
        detail: '4 ta masala · 397 daq.',
      },
    ],
  },
  {
    id: 'rtrm-cup-2024-saralash',
    name: 'RTRM Cup 2024 · Onlayn saralash',
    startDate: '2024-03-03',
    location: 'Maktab va litsey · RoboContest umumiy jadvali',
    source: 'https://robocontest.uz/contests/1325',
    standings: 'https://robocontest.uz/contests/1325?tab=standings',
    results: [
      {
        place: '1',
        name: 'Dilyorbek Valijonov',
        detail: '6 ta masala · 1037 daq.',
        people: ['dilyorbek-valijonov'],
      },
      {
        place: '2',
        name: 'Asilbek Sunnatov',
        detail: '5 ta masala · 289 daq.',
        people: ['asilbek-sunnatov'],
      },
      {
        place: '3',
        name: 'Javohir Toshtemirov',
        detail: '4 ta masala · 248 daq.',
        people: ['javohir-toshtemirov'],
      },
      {
        place: '5',
        name: 'Mardon Hazratov',
        detail: '4 ta masala · 414 daq.',
        people: ['mardon-hazratov'],
      },
      {
        place: '7',
        name: 'Ulug‘bek Raxmatullayev',
        detail: '3 ta masala · 100 daq.',
        people: ['ulugbek-raxmatullayev'],
      },
      {
        place: '9',
        name: 'Shohruh Rahmatillayev',
        detail: '3 ta masala · 110 daq.',
        people: ['shohruh-rahmatillayev'],
      },
      {
        place: '10',
        name: 'Timur Kadirbergenov',
        detail: '3 ta masala · 114 daq.',
        people: ['timur-kadirbergenov'],
      },
    ],
  },
  {
    id: 'kelajak-oyinlari-2024',
    name: 'Kelajak o‘yinlari 2024 · Sport dasturlashi',
    startDate: '2024-02-28',
    endDate: '2024-02-29',
    location: 'Qozon · 50 nafar ishtirokchi',
    source:
      'https://newuu.uz/uz/news/our-university-student-has-been-honored-with-a-reward-of-4500-107',
    sourceLabel: 'Universitet xabari',
    additionalSources: [
      {
        url: 'https://uza.uz/oz/posts/ozbekistonlik-sportchi-kelajak-oyinlarida-2-orinni-egalladi_576060',
        label: 'O‘zA',
      },
    ],
    results: [
      {
        name: 'Bobosher Musurmonov',
        detail: '946 ball',
        prize: '4 500 AQSH dollari',
        people: ['bobosher-musurmonov'],
      },
    ],
  },
  {
    id: 'ninja-it-contest-2024',
    name: 'The Ninja IT Contest 2024',
    startDate: '2024-02-02',
    location: 'Respublika finali · 68 ishtirokchi',
    source: 'https://robocontest.uz/contests/1215',
    standings: 'https://robocontest.uz/contests/1215?tab=standings',
    results: [
      {
        place: '1',
        name: 'Asilbek Sunnatov',
        detail: '7 ta masala · 350 ball',
        people: ['asilbek-sunnatov'],
      },
      {
        place: '2',
        name: 'Husanboy Mansuraliyev',
        detail: '5 ta masala · 250 ball',
        people: ['husanboy-mansuraliyev'],
      },
      {
        place: '3',
        name: 'Javohir Toshtemirov',
        detail: '5 ta masala · 250 ball',
        people: ['javohir-toshtemirov'],
      },
      {
        place: '4',
        name: 'Ulug‘bek Rahmatullayev',
        detail: '5 ta masala · 250 ball',
        people: ['ulugbek-raxmatullayev'],
      },
      {
        place: '5',
        name: 'Eldorbek Anvarov',
        detail: '4 ta masala · 200 ball',
      },
      {
        place: '6',
        name: 'Ismoilmirzo Inoyatov',
        detail: '3 ta masala · 150 ball',
        people: ['ismoilmirzo-inoyatov'],
      },
      {
        place: '7',
        name: 'Shohruh Rahmatillayev',
        detail: '3 ta masala · 150 ball',
        people: ['shohruh-rahmatillayev'],
      },
      {
        place: '8',
        name: 'Mardon Hazratov',
        detail: '3 ta masala · 150 ball',
        people: ['mardon-hazratov'],
      },
      {
        place: '9',
        name: 'Shahzodbek Aliyev',
        detail: '3 ta masala · 150 ball',
      },
      {
        place: '10',
        name: 'Zarnigor Raximova',
        detail: '3 ta masala · 150 ball',
        people: ['zarnigor-raximova'],
      },
      {
        place: '26',
        name: 'Muhammadqodir Muhammadov',
        detail: '2 ta masala · 100 ball',
        people: ['muhammadqodir-muhammadov'],
      },
    ],
  },
  {
    id: 'ninja-it-contest-2024-saralash-1',
    name: 'The Ninja IT Contest 2024 · 1-saralash',
    startDate: '2024-01-20',
    location: 'Onlayn · RoboContest umumiy jadvali',
    source: 'https://robocontest.uz/contests/1089',
    standings: 'https://robocontest.uz/contests/1089?tab=standings',
    results: [
      {
        place: '1',
        name: 'Dilyorbek Valijonov',
        detail: '6 ta masala · 293 daq.',
        people: ['dilyorbek-valijonov'],
      },
      {
        place: '2',
        name: 'Asilbek Sunnatov',
        detail: '6 ta masala · 296 daq.',
        people: ['asilbek-sunnatov'],
      },
      {
        place: '3',
        name: 'Ulug‘bek Raxmatullayev',
        detail: '6 ta masala · 399 daq.',
        people: ['ulugbek-raxmatullayev'],
      },
      {
        place: '4',
        name: 'Shohruh Rahmatillayev',
        detail: '5 ta masala · 72 daq.',
        people: ['shohruh-rahmatillayev'],
      },
      {
        place: '6',
        name: 'Javohir Toshtemirov',
        detail: '5 ta masala · 172 daq.',
        people: ['javohir-toshtemirov'],
      },
      {
        place: '7',
        name: 'Mardon Hazratov',
        detail: '5 ta masala · 201 daq.',
        people: ['mardon-hazratov'],
      },
      {
        place: '9',
        name: 'Husanboy Mansuraliyev',
        detail: '5 ta masala · 239 daq.',
        people: ['husanboy-mansuraliyev'],
      },
    ],
  },
  {
    id: 'dg-contest-2023',
    name: 'DG Contest 2023',
    startDate: '2023-07-29',
    location: 'Raqamli avlod · Onlayn',
    source: 'https://t.me/digitalgeneration_uz/2077',
    sourceLabel: 'G‘oliblar',
    additionalSources: [
      { url: 'https://t.me/digitalgeneration_uz/2074', label: 'Musobaqa e’loni' },
    ],
    results: [
      { place: '1', name: 'Ilhombek Yusufov', prize: 'Mi Robot Vacuum-Mop 2 Lite' },
      {
        place: '2',
        name: 'Davlatbek Mirokilov',
        prize: 'Redragon MITRA klaviaturasi',
        people: ['icpc-davlatbek-mirokilov'],
      },
      {
        place: '3',
        name: 'Maqsud Baxriddinov',
        prize: 'Redragon Theseus quloqchini',
        people: ['maqsud-baxriddinov'],
      },
    ],
  },
  {
    id: 'pottosin-2022',
    name: 'Pottosin olimpiadasi 2022 · Final',
    startDate: '2022-11-19',
    endDate: '2022-11-21',
    location: 'Onlayn · Novosibirsk davlat universiteti',
    source: 'https://olympic.nsu.ru/widesiberia/2022/news',
    standings: 'https://olympic.nsu.ru/files/final_results_5.pdf',
    team: true,
    results: [
      {
        ...awesomePottosin2020To2022,
        place: '20',
        detail: 'III darajali diplom · 5 ta masala · 1165 daq.',
      },
    ],
  },
  {
    id: 'newuu-2022',
    name: 'NewUU dasturlash musobaqasi 2022',
    startDate: '2022-11-04',
    location: 'Toshkent · Yangi O‘zbekiston universiteti',
    source: 'https://t.me/newuzbekistanuniversity/1504',
    sourceLabel: 'Universitet xabari',
    results: [
      {
        place: '1',
        name: 'Azamat Rustamov',
        people: ['azamat-rustamov'],
        detail: 'Barcha masalalarni xatosiz yechgan',
      },
    ],
  },
  {
    id: 'it-marafon-2022',
    name: 'IT Marafon 2022',
    startDate: '2022-06-05',
    location: 'III bosqich · Jamoaviy final · 18–25 yosh',
    source: 'https://robocontest.uz/blog/6',
    standings: 'https://robocontest.uz/contests/138?tab=standings',
    team: true,
    results: [
      {
        place: '1',
        name: 'MimCpAs',
        prize: '15 mln so‘m',
        members: ['Husayn Hasanov', 'Jamshidxon Qodirov', 'Nazarbek Boltabayev'],
        people: ['icpc-husayn-hasanov-tuit', 'icpc-jamshidxon-qodirov', 'icpc-nazarbek-boltabayev'],
        detail: '8 ta masala · 536 daq.',
      },
      {
        place: '2',
        name: 'AlgoExperts',
        prize: '12 mln so‘m',
        detail: '7 ta masala · 499 daq.',
      },
      {
        place: '3',
        name: 'Awesome Team',
        prize: '9 mln so‘m',
        members: ['Shakhzod Toshpulatov', 'Akmal Ashirmatov', 'Igor Dostavalov'],
        people: ['icpc-shaxzod-toshpulatov', 'icpc-akmal-ashirmatov'],
        detail: '7 ta masala · 546 daq.',
      },
    ],
  },
  {
    id: 'it-park-cup-2021',
    team: true,
    name: 'IT Park Cup 2021',
    startDate: '2021-12-19',
    location: 'Astrum IT Academy · ICPC Uzbekistan bilan birgalikda',
    source: 'https://www.it-park.uz/en/itpark/news/it-park-cup-2021-is-over-who-is-the-winner',
    results: [
      {
        place: '1',
        name: 'MSU AWESOME TEAM',
        members: ['Akmal Ashirmatov', 'Shakhzod Toshpulatov', 'Igor Dostavalov'],
        detail: '6 500 AQSH dollari',
        people: ['icpc-akmal-ashirmatov', 'icpc-shaxzod-toshpulatov'],
      },
      {
        place: '2',
        name: 'Blizzard',
        members: ['Sunatullo Hojiyev', 'Dilshodbek Xo‘jayev'],
        detail: '3 500 AQSH dollari',
        people: ['icpc-sunatullo-hojiyev', 'dilshodbek-xojayev'],
      },
    ],
  },
  {
    id: 'pottosin-2021',
    name: 'Pottosin olimpiadasi 2021 · Final',
    startDate: '2021-11-05',
    endDate: '2021-11-08',
    location: 'Onlayn · Novosibirsk davlat universiteti',
    source: 'https://olympic.nsu.ru/widesiberia/2021/news',
    standings: 'https://olympic.nsu.ru/files/final_results_4.pdf',
    team: true,
    results: [{ ...awesomePottosin2020To2022, place: '40' }],
  },
  {
    id: 'rucode-3-2021',
    name: 'RuCode 3.0',
    startDate: '2021-04-25',
    location: 'Algoritmik dasturlash · C/D divizioni',
    source:
      'https://www.it-park.uz/uz/itpark/news/dasturlash-bo-yicha-rucode-3-0-xalqaro-festivali-o-z-yakuniga-yetdi-o-zbekistondan-kimlar-g-olib-bo-ldi',
    team: true,
    results: [
      {
        name: 'complexissimus',
        place: '12',
        members: ['Asadullo Ganiev', 'Ulug‘bek Abdimanabov', 'Doniyorbek O‘rinboyev'],
        people: ['icpc-asadullo-ganiev'],
        detail: 'C/D divizioni · 284 jamoa · G‘olib diplomi',
      },
    ],
  },
  {
    id: 'men-yosh-dasturchiman-2021',
    name: 'Men yosh dasturchiman 2021',
    startDate: '2021-04-12',
    location: 'Toshkent · TATU sovrindorlari',
    source: 'https://tuit.uz/post/men-yosh-dasturchiman-shiori-osti',
    results: [
      { place: '1', name: 'Husayn Hasanov', people: ['icpc-husayn-hasanov-tuit'] },
      { place: '2', name: 'Asadullo Ganiev', people: ['icpc-asadullo-ganiev'] },
      { place: '2', name: 'Ulug‘bek Abdimanabov' },
    ],
  },
  {
    id: 'it-marafon-2021',
    name: 'IT Marafon 2021',
    startDate: '2021-01-27',
    location: 'II bosqich finali · Yakka tartibda',
    source: 'https://robocontest.uz/contests/44',
    standings: 'https://robocontest.uz/contests/44?tab=standings',
    results: [
      {
        place: '1',
        name: 'Umidjon Odiljonov',
        detail: '7 ta masala · 70 ball',
      },
      {
        place: '2',
        name: 'Maqsud Baxriddinov',
        people: ['maqsud-baxriddinov'],
        detail: '6 ta masala · 60 ball',
      },
      {
        place: '3',
        name: 'Jasurbek Nurmuhammedov',
        detail: '4 ta masala · 40 ball',
      },
    ],
  },
  {
    id: 'it-park-cup-2020',
    name: 'IT Park Cup 2020',
    startDate: '2020-12-06',
    location: 'Onlayn · Yakka tartibda',
    source:
      'https://www.it-park.uz/uz/itpark/news/one-million-uzbek-coders-loyihasining-bir-yilligi-va-tanlov-g-oliblari-qay-tarzda-o-tdi',
    results: [
      {
        division: 'A · Kattalar',
        place: '1',
        name: 'Sunatullo Hojiyev',
        detail: '10 000 AQSH dollari',
        people: ['icpc-sunatullo-hojiyev'],
      },
      {
        division: 'A · Kattalar',
        place: '2',
        name: 'Nazarbek Boltabayev',
        detail: '6 000 AQSH dollari',
        people: ['icpc-nazarbek-boltabayev'],
      },
      {
        division: 'A · Kattalar',
        place: '3',
        name: 'Asadullo Ganiev',
        detail: '4 000 AQSH dollari',
        people: ['icpc-asadullo-ganiev'],
      },
      {
        place: '1',
        name: 'Dilshodbek Xo‘jaqulov',
        division: 'B · Bolalar',
        detail: '5 000 AQSH dollari',
        people: ['dilshodbek-xojayev'],
      },
      {
        place: '2',
        name: 'Azimjon O‘rinov',
        division: 'B · Bolalar',
        detail: '3 000 AQSH dollari',
      },
      {
        place: '3',
        name: 'Yuliya Fayzieva',
        division: 'B · Bolalar',
        detail: '2 000 AQSH dollari',
      },
    ],
  },
  {
    id: 'pottosin-2020',
    name: 'Pottosin olimpiadasi 2020 · Final',
    startDate: '2020-10-30',
    endDate: '2020-11-02',
    location: 'Onlayn · Novosibirsk davlat universiteti',
    source: 'https://olympic.nsu.ru/widesiberia/2020/news',
    standings: 'https://olympic.nsu.ru/files/final_results_1.pdf',
    team: true,
    results: [{ ...awesomePottosin2020To2022, place: '75' }],
  },
  {
    id: 'rucode-2-2020',
    name: 'RuCode 2.0',
    startDate: '2020-10-04',
    location: 'Algoritmik dasturlash · C divizioni',
    source: 'https://static.tuit.uz/uploads/1/sG18DN8MUXcNF8vTJZfdYd1s1yBrxHpX.png',
    team: true,
    results: [
      {
        name: 'Optic white',
        members: ['Asadullo Ganiev', 'Ulug‘bek Abdimanabov', 'Xurshid Jo‘rayev'],
        people: ['icpc-asadullo-ganiev'],
        detail: 'C divizioni · Sovrindor diplomi',
      },
    ],
  },
  {
    id: 'respublika-onlayn-2020',
    name: 'Davlat inspeksiyasining onlayn musobaqasi 2020',
    startDate: '2020-04-26',
    endDate: '2020-05-09',
    location: 'Ta’lim sifatini nazorat qilish davlat inspeksiyasi · 72 finalchi · 10 ta masala',
    source: 'https://tuit.uz/en/post/onlayn-musobaqaning-goliblari',
    standings: 'https://contest.yandex.ru/contest/18299/standings/',
    results: [
      {
        place: '1',
        name: 'Husayn Hasanov',
        people: ['icpc-husayn-hasanov-tuit'],
        division: 'Talabalar',
        detail: 'Umumiy 1-o‘rin · 8 ta masala · 1308 daq.',
      },
      {
        place: '2',
        name: 'Nazarbek Boltabayev',
        people: ['icpc-nazarbek-boltabayev'],
        division: 'Talabalar',
        detail: 'Umumiy 3-o‘rin · 7 ta masala · 1034 daq.',
      },
      {
        place: '3',
        name: 'Asadullo Ganiev',
        people: ['icpc-asadullo-ganiev'],
        division: 'Talabalar',
        detail: 'Umumiy 5-o‘rin · 6 ta masala · 520 daq.',
      },
      {
        place: '4',
        name: 'Xurshid Jo‘rayev',
        division: 'Talabalar',
        detail: 'Umumiy 6-o‘rin · 6 ta masala · 606 daq.',
      },
      {
        place: '5',
        name: 'Jamshidxon Qodirov',
        people: ['icpc-jamshidxon-qodirov'],
        division: 'Talabalar',
        detail: 'Umumiy 8-o‘rin · 5 ta masala · 526 daq.',
      },
      {
        place: '1',
        name: 'Maqsud Baxriddinov',
        people: ['maqsud-baxriddinov'],
        division: 'O‘quvchilar',
        detail: 'Umumiy 10-o‘rin · 5 ta masala · 677 daq.',
      },
      {
        place: '2',
        name: 'Dilshodbek Xo‘jaqulov',
        people: ['dilshodbek-xojayev'],
        division: 'O‘quvchilar',
        detail: 'Umumiy 19-o‘rin · 4 ta masala · 258 daq.',
      },
      {
        place: '3',
        name: 'Azimjon O‘rinov',
        division: 'O‘quvchilar',
        detail: 'Umumiy 22-o‘rin · 3 ta masala · 235 daq.',
      },
      {
        place: '1',
        name: 'Sunatullo Hojiyev',
        people: ['icpc-sunatullo-hojiyev'],
        division: 'Fuqarolar',
        detail: 'Umumiy 2-o‘rin · 7 ta masala · 681 daq.',
      },
      {
        place: '2',
        name: 'Saidjalol Hasanov',
        division: 'Fuqarolar',
        detail: 'Umumiy 4-o‘rin · 7 ta masala · 1052 daq.',
      },
      {
        place: '3',
        name: 'Xo‘jamurod Murtozaqulov',
        division: 'Fuqarolar',
        detail: 'Umumiy 7-o‘rin · 5 ta masala · 477 daq.',
      },
    ],
  },
  {
    id: 'westminster-open-spring-2019',
    name: 'Westminster Open Spring 2019',
    startDate: '2019-05-21',
    endDate: '2019-05-22',
    location: 'Toshkent · WIUT · Tanlangan ishtirokchilar',
    source: 'https://uzicpc.uz/hall-of-fame/',
    results: [
      {
        place: '2',
        name: 'Shakhzod Toshpulatov',
        detail: 'MDU Toshkent filiali',
        people: ['icpc-shaxzod-toshpulatov'],
      },
      {
        place: '2',
        name: 'Evgeniy Pak',
        detail: 'MDU Toshkent filiali',
        people: ['icpc-evgeniy-pak'],
      },
      {
        place: '3',
        name: 'Ulug‘bek Abdimanabov',
        detail: 'TATU',
        people: ['icpc-ulugbek-abdimanabov'],
      },
    ],
  },
  {
    id: 'bsuir-open-2019-yarim-final',
    name: 'BSUIR Open 2019 · Yarim final',
    startDate: '2019-03-20',
    location: 'Belarus · O‘zbekiston jamoalari',
    source: 'https://clist.by/event/9th-bsuir-open-programming-championship/teams/',
    standings: 'https://official.contest.yandex.ru/bsuir2019/contest/12360/standings/?p=2',
    team: true,
    results: [
      {
        place: '70',
        name: 'TUIT Urganch Branch Masters',
        members: ['Shavkat Aminov', 'Murodjon Davronov', 'Islom Iskandarov'],
        people: ['icpc-shavkat-aminov', 'icpc-murodjon-davronov', 'icpc-islom-iskandarov'],
        detail: '4 ta masala · 751 daq. · Murabbiy Nodirbek Sadullayev',
      },
      {
        place: '77',
        name: 'OWLDroid',
        members: ['Husayn Hasanov', 'Jamshidxon Qodirov', 'Ganiev'],
        people: ['icpc-husayn-hasanov-tuit', 'icpc-jamshidxon-qodirov'],
        detail: '4 ta masala · 907 daq.',
      },
      {
        place: '91',
        name: 'Tashkent U of IT',
        members: ['Ulug‘bek Abdimanabov', 'Sirojiddin Abdukarimov', 'Berdiqulov'],
        people: ['icpc-ulugbek-abdimanabov', 'icpc-sirojiddin-abdukarimov'],
        detail: '3 ta masala · 481 daq.',
      },
      {
        place: '98',
        name: 'ALVA',
        members: ['Xurshid Jo‘rayev', 'Abdullajon Axmadaliyev', 'Xo‘jamurod Murtozaqulov'],
        detail: '3 ta masala · 545 daq.',
      },
    ],
  },
  {
    id: 'robo-coders-2019',
    name: 'ROBO CODERS 2019',
    startDate: '2019-02-24',
    location: 'Toshkent · TATU · Respublika finali',
    source:
      'https://kun.uz/news/2019/02/25/robo-coders-2019-respublika-tanlovi-goliblari-aniqlandi',
    additionalSources: [{ url: 'https://tuit.uz/post/robocoders19', label: 'TATU' }],
    results: [
      {
        place: '1',
        name: 'Nazarbek Boltabayev',
        division: '16–20 yosh',
        people: ['icpc-nazarbek-boltabayev'],
      },
      {
        place: '2',
        name: 'Jamshid Qodirov',
        division: '16–20 yosh',
        people: ['icpc-jamshidxon-qodirov'],
      },
      {
        place: '3',
        name: 'Asadullo G‘aniyev',
        division: '16–20 yosh',
        people: ['icpc-asadullo-ganiev'],
      },
      {
        place: '1',
        name: 'Sirojiddin Abdukarimov',
        division: '21–25 yosh',
        people: ['icpc-sirojiddin-abdukarimov'],
      },
      {
        place: '2',
        name: 'Murodjon Davronov',
        division: '21–25 yosh',
        people: ['icpc-murodjon-davronov'],
      },
      {
        place: '3',
        name: 'Xurshid Jo‘rayev',
        division: '21–25 yosh',
      },
      {
        place: '1',
        name: 'Saidjalol Hasanov',
        division: '26–30 yosh',
      },
      {
        place: '2',
        name: 'Sunatullo Hojiyev',
        division: '26–30 yosh',
        people: ['icpc-sunatullo-hojiyev'],
      },
      {
        place: '3',
        name: 'Nodirbek Sa’dullayev',
        division: '26–30 yosh',
      },
      {
        name: 'Behruz Azam',
        division: 'Maxsus nominatsiyalar',
        nomination: 'Eng yosh dasturchi',
        people: ['behruz-azam'],
      },
    ],
  },
  {
    id: 'tuit-open-2018',
    name: 'TUIT Open 2018',
    startDate: '2018-11-24',
    endDate: '2018-11-25',
    location: 'Toshkent · TATU · 34 ta jamoa',
    source: 'https://old.mitc.uz/uz/news/699',
    team: true,
    results: [
      {
        division: 'Universitetlar',
        place: '1',
        name: 'MSU Tashkent 0',
        people: ['icpc-evgeniy-pak'],
      },
      { division: 'Universitetlar', place: '2', name: 'TUIT: ALVA' },
      { division: 'Universitetlar', place: '3', name: 'TUIT Urgench Branch masters' },
      {
        division: 'Universitetlar',
        name: 'TUIT: OWLDroid',
        members: ['Husayn Hasanov', 'Hamidov', 'Qodirov'],
        people: ['icpc-husayn-hasanov-tuit'],
        detail: 'Faxriy yorliq',
      },
      {
        division: 'Litsey va kollejlar',
        place: '2',
        name: 'Compilation error on test 121',
        members: ['Asadullo Ganiev', 'Ismoilov', 'Sayfiddinov'],
        people: ['icpc-asadullo-ganiev'],
      },
    ],
  },
  {
    id: 'pottosin-2017',
    name: 'Pottosin olimpiadasi 2017 · Final',
    startDate: '2017-11-18',
    endDate: '2017-11-19',
    location: 'Novosibirsk · 46 ta jamoa',
    source: 'https://olympic.nsu.ru/widesiberia/2017/news',
    standings: 'https://olympic.nsu.ru/files/results_0.pdf',
    team: true,
    results: [
      {
        ...urgenchPottosin2017,
        place: '39',
        detail: 'I yo‘nalishda 44-o‘rin · II yo‘nalishda 24-o‘rin (5 ta masala, 1029 daq.)',
      },
    ],
  },
  {
    id: 'pottosin-2017-saralash',
    name: 'Pottosin olimpiadasi 2017 · Saralash',
    startDate: '2017-10-01',
    location: 'Onlayn · TATU Urganch filiali jamoalari',
    source: 'https://olympic.nsu.ru/widesiberia/2017/news',
    standings: 'https://olympic.nsu.ru/files/inet_results.pdf',
    team: true,
    results: [
      { ...urgenchPottosin2017, place: '55', detail: '5 ta masala · 993 daq.' },
      { name: 'TUIT Urgench Branch #2', place: '82', detail: '4 ta masala · 760 daq.' },
      { name: 'TUIT Urgench Branch #3', place: '170', detail: '2 ta masala · 333 daq.' },
      { name: 'TUIT Urgench Branch #5', place: '186', detail: '2 ta masala · 463 daq.' },
    ],
  },
  {
    id: 'bsuir-open-2017',
    name: 'BSUIR Open 2017 · Final',
    startDate: '2017-04-27',
    location: 'Minsk · Belarus',
    source: 'https://tuit.uz/en/post/final1',
    standings: 'https://official.contest.yandex.ru/bsuir2017/contest/4493/standings/',
    team: true,
    results: [
      {
        place: '31',
        name: 'TUIT Alva',
        members: ['Abdullajon Axmadaliyev', 'Xo‘jamurod Murtozaqulov', 'Xurshid Jo‘rayev'],
        detail: '4 ta masala · 571 daq. · Murabbiy Sunatullo Hojiyev',
      },
      {
        place: '43',
        name: 'Tashkent U of IT',
        members: ['Sirojiddin Abdukarimov', 'Isfandiyor Ismoilov', 'Nodirbek Islomov'],
        people: ['icpc-sirojiddin-abdukarimov'],
        detail: '3 ta masala · 388 daq. · Murabbiy Anvarjon Maxmudov',
      },
    ],
  },
  {
    id: 'tatu-filiallar-2017',
    name: 'TATU, filiallari va INHA olimpiadasi 2017 · Final',
    startDate: '2017-02-25',
    endDate: '2017-02-26',
    location: 'Toshkent · TATU · 18 ta jamoa',
    source: 'https://tuit.uz/post/olimpia',
    team: true,
    results: [
      {
        place: '1',
        name: 'TUIT Urgench Branch #1',
        members: ['Shavkat Aminov', 'Islom Iskandarov', 'Qudrat Ibadullayev'],
        people: ['icpc-shavkat-aminov', 'icpc-islom-iskandarov', 'icpc-qudrat-ibadullayev'],
      },
      {
        place: '2',
        name: 'Tashkent U of IT 1',
        members: ['Sirojiddin Abdukarimov', 'Isfandiyor Ismoilov', 'Nodirbek Islomov'],
        people: ['icpc-sirojiddin-abdukarimov'],
      },
      {
        place: '3',
        name: 'TUIT Urgench Branch #2',
        members: ['Muhammad Rahimov', 'Murodjon Davronov', 'Davlatmurod Jumaboyev'],
        people: ['icpc-muhammad-rahimov', 'icpc-murodjon-davronov'],
      },
    ],
  },
  {
    id: 'mit-uz-programming-contest-2016',
    name: 'MIT.UZ Programming Contest 2016',
    startDate: '2016-12-10',
    location: 'Onlayn · TATU · 55 ta jamoa',
    source: 'https://tuit.uz/ru/post/rezults',
    team: true,
    results: [
      {
        place: '1',
        name: 'Masters',
        members: ['Sunatullo Hojiyev', 'Zavqitdin Temirov', 'Zarif Qodirov'],
        detail: '9 ta masala',
        people: ['icpc-sunatullo-hojiyev'],
      },
      {
        place: '2',
        name: 'Tashkent U of IT 1',
        members: ['Sirojiddin Abdukarimov', 'Nodirbek Islomov', 'Isfandiyor Ismoilov'],
        detail: '8 ta masala',
        people: ['icpc-sirojiddin-abdukarimov'],
      },
      {
        place: '3',
        name: 'TUIT 01',
        members: ['Adham Toshkanov', 'Siroj Samadov', 'Og‘abek Bozorboyev'],
        detail: '7 ta masala',
      },
    ],
  },
  {
    id: 'pottosin-2016-saralash',
    name: 'Pottosin olimpiadasi 2016 · Saralash',
    startDate: '2016-10-02',
    location: 'Onlayn · Novosibirsk davlat universiteti',
    source: 'https://olympic.nsu.ru/widesiberia/2016/news',
    standings: 'https://olympic.nsu.ru/files/internet2016.pdf',
    team: true,
    results: [
      {
        place: '144',
        name: 'TUIT Urgench Branch #1',
        members: ['Shavkat Aminov', 'Qudrat Ibadullayev', 'Islom Iskandarov'],
        people: ['icpc-shavkat-aminov', 'icpc-qudrat-ibadullayev', 'icpc-islom-iskandarov'],
        detail: '4 ta masala · 1012 daq.',
      },
      {
        place: '186–187',
        name: 'TUIT Urgench Branch #2',
        members: ['Murodjon Davronov', 'Muhammad Rahimov', 'Davlatmurod Jumaboyev'],
        people: ['icpc-murodjon-davronov', 'icpc-muhammad-rahimov'],
        detail: '3 ta masala · 554 daq.',
      },
    ],
  },
  {
    id: 'tatu-filiallar-2016',
    name: 'TATU, filiallari va INHA olimpiadasi 2016 · Final',
    startDate: '2016-05-20',
    endDate: '2016-05-21',
    location: 'Toshkent · 1-kurs talabalari · 24 ta jamoa',
    source: 'https://tuit.uz/en/post/tatuda-dasturlash-boyicha-olimpiada-bolib-otdi',
    team: true,
    results: [
      {
        place: '1',
        name: 'Tashkent U of IT 2',
        members: ['Abdulla Axmadaliyev', 'Xo‘jamurod Murtozaqulov', 'Sharapat Kalabayev'],
      },
      {
        place: '2',
        name: 'Tashkent U of IT 1',
        members: ['Shaxzod Qambaraliyev', 'Samandar Xo‘jabekov', 'Azizbek Yeshonaliyev'],
      },
      { place: '3', name: 'INHA #2', members: ['Isakov', 'Mamataliev', 'Xamidov'] },
    ],
  },
  {
    id: 'tatu-onlayn-2015',
    name: 'TATU va filiallari o‘rtasida dasturlash musobaqasi 2015 · Saralash',
    startDate: '2015-11-13',
    endDate: '2015-11-14',
    location: 'Onlayn · TATU · 155 ta jamoa',
    source:
      'https://tuit.uz/en/post/tatu-va-uning-filiallari-ortasida-dasturlash-boyicha-onlayn-musoboqa-bolib-otdi',
    team: true,
    results: [
      {
        place: '1',
        name: 'Tashkent U of IT 1',
        members: ['Adham Toshkanov', 'Siroj Samadov', 'Og‘abek Bozorboyev'],
        detail: '10 ta masala',
      },
      {
        place: '2',
        name: 'Tashkent U of IT 2',
        members: ['Sirojiddin Abdukarimov', 'Nodirbek Islomov', 'Isfandiyor Ismoilov'],
        detail: '6 ta masala',
        people: ['icpc-sirojiddin-abdukarimov'],
      },
      {
        place: '3',
        name: 'TATU Samarqand filiali 1',
        members: ['Ruslan Raupov', 'Inomjon Ramatov', 'Mansurbek Narzullayev'],
        detail: '6 ta masala',
      },
    ],
  },
];

// A season runs from September through August, regardless of the year in the contest name.
export function contestSeason(startDate: string) {
  const [year, month] = startDate.split('-').map(Number);
  const start = month >= 9 ? year : year - 1;
  return `${start}-${start + 1}`;
}

export const independentYears = [
  ...new Set(independentContests.map((c) => contestSeason(c.startDate))),
]
  .sort()
  .reverse();

export function independentSchedule(year: string, events: SeasonEvent[] = []) {
  const contests = independentContests.filter(
    (contest) => contestSeason(contest.startDate) === year
  );
  // REVO CUP also appears on the school calendar. Prefer its full standings.
  const calendar = events.filter(
    (event) => event.type === 'unofficial' && !contests.some((contest) => contest.id === event.slug)
  );
  return { contests, calendar };
}

export function independentSeasonForTarget(target: string) {
  const contest = independentContests.find((item) => item.id === target);
  return contest ? contestSeason(contest.startDate) : undefined;
}

// Yandex also ranked starred individual entries, excluded from the official NERC team table.
export const guestEntries = [
  { slug: 'icpc-sunatullo-hojiyev', name: 'Sunatullo Hojiyev', rank: 4, solved: 9 },
  { slug: 'icpc-ildar-yalalov', name: 'Ildar Yalalov', rank: 6, solved: 9 },
  { slug: 'temurbek-khujaev', name: 'Temurbek Xo‘jayev', rank: 7, solved: 9 },
].map((entry) => ({
  ...entry,
  eventSlug: 'icpc-uzbekistan-2020',
  eventTitle: 'ICPC Uzbekistan 2020',
  source: 'https://official.contest.yandex.com/uz2020/contest/23207/standings/?lang=uz',
  detail: `Yandex jadvalida ${entry.rank}-o‘rin · ${entry.solved} ta masala`,
}));

export function independentResults(slug: string) {
  return independentContests.flatMap((contest) =>
    contest.results
      .filter((row) => row.people?.includes(slug))
      .map((result) => ({ contest, result }))
  );
}

// Split the published detail line once for both the standings and profile history.
export function independentStanding(result: IndependentResult) {
  const details = result.detail?.split(' · ') ?? [];
  const take = (pattern: RegExp) => {
    const index = details.findIndex((part) => pattern.test(part));
    return index === -1 ? undefined : details.splice(index, 1)[0];
  };
  const overall = take(/^Umumiy \d+-o‘rin$/);
  const solved = take(/^\d+ ta masala$/);
  const penalty = take(/^\d+ daq\.$/);
  const prize = result.prize ?? take(/(?:so‘m|AQSH dollari)$/);
  const special = result.division === 'Maxsus nominatsiyalar';
  const nomination = result.nomination ?? (special ? details.shift() : undefined);
  return { overall, nomination, notes: details.join(' · '), solved, penalty, prize };
}

export function independentSummary(contest: IndependentContest, result: IndependentResult) {
  const { overall, nomination, notes, solved, penalty, prize } = independentStanding(result);
  const overallOnly = !result.place && !!overall;
  return {
    rank: result.place ?? overall?.match(/\d+/)?.[0],
    overallOnly,
    team: contest.team ? result.name : undefined,
    nomination,
    context: [
      result.division !== 'Maxsus nominatsiyalar' && result.division,
      !overallOnly && overall,
      notes,
    ]
      .filter(Boolean)
      .join(' · '),
    solved,
    penalty,
    prize: contest.team && prize ? `Jamoaga ${prize}` : prize,
  };
}
