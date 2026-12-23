// The six expanding panels on the homepage. Each links to its case study in Contentful.
export const FEATURED = [
  { slug: 'iwmi-multipurpose-room', name: 'IWMI multipurpose room', short: 'IWMI', image: '/assets/images/home/iwmi.webp',
    what: "Sri Lanka's first voice-lift meeting space. Four layouts, one touch panel.", kit: 'Q-SYS, Sennheiser, Christie, Samsung' },
  { slug: 'parliament-main-chamber-broadcast', name: 'Parliament main chamber', short: 'Parliament', image: '/assets/images/home/parliament.webp',
    what: 'Full HD broadcast in Sinhala, Tamil and English together.', kit: 'Sony, Vinten, Grass Valley' },
  { slug: 'peoples-bank-tower', name: "People's Bank Tower", short: "People's Bank", image: '/assets/images/home/peoples-bank.webp',
    what: '19 meeting rooms with a paperless main boardroom.', kit: 'Yealink, Horizon, DSPPA' },
  { slug: 'unicef-child-friendly-courts', name: 'Child-friendly courts', short: 'UNICEF', image: '/assets/images/home/unicef.webp',
    what: 'Children testify from a separate room, across 48 high courts.', kit: 'Yealink, Restmoment' },
  { slug: 'unilever-meeting-rooms', name: 'Unilever Sri Lanka', short: 'Unilever', image: '/assets/images/home/unilever.webp',
    what: '23 Microsoft Teams Rooms, rolled out as one standard.', kit: 'Lenovo, Huddly, Q-SYS, Samsung' },
  { slug: 'dpmc-main-boardroom', name: 'DPMC main boardroom', short: 'DPMC', image: '/assets/images/home/dpmc.webp',
    what: 'Executive boardroom at the David Pieris Motor Company head office.', kit: 'Yealink Microsoft Teams Room' },
];

// Headline numbers for the coral strip on a case study. Projects without an entry
// show their client, year and type there instead.
export const PROJECT_FACTS = {
  'iwmi-multipurpose-room': [
    ['6', 'ceiling microphones'],
    ['5', 'tracking cameras'],
    ['4', 'room layouts'],
    ['1', 'touch panel'],
  ],
};

// YouTube walkthroughs shown on a case study, by project slug.
export const PROJECT_VIDEOS = {
  'mas-digital-product-creation-centre': { id: 'be6J3gtlmtQ' },
  'peoples-bank-tower': { id: 'gMEkoTwvSf4', portrait: true },
};
