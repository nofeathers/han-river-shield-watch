export type Mode = 'demo' | 'live';
export type Classification = 'Normal' | 'DoS' | 'Probe' | 'R2L' | 'U2R' | 'Other';
export interface TrafficPoint { time: string; normal: number; anomalous: number; dos: number; dropped: number }
export interface Packet { id: string; timestamp: string; source: string; destination: string; protocol: string; classification: Classification; blocked: boolean }
export interface Block { ip: string; classification: Classification; blockedAt: number; expiresAt: number; dropped: number }
export interface LogEntry { id: string; timestamp: string; level: 'INFO' | 'ALERT' | 'XDP_BLOCK' | 'MODEL_ERROR' | 'ERROR'; source: string; destination: string; message: string }
export interface Stats { collected: number; normal: number; anomalous: number; dos: number; dropped: number }
export interface SystemStatus { capture: string; model: string; firewall: string; backend: string; websocket: string; interface: string }
export const DEFAULTS = { interface: 'eth0', captureCount: 100, trafficWindow: 2, banDuration: 300, refreshInterval: 3 };
export const MODEL = { name: 'Random Forest Classifier', features: 41, minSamplesSplit: 10, randomState: 42, nJobs: -1 };
export const EMPTY_STATS: Stats = { collected: 0, normal: 0, anomalous: 0, dos: 0, dropped: 0 };
export const UNKNOWN_STATUS: SystemStatus = { capture: 'Unknown', model: 'Unknown', firewall: 'Unknown', backend: 'Disconnected', websocket: 'Disconnected', interface: 'eth0' };
export const CLASSES: Classification[] = ['Normal', 'DoS', 'Probe', 'R2L', 'U2R', 'Other'];
export function remainingSeconds(block: Block, now: number) { return Math.max(0, Math.min(Math.ceil((block.expiresAt - block.blockedAt) / 1000), Math.ceil((block.expiresAt - now) / 1000))); }
export function createBlock(ip: string, now: number, duration = DEFAULTS.banDuration): Block { return { ip, classification: 'DoS', blockedAt: now, expiresAt: now + duration * 1000, dropped: 0 }; }
export function validIPv4(ip: string) { const parts = ip.split('.'); return parts.length === 4 && parts.every(p => /^\d{1,3}$/.test(p) && Number(p) <= 255 && String(Number(p)) === p); }
export function initialDemo(now: number) {
  const history: TrafficPoint[] = Array.from({ length: 60 }, (_, i) => ({ time: new Date(now - (59 - i) * 5000).toLocaleTimeString('en-GB', { hour12: false }), normal: Math.round(730 + Math.sin(i * 1.7) * 170 + Math.sin(i * .49) * 130), anomalous: Math.round(70 + Math.abs(Math.sin(i * .8)) * 58 + (i > 28 && i < 38 ? 200 : 0)), dos: Math.round(18 + Math.abs(Math.sin(i)) * 35 + (i > 28 && i < 38 ? 150 : 0)), dropped: Math.round(25 + Math.abs(Math.cos(i * .7)) * 46 + (i > 29 && i < 39 ? 160 : 0)) }));
  const packets: Packet[] = Array.from({ length: 42 }, (_, i) => ({ id: `EVT-${String(10482 - i).padStart(6, '0')}`, timestamp: new Date(now - i * 7300).toISOString(), source: ['192.168.1.105', '203.0.113.42', '198.51.100.23', '192.168.1.12', '203.0.113.89', '198.51.100.67'][i % 6] ?? '192.168.1.12', destination: '10.0.0.10', protocol: ['TCP', 'TCP', 'UDP', 'ICMP'][i % 4] ?? 'TCP', classification: (['DoS', 'Probe', 'DoS', 'Normal', 'R2L', 'Normal'] as Classification[])[i % 6] ?? 'Normal', blocked: i % 6 === 0 || i % 6 === 2 }));
  const blocks = ['192.168.1.105', '198.51.100.23', '203.0.113.89', '203.0.113.42'].map((ip, i) => ({ ...createBlock(ip, now - i * 32000), dropped: 1482 - i * 219 }));
  const logs: LogEntry[] = packets.slice(0, 20).map((p, i) => ({ id: `LOG-${i}`, timestamp: p.timestamp, level: p.blocked ? 'XDP_BLOCK' : p.classification === 'Normal' ? 'INFO' : 'ALERT', source: p.source, destination: p.destination, message: p.blocked ? `BPF Map 등록 완료 · ${p.source} · ban_duration=300s` : p.classification === 'Normal' ? '정상 트래픽 분류 · Random Forest prediction=Normal' : `이상 트래픽 탐지 · classification=${p.classification}` }));
  return { history, packets, blocks, logs, stats: { collected: 1284567, normal: 1245892, anomalous: 38675, dos: 28432, dropped: 24681 } };
}
export function modeStats(mode: Mode, demo: Stats, live: Stats | null): Stats | null { return mode === 'demo' ? demo : live; }
export function exportText(name: string, text: string, type = 'text/csv') { const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: `${type};charset=utf-8` })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url); }
export function csv(rows: Record<string, unknown>[]) { if (!rows.length) return ''; const keys = Object.keys(rows[0] ?? {}); return [keys.join(','), ...rows.map(row => keys.map(k => `"${String(row[k] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n'); }
export function blockRows(blocks: Block[], tab: 'active' | 'history', now: number) {
  return blocks.map(b => ({ ip: b.ip, classification: b.classification, blocked_at: new Date(b.blockedAt).toISOString(), expires_at: new Date(b.expiresAt).toISOString(), remaining_seconds: tab === 'active' ? remainingSeconds(b, now) : 0, dropped_packets: b.dropped, status: tab === 'active' ? '차단 중' : '해제됨' }));
}
export function clock(iso: string | number) { return new Date(iso).toLocaleTimeString('en-GB', { hour12: false, timeZone: 'Asia/Seoul' }); }
export const number = (value: number | null | undefined) => value == null ? '—' : value.toLocaleString('en-US');
