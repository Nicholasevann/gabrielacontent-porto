import { notFound, redirect } from 'next/navigation';
import { readContent } from '@/lib/cms-store';
import { isCreatorProject } from '@/lib/services';

export const dynamic = 'force-dynamic';

export default async function LegacyProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = readContent().projects.find(item => item.id === id);
  if (!project) notFound();
  if (project.category === 'music') redirect('/#music');
  redirect(isCreatorProject(project) ? '/?project=' + encodeURIComponent(project.id) + '#portfolio' : '/#portfolio');
}
