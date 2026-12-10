import { createFileRoute } from '@tanstack/react-router';
import { FirewallPage } from '@/features/shield/firewall';
import { pageHead } from '@/features/shield/metadata';
export const Route = createFileRoute('/firewall')({ head: () => pageHead('방화벽 관리','XDP eBPF 동적 IP 차단 목록과 차단 정책 관리.'), component: FirewallPage });
