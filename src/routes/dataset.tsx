import { createFileRoute } from '@tanstack/react-router';
import { DatasetPage } from '@/features/shield/analysis';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/dataset')({ head: () => pageHead('데이터셋 분석','NSL-KDD 데이터셋 구성과 전처리 분포 분석.'), component: DatasetPage });
