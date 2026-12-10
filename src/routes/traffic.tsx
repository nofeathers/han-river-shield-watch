import { createFileRoute } from '@tanstack/react-router';
import { EventsPage } from '@/features/shield/events';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/traffic')({ head: () => pageHead('실시간 트래픽','실시간 네트워크 패킷과 이상 분류 결과 모니터링.'), component: EventsPage });
