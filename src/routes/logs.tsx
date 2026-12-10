import { createFileRoute } from '@tanstack/react-router';
import { LogsPage } from '@/features/shield/logs';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/logs')({ head: () => pageHead('시스템 로그','네트워크 탐지 엔진 및 방화벽 이벤트 로그.'), component: LogsPage });
