// The screens in the control room, in walking order. Text and links come from FEATURED;
// photos are 16:10 crops made for the curved screens.
import { FEATURED } from '@/lib/featured';

const PHOTOS = {
  'iwmi-multipurpose-room': 'iwmi',
  'parliament-main-chamber-broadcast': 'parliament',
  'peoples-bank-tower': 'peoples-bank',
  'unicef-child-friendly-courts': 'unicef',
  'unilever-meeting-rooms': 'unilever',
  'dpmc-main-boardroom': 'dpmc',
};

export const SCREENS = FEATURED.filter((p) => PHOTOS[p.slug]).map((p) => ({
  ...p,
  href: `/projects/${p.slug}`,
  photo: `/assets/images/room/${PHOTOS[p.slug]}.webp`,
  thumb: `/assets/images/room/${PHOTOS[p.slug]}-720.webp`,
}));
