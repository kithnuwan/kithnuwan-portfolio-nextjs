// Homepage copy, from the design brief. Client names link to published case studies.
const study = (slug) => `/projects/${slug}`;

// The article given the large spot under Insights; if it is unpublished the newest one is used.
export const LEAD_NOTE = 'hdbaset-vs-av-over-ip-sri-lanka';

export const SIGNALS = ['Video', 'Audio', 'Network', 'Control', 'Broadcast'];

export const SELECTED = [
  {
    title: 'Meeting Rooms & Boardrooms',
    copy: 'Collaboration environments designed around clear communication, intuitive control and dependable user experience.',
    photo: 'peoples-bank', focus: '40% 50%', alt: "Main boardroom at People's Bank Tower with a long table, delegate microphones and a front display",
    href: study('peoples-bank-tower'),
    clients: [["People's Bank", study('peoples-bank-tower')], ['Unilever', study('unilever-meeting-rooms')], ['MAS', study('mas-intimates-innovation-boardroom')]],
  },
  {
    title: 'Broadcast & Television Systems',
    copy: 'Professional production and broadcast environments connecting cameras, video, audio, control and distribution.',
    photo: 'parliament', focus: '72% 50%', alt: 'Broadcast control room at the Parliament of Sri Lanka with a multiview monitor wall and mixing desk',
    href: study('parliament-main-chamber-broadcast'),
    clients: [['Parliament of Sri Lanka', study('parliament-main-chamber-broadcast')], ['UoVT', study('uovt-podcast-web-radio-studio')]],
  },
  {
    title: 'AV Integration & Video Walls',
    copy: 'Integrated display, signal distribution, audio and control solutions for corporate and institutional spaces.',
    photo: 'defence', focus: '50% 50%', alt: 'Ministry of Defence conference room with a video wall and rows of delegate microphones',
    href: study('ministry-of-defence-video-wall'),
    clients: [['Ministry of Defence', study('ministry-of-defence-video-wall')], ['IWMI', study('iwmi-multipurpose-room')]],
  },
  {
    title: 'Smart Classrooms & Court Systems',
    copy: 'Technology-enabled learning, evidence presentation and communication environments.',
    photo: 'unicef', focus: '78% 50%', alt: 'Child-friendly testimony room with toys on the shelves and a video link to the courtroom',
    href: study('unicef-child-friendly-courts'),
    clients: [['UNICEF', study('unicef-child-friendly-courts')], ['Sabaragamuwa University', study('sabaragamuwa-medicine-divisible-lecture-hall')]],
  },
];

// [name, case study, logo file in /assets/logos/clients, width, height, shown height]. Without a file the name is set in text.
export const CLIENTS = [
  ['Parliament of Sri Lanka', study('parliament-main-chamber-broadcast')],
  ['UNICEF', study('unicef-child-friendly-courts'), 'unicef', 738, 177, 34],
  ["People's Bank", study('peoples-bank-tower')],
  ['Unilever', study('unilever-meeting-rooms'), 'unilever', 830, 226, 44],
  ['MAS', study('mas-digital-product-creation-centre'), 'mas', 722, 188, 32],
  ['IWMI', study('iwmi-multipurpose-room'), 'iwmi', 307, 94, 28],
];

export const CAPABILITIES = [
  {
    icon: 'meeting',
    title: 'Collaboration & meeting room systems',
    copy: 'Designing intuitive meeting spaces for hybrid collaboration, executive communication and flexible room use. Solutions can include Microsoft Teams Rooms, Zoom Rooms, room scheduling, cameras, microphones, loudspeakers and touch-panel control.',
    tech: ['Yealink', 'Poly', 'Microsoft Teams Rooms', 'Zoom', 'Logitech', 'Room Scheduling'],
    path: ['Cameras and microphones', 'Room audio processing', 'Teams or Zoom call', 'Displays and loudspeakers'],
    more: ['Meeting room solutions', '/solutions/meeting-room-solutions'],
  },
  {
    icon: 'integration',
    title: 'AV system design & integration',
    copy: 'Bringing displays, video switching, signal extension, audio processing, control and network infrastructure together into a coordinated AV system. The focus is clear architecture, maintainability and dependable operation.',
    tech: ['Q-SYS', 'Extron', 'Crestron', 'Kramer', 'AV over IP', 'HDBaseT'],
    path: ['Sources', 'Switching or AV over IP', 'Signal extension', 'Displays, under one control system'],
    more: ['AV integration solutions', '/solutions/av-integration'],
  },
  {
    icon: 'audio',
    title: 'Audio, DSP & networking',
    copy: 'Engineering audio capture, processing, reinforcement and distribution for meeting rooms, divisible spaces and professional environments. Networked audio is designed with attention to routing, latency, coverage and system operation.',
    tech: ['Dante', 'Biamp', 'Shure', 'Q-SYS', 'Networked Audio'],
    path: ['Microphones', 'DSP: mixing and echo cancelling', 'Audio network', 'Amplifiers and loudspeakers'],
    more: ['How voice lift works', '/blog/what-is-voice-lift-system'],
  },
  {
    icon: 'broadcast',
    title: 'Broadcast & production systems',
    copy: 'Integrating cameras, production systems, routing, recording, graphics and distribution workflows for broadcast and live production environments.',
    tech: ['NDI', 'SDI', 'Blackmagic Design', 'NewTek TriCaster', 'PTZ Cameras'],
    path: ['Cameras', 'Video and audio routing', 'Production switcher', 'Graphics, recording and distribution'],
    more: ['Broadcast solutions', '/solutions/broadcast-solutions'],
  },
];

export const PROCESS = [
  ['Discover', 'Understand users, spaces, workflows, operational constraints and project objectives.'],
  ['Design', 'Develop system architecture, signal flow, equipment selection, layouts and technical documentation.'],
  ['Plan', 'Coordinate the bill of materials, interfaces, infrastructure, implementation sequence and dependencies.'],
  ['Integrate', 'Bring together AV, audio, video, control, network and collaboration technologies.'],
  ['Program & test', 'Configure control logic, routing, user interfaces and system behaviour; verify against requirements.'],
  ['Hand over', 'Complete commissioning, documentation, user orientation and technical handover.'],
];

export const CAREER = [
  ['2022 to now', 'Head of System Integrations', 'Anscom Limited'],
  ['2009 to 2022', 'Senior Manager, IT and Broadcast', 'Swedish Trading Audio Visual'],
  ['2003 to 2009', 'Technical Executive', 'Swedish Trading Audio Visual'],
];

export const CERTIFICATIONS = [
  ['CCNA', 'Cisco networking'],
  ['Dante Certification Level 2', 'Audio networking'],
  ['Yealink Certified Expert', 'Video conferencing'],
  ['Biamp Certified', 'Audio DSP'],
  ['Poly Certified', 'Video conferencing'],
  ['Kramer Control System Programming', 'Control systems'],
];
