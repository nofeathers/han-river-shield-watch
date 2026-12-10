import { createFileRoute } from '@tanstack/react-router';
import { EventsPage } from '@/features/shield/events';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/threats')({ head: () => pageHead('위협 탐지','Random Forest 이상 트래픽 탐지 이벤트와 차단 결과.'), component: () => <EventsPage threats /> });
