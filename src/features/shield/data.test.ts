import { describe, expect, it } from 'vitest';
import { blockRows, createBlock, csv, DEFAULTS, initialDemo, MODEL, modeStats, remainingSeconds, UNKNOWN_STATUS, validIPv4 } from './data';

describe('Security reporting rules', () => {
  it('expires a default block after exactly 300 seconds', () => {
    const block = createBlock('203.0.113.42', 1000);
    expect(block.expiresAt).toBe(301000);
    expect(remainingSeconds(block, 1000)).toBe(300);
    expect(remainingSeconds(block, 0)).toBe(300);
    expect(remainingSeconds(block, 300000)).toBe(1);
    expect(remainingSeconds(block, 301000)).toBe(0);
  });
  it('does not substitute demo statistics when Live data is absent', () => {
    const demo = initialDemo(1000);
    expect(modeStats('live', demo.stats, null)).toBeNull();
    expect(modeStats('demo', demo.stats, null)).toBe(demo.stats);
  });
  it('keeps collected packets distinct from XDP dropped packets', () => {
    const data = initialDemo(1000);
    expect(data.stats.collected).not.toBe(data.stats.dropped);
    expect(data.stats.normal + data.stats.anomalous).toBe(data.stats.collected);
  });
  it('does not report an unverified security engine as running', () => {
    expect(UNKNOWN_STATUS.capture).toBe('Unknown');
    expect(UNKNOWN_STATUS.model).toBe('Unknown');
    expect(UNKNOWN_STATUS.firewall).toBe('Unknown');
    expect(UNKNOWN_STATUS.backend).toBe('Disconnected');
  });
  it('uses the requested Random Forest model configuration', () => {
    expect(MODEL.name).toBe('Random Forest Classifier');
    expect(MODEL.features).toBe(41);
    expect(MODEL.minSamplesSplit).toBe(10);
    expect(MODEL.randomState).toBe(42);
    expect(MODEL.nJobs).toBe(-1);
  });
  it('uses the specified Linux engine defaults', () => {
    expect(DEFAULTS.interface).toBe('eth0');
    expect(DEFAULTS.captureCount).toBe(100);
    expect(DEFAULTS.trafficWindow).toBe(2);
    expect(DEFAULTS.banDuration).toBe(300);
  });
  it('exports the blocklist with the status shown for each tab', () => {
    const block = createBlock('203.0.113.42', 1000, 300);
    const active = blockRows([block], 'active', 1000);
    const history = blockRows([block], 'history', 1000);
    expect(active[0]?.status).toBe('차단 중');
    expect(active[0]?.remaining_seconds).toBe(300);
    expect(history[0]?.status).toBe('해제됨');
    expect(history[0]?.remaining_seconds).toBe(0);
    expect(csv(active).split('\n')[0]).toBe('ip,classification,blocked_at,expires_at,remaining_seconds,dropped_packets,status');
  });
  it('only accepts IPv4 sources for manual demo blocks', () => {
    expect(validIPv4('203.0.113.42')).toBe(true);
    expect(validIPv4('256.0.0.1')).toBe(false);
    expect(validIPv4('::1')).toBe(false);
    expect(validIPv4('01.2.3.4')).toBe(false);
  });
});