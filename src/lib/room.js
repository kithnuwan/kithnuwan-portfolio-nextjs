// The twelve projects on the homepage, in walking order: first the screens in the meeting room,
// then the ones in the broadcast studio. The 3D rooms (src/components/room/scene.js) have places
// for exactly seven and five screens.
// Each links to its case study in Contentful, which also supplies the client, year and type.
// `focus` keeps the subject in view where the plain page crops the photo.
const MEETING_ROOM = [
  { slug: 'iwmi-multipurpose-room', photo: 'iwmi', name: 'IWMI multipurpose room', focus: '40% 50%',
    what: "Sri Lanka's first voice-lift meeting space. Four layouts, one touch panel.", kit: 'Q-SYS, Sennheiser, Christie, Samsung' },
  { slug: 'peoples-bank-tower', photo: 'peoples-bank', name: "People's Bank Tower", focus: '35% 50%',
    what: '19 meeting rooms with a paperless main boardroom.', kit: 'Yealink, Horizon, DSPPA' },
  { slug: 'unilever-meeting-rooms', photo: 'unilever', name: 'Unilever Sri Lanka', focus: '50% 50%',
    what: '23 Microsoft Teams Rooms, rolled out as one standard.', kit: 'Lenovo, Huddly, Q-SYS, Samsung' },
  { slug: 'dpmc-main-boardroom', photo: 'dpmc', name: 'DPMC main boardroom', focus: '50% 50%',
    what: 'Executive boardroom at the David Pieris Motor Company head office.', kit: 'Yealink Microsoft Teams Room' },
  { slug: 'ministry-of-defence-video-wall', photo: 'defence', name: 'Ministry of Defence video wall', focus: '50% 50%',
    what: 'A large video wall and a conference room with delegate microphones.' },
  { slug: 'unicef-child-friendly-courts', photo: 'unicef', name: 'Child-friendly courts', focus: '75% 50%',
    what: 'Children testify from a separate room, across 48 high courts.', kit: 'Yealink, Restmoment' },
  { slug: 'sabaragamuwa-medicine-divisible-lecture-hall', photo: 'sabaragamuwa', name: 'Sabaragamuwa lecture hall', focus: '25% 50%',
    what: 'Two smart classrooms that become one auditorium at a touch.' },
];

const STUDIO = [
  { slug: 'uovt-podcast-web-radio-studio', photo: 'uovt', name: 'UoVT podcast and web radio studio', focus: '52% 50%',
    what: 'Students record podcasts, run live radio and stream shows with several cameras.', kit: 'Midas, RODE, Blackmagic, Kiloview' },
  { slug: 'parliament-main-chamber-broadcast', photo: 'parliament', name: 'Parliament main chamber', focus: '70% 50%',
    what: 'Full HD broadcast in Sinhala, Tamil and English together.', kit: 'Sony, Vinten, Grass Valley' },
  { slug: 'mtv-stein-studio-hd-upgrade', photo: 'mtv-stein', name: 'MTV Stein Studio', focus: '60% 50%',
    what: 'HD upgrade in two stages, with 12 studio cameras.', kit: 'Grass Valley' },
  { slug: 'sri-dalada-maligawa-hd-ob-bus', photo: 'dalada', name: 'Sri Dalada Maligawa OB bus', focus: '40% 50%',
    what: 'HD outside broadcast bus, studio and playout for the temple.', kit: 'Ross, Grass Valley' },
  { slug: 'seamless-edge-blending-projection', photo: 'edge-blending', name: 'Edge-blended projection, 2005', focus: '50% 60%',
    what: 'The technique I introduced to Sri Lanka, before LED walls were available here.', kit: 'Dataton WATCHOUT' },
];

const screen = ({ photo, ...p }) => ({
  ...p,
  href: `/projects/${p.slug}`,
  photo: `/assets/images/room/${photo}.webp`,
  thumb: `/assets/images/room/${photo}-720.webp`,
});

export const SCREENS = [...MEETING_ROOM, ...STUDIO].map(screen);

// The stops of the walk, in order: hero, about in two parts, the meeting room screens, the studio door,
// a look round the studio, the studio screens, and the door out.
export const IN_MEETING = MEETING_ROOM.length;
export const FIRST = 3;
export const STUDIO_DOOR = FIRST + IN_MEETING;
export const STUDIO_VIEW = STUDIO_DOOR + 1;
export const WAY_OUT = STUDIO_VIEW + STUDIO.length + 1;
export const stopOf = (index) => FIRST + index + (index >= IN_MEETING ? 2 : 0);
