import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { DEFAULTS, EMPTY_STATS, UNKNOWN_STATUS, createBlock, initialDemo, remainingSeconds, modeStats, type Mode, type Packet, type LogEntry, type Block } from './data';
import { EMPTY_LIVE, fetchLive } from '@/services/security-api';
export interface Settings { apiUrl: string; wsUrl: string; interface: string; captureCount: number; trafficWindow: number; banDuration: number; refreshInterval: number; blocking: boolean }
function useShieldState() {
  const [mode, setMode] = useState<Mode>('demo');
  const [now, setNow] = useState(0);
  const [demo, setDemo] = useState(() => initialDemo(0));
  const [live, setLive] = useState(EMPTY_LIVE);
  const [lastUpdated, setLastUpdated] = useState(0);
  const [paused, setPaused] = useState(false);
  const [scenario, setScenario] = useState<'normal' | 'dos'>('normal');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [blockHistory, setBlockHistory] = useState<Block[]>([]);
  const [allowlist, setAllowlist] = useState<string[]>(['10.0.0.1']);
  const [settings, setSettings] = useState<Settings>({ apiUrl: import.meta.env['VITE_API_BASE_URL'] ?? '', wsUrl: '', interface: DEFAULTS.interface, captureCount: DEFAULTS.captureCount, trafficWindow: DEFAULTS.trafficWindow, banDuration: DEFAULTS.banDuration, refreshInterval: DEFAULTS.refreshInterval, blocking: true });
  useEffect(() => { const time = Date.now(); setNow(time); setDemo(initialDemo(time)); setLastUpdated(time); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const refresh = useCallback(async () => {
    if (mode === 'demo') { setLastUpdated(Date.now()); return; }
    setLoading(true);
    try { const data = await fetchLive(settings.apiUrl); setLive(data); setError(''); setLastUpdated(Date.now()); }
    catch (err) { setLive(EMPTY_LIVE); setError(err instanceof Error ? err.message : '연결 실패'); }
    finally { setLoading(false); }
  }, [mode, settings.apiUrl]);
  useEffect(() => { if (mode !== 'live') return; setLive(EMPTY_LIVE); void refresh(); if (paused) return; const timer = setInterval(() => void refresh(), settings.refreshInterval * 1000); return () => clearInterval(timer); }, [mode, refresh, settings.refreshInterval, paused]);
  useEffect(() => {
    if (mode !== 'demo' || paused) return;
    const timer = setInterval(() => { const time = Date.now(); setDemo(prev => { const dos = scenario === 'dos'; const normal = Math.round(680 + Math.random() * 420); const anomaly = Math.round((dos ? 220 : 40) + Math.random() * (dos ? 180 : 80)); const drop = settings.blocking ? Math.round(anomaly * .7) : 0; const packet: Packet = { id: `EVT-${time}`, timestamp: new Date(time).toISOString(), source: dos ? '203.0.113.77' : '192.168.1.12', destination: '10.0.0.10', protocol: 'TCP', classification: dos ? 'DoS' : 'Normal', blocked: dos && settings.blocking && !allowlist.includes('203.0.113.77') }; const log: LogEntry = { id: `LOG-${time}`, timestamp: packet.timestamp, level: packet.blocked ? 'XDP_BLOCK' : dos ? 'ALERT' : 'INFO', source: packet.source, destination: packet.destination, message: dos ? '시연: Random Forest DoS 분류 · 후속 패킷 차단 정책 평가' : '시연: 패킷 수집 및 정상 트래픽 분류' }; const active = prev.blocks.filter(b => remainingSeconds(b, time) > 0); if (packet.blocked && !active.some(b => b.ip === packet.source)) active.unshift(createBlock(packet.source, time, settings.banDuration)); return { stats: { collected: prev.stats.collected + normal + anomaly, normal: prev.stats.normal + normal, anomalous: prev.stats.anomalous + anomaly, dos: prev.stats.dos + (dos ? anomaly : 12), dropped: prev.stats.dropped + drop }, history: [...prev.history, { time: new Date(time).toLocaleTimeString('en-GB'), normal, anomalous: anomaly, dos: dos ? anomaly : 12, dropped: drop }].slice(-720), packets: [packet, ...prev.packets].slice(0, 300), logs: [log, ...prev.logs].slice(0, 300), blocks: active.map(b => ({ ...b, dropped: b.dropped + Math.round(drop / Math.max(1, active.length)) })) }; }); setLastUpdated(time); }, settings.refreshInterval * 1000);
    return () => clearInterval(timer);
  }, [mode, paused, scenario, settings, allowlist]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 4500); return () => clearTimeout(timer); }, [notice]);
  function reset() { const time = Date.now(); setDemo(initialDemo(time)); setScenario('normal'); setBlockHistory([]); setNotice('시연 데이터를 초기화했습니다.'); }
  function block(ip: string) { if (mode !== 'demo') return; if (allowlist.includes(ip)) { setNotice('Allowlist에 등록된 IP는 차단할 수 없습니다.'); return; } setDemo(prev => ({ ...prev, blocks: [createBlock(ip, Date.now(), settings.banDuration), ...prev.blocks.filter(b => b.ip !== ip)] })); setNotice(`${ip} · 시연 차단 등록 완료`); }
  function unblock(ip: string) { if (mode !== 'demo') return; const found = demo.blocks.find(b => b.ip === ip); if (found) setBlockHistory(prev => [found, ...prev]); setDemo(prev => ({ ...prev, blocks: prev.blocks.filter(b => b.ip !== ip) })); setNotice(`${ip} · 시연 차단 해제 완료`); }
  const data = mode === 'demo' ? demo : live;
  return { mode, setMode, now, lastUpdated, paused, setPaused, scenario, setScenario, error, loading, notice, setNotice, settings, setSettings, refresh, reset, block, unblock, allowlist, setAllowlist, blockHistory, stats: modeStats(mode, demo.stats, live.stats), history: data.history, packets: data.packets, logs: data.logs, blocks: data.blocks.filter(b => remainingSeconds(b, now) > 0), status: mode === 'demo' ? { ...UNKNOWN_STATUS, capture: 'Simulated', model: 'Simulated', firewall: 'Simulated', backend: 'Demo', websocket: 'Demo' } : live.status ?? UNKNOWN_STATUS, metrics: mode === 'live' ? live.metrics : null, importance: mode === 'live' ? live.importance : [], matrix: mode === 'live' ? live.matrix : null, distribution: mode === 'live' ? live.distribution : null };
}
type ShieldState = ReturnType<typeof useShieldState>;
const ShieldContext = createContext<ShieldState | null>(null);
export function ShieldProvider({ children }: { children: ReactNode }) { const value = useShieldState(); return <ShieldContext.Provider value={value}>{children}</ShieldContext.Provider>; }
export function useShield() { const state = useContext(ShieldContext); if (!state) throw new Error('ShieldProvider is required'); return state; }
