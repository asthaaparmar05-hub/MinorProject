import { Suspense } from 'react';
import AnalysisView from '@/components/analysis/AnalysisView';
import { LoadingBlock } from '@/components/common/ui';

export const metadata = { title: 'Skill Gap Analysis' };

export default function AnalysisPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading analysis..." />}>
      <AnalysisView />
    </Suspense>
  );
}
