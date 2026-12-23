// Blog post slug -> project slugs shown as "Related projects" under the post.
// Add an entry when publishing a post so readers (and crawlers) reach the matching case studies.
export const RELATED_PROJECTS = {
  'cope-copa-live-broadcasts-sri-lanka': [
    'parliament-cope-copa-broadcast-system',
    'parliament-main-chamber-broadcast',
    'parliament-led-wall',
  ],
  'unicef-child-friendly-court-system': [
    'unicef-child-friendly-courts',
    'commercial-high-courts-digitisation',
  ],
  'why-edid-matters-av-distribution': [
    'mas-digital-product-creation-centre',
    'iwmi-multipurpose-room',
    'ministry-of-defence-video-wall',
  ],
  'teams-rooms-vs-zoom-rooms-vs-byod-sri-lanka': [
    'unilever-meeting-rooms',
    'ceat-meeting-room',
    'likuid-spaces-meeting-rooms',
  ],
  'local-av-integrator-sri-lanka-designs-the-experience': [
    'iwmi-multipurpose-room',
    'mas-digital-product-creation-centre',
    'dpmc-main-boardroom',
  ],
  'ndi-vs-sdi-sri-lanka': [
    'parliament-main-chamber-broadcast',
    'eap-broadcasting-facility-relocation',
    'mtv-stein-studio-hd-upgrade',
  ],
  'what-is-voice-lift-system': [
    'iwmi-multipurpose-room',
    'ifs-auditorium-collaboration-system',
    'cewas-lecture-rooms-auditorium',
  ],
  'boardroom-acoustics-lighting-colour-sri-lanka': [
    'efl-ceo-boardroom',
    'b-braun-meeting-rooms',
    'commercial-bank-boardroom',
  ],
  'government-av-tenders-qualified-av-consultants': [
    'ministry-of-defence-video-wall',
    'tv-radio-monitoring-system',
    'parliament-main-chamber-broadcast',
  ],
  'ip-based-pa-vs-analogue-pa-systems': [
    'iwmi-multipurpose-room',
    'sabaragamuwa-medicine-divisible-lecture-hall',
  ],
  'what-is-a-public-address-system': [
    'sabaragamuwa-medicine-divisible-lecture-hall',
    'iwmi-multipurpose-room',
  ],
  'hdbaset-vs-av-over-ip-sri-lanka': [
    'iwmi-multipurpose-room',
    'ministry-of-defence-video-wall',
    'cewas-lecture-rooms-auditorium',
  ],
  'hybrid-room-acoustic-echo-cancellation-aec': [
    'iwmi-multipurpose-room',
    'unilever-meeting-rooms',
    'commercial-bank-boardroom',
  ],
  'av-project-design-before-installation': [
    'iwmi-multipurpose-room',
    'mas-digital-product-creation-centre',
    'cewas-lecture-rooms-auditorium',
  ],
  'centralised-av-control-systems-crestron-extron-kramer-qsys': [
    'iwmi-multipurpose-room',
    'ifs-auditorium-collaboration-system',
    'commercial-bank-boardroom',
  ],
};

// The reverse lookup: article slugs that use this project as an example.
export const articlesForProject = (projectSlug) =>
  Object.keys(RELATED_PROJECTS).filter((post) => RELATED_PROJECTS[post].includes(projectSlug));
