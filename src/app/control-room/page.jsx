import ControlRoom from '@/components/room/ControlRoom';
import { projectType } from '@/lib/catalog';
import { getAllProjects } from '@/lib/contentful';
import { SCREENS } from '@/lib/room';

export const dynamic = 'force-dynamic';

// Prototype: reachable by its address only, not linked and kept out of search.
export const metadata = {
  title: 'The control room',
  description: 'Walk through a room where each screen is a project.',
  robots: { index: false, follow: false },
};

export default async function ControlRoomPage() {
  const projects = await getAllProjects();
  const screens = SCREENS.map((s) => {
    const fields = projects.find((p) => p.fields.slug === s.slug)?.fields;
    const facts = [
      ['Client', fields?.client],
      ['Year', fields?.year && String(fields.year)],
      ['Type', fields && projectType(fields)],
      ['Equipment', s.kit],
    ].filter(([, value]) => value);
    return { ...s, facts };
  });
  return <ControlRoom screens={screens} />;
}
