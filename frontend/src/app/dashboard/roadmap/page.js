import { Suspense } from 'react';
import RoadmapView from '@/components/roadmap/RoadmapView';
import { LoadingBlock } from '@/components/common/ui';

export const metadata = { title: 'Learning Roadmap' };

export default function RoadmapPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading roadmap..." />}>
      <RoadmapView />
    </Suspense>
  );
}
