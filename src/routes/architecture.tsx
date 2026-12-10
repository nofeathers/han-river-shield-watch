import { createFileRoute } from '@tanstack/react-router';
import { ArchitecturePage } from '@/features/shield/architecture';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/architecture')({ head: () => pageHead('시스템 아키텍처','Linux XDP 커널 차단과 Random Forest 탐지 구조.'), component: ArchitecturePage });
