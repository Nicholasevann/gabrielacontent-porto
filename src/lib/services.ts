import type { Project } from './cms-model';

export const creatorService = {
  description:
    'For a product launch, a tutorial or a visit worth sharing. I shape the concept, plan the shots and edit for the platform. I can appear on camera, direct a shoot or work from your existing footage.',
  deliverables: [
    'Concepts, scripts and shot lists',
    'On-camera product demonstrations and location filming',
    'Editing, captions and platform-specific cuts for Reels and TikTok',
    'Creator partnerships, endorsements and team training',
  ],
};
export function isCreatorProject(p: Project) {
  return p.category === 'creator' || p.alsoIn === 'creator';
}
