import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/features/shield/dashboard';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/')({ head: () => pageHead('보안 관제 대시보드','DDoS Shield 네트워크 트래픽, Random Forest 탐지 결과와 XDP 방화벽 통합 관제.'), component: Dashboard });
