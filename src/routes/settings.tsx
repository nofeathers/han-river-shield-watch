import { createFileRoute } from '@tanstack/react-router';
import { SettingsPage } from '@/features/shield/settings';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/settings')({ head: () => pageHead('환경 설정','DDoS Shield 외부 백엔드 연결과 시연 환경 설정.'), component: SettingsPage });
