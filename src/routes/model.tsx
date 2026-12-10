import { createFileRoute } from '@tanstack/react-router';
import { ModelPage } from '@/features/shield/analysis';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/model')({ head: () => pageHead('모델 분석','Random Forest 단일 모델의 실제 학습 결과와 평가 분석.'), component: ModelPage });
