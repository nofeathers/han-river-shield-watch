import type { Block, LogEntry, Packet, Stats, SystemStatus, TrafficPoint } from '@/features/shield/data';
export const API_PATHS = { status: '/api/system/status', stats: '/api/traffic/stats', history: '/api/traffic/history', packets: '/api/traffic/logs', threats: '/api/threats', blocklist: '/api/firewall/blocklist', firewallStats: '/api/firewall/stats', firewallHistory: '/api/firewall/history', model: '/api/ml/model', metrics: '/api/ml/metrics', matrix: '/api/ml/confusion-matrix', importance: '/api/ml/feature-importance', dataset: '/api/dataset/info', distribution: '/api/dataset/distribution', logs: '/api/logs' } as const;
export interface ModelMetrics { accuracy?: number; precision?: number; recall?: number; macroF1?: number; weightedF1?: number; dosRecall?: number; falsePositiveRate?: number }
export interface FeatureImportance { feature: string; importance: number }
export interface ConfusionMatrix { classes: string[]; values: number[][] }
export interface DatasetDistribution { training: { name: string; count: number }[]; testing: { name: string; count: number }[]; before: { name: string; count: number }[]; after: { name: string; count: number }[] }
export interface LiveData { status: SystemStatus | null; stats: Stats | null; history: TrafficPoint[]; packets: Packet[]; blocks: Block[]; logs: LogEntry[]; metrics: ModelMetrics | null; importance: FeatureImportance[]; matrix: ConfusionMatrix | null; distribution: DatasetDistribution | null }
export const EMPTY_LIVE: LiveData = { status: null, stats: null, history: [], packets: [], blocks: [], logs: [], metrics: null, importance: [], matrix: null, distribution: null };
export async function request<T>(base: string, path: string, signal?: AbortSignal): Promise<T> {
  if (!base.trim()) throw new Error('Backend API URL이 설정되지 않았습니다.');
  const url = new URL(path, base.endsWith('/') ? base : base + '/');
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('올바른 HTTP API URL을 입력해주세요.');
  const response = await fetch(url, { ...(signal ? { signal } : {}), headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`API 연결 실패 (${response.status})`);
  return response.json() as Promise<T>;
}
export async function fetchLive(base: string): Promise<LiveData> {
  const signal = AbortSignal.timeout(8000);
  const status = await request<SystemStatus>(base, API_PATHS.status, signal);
  const results = await Promise.allSettled([request<Stats>(base, API_PATHS.stats, signal), request<TrafficPoint[]>(base, API_PATHS.history, signal), request<Packet[]>(base, API_PATHS.packets, signal), request<Block[]>(base, API_PATHS.blocklist, signal), request<LogEntry[]>(base, API_PATHS.logs, signal), request<ModelMetrics>(base, API_PATHS.metrics, signal), request<FeatureImportance[]>(base, API_PATHS.importance, signal), request<ConfusionMatrix>(base, API_PATHS.matrix, signal), request<DatasetDistribution>(base, API_PATHS.distribution, signal)] as const);
  const [stats, history, packets, blocks, logs, metrics, importance, matrix, distribution] = results;
  return { status, stats: stats.status === 'fulfilled' ? stats.value : null, history: history.status === 'fulfilled' ? history.value : [], packets: packets.status === 'fulfilled' ? packets.value : [], blocks: blocks.status === 'fulfilled' ? blocks.value : [], logs: logs.status === 'fulfilled' ? logs.value : [], metrics: metrics.status === 'fulfilled' ? metrics.value : null, importance: importance.status === 'fulfilled' ? importance.value : [], matrix: matrix.status === 'fulfilled' ? matrix.value : null, distribution: distribution.status === 'fulfilled' ? distribution.value : null };
}
