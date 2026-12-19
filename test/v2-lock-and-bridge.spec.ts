import { describe, expect, it } from 'vitest';
import {
  checkRepLockEnvironment,
  isLockLeaseStale,
  getRepReportBridgePolicy,
} from '../src/v2-lock-and-bridge.js';

describe('dsh-research-core v2 lock backend and unidirectional bridge', () => {
  it('warns when REP root is on OneDrive or SMB share', () => {
    expect(checkRepLockEnvironment('C:\\Users\\alice\\OneDrive\\research').isNetworkOrCloudSync).toBe(true);
    expect(checkRepLockEnvironment('\\\\fileserver\\share\\rep').isNetworkOrCloudSync).toBe(true);
    expect(checkRepLockEnvironment('D:\\work\\local-rep').isNetworkOrCloudSync).toBe(false);
  });

  it('detects stale lock leases via TTL expiry or dead PID', () => {
    expect(
      isLockLeaseStale({ lockId: 'l1', pid: 1234, acquiredAtMs: 1000, ttlMs: 5000 }, { nowMs: 7000 }),
    ).toEqual({ stale: true, reason: 'ttl_expired' });

    expect(
      isLockLeaseStale(
        { lockId: 'l2', pid: 9999, acquiredAtMs: 1000, ttlMs: 5000 },
        { nowMs: 2000, isPidAlive: () => false },
      ),
    ).toEqual({ stale: true, reason: 'pid_dead' });

    expect(
      isLockLeaseStale(
        { lockId: 'l3', pid: 4321, acquiredAtMs: 1000, ttlMs: 5000 },
        { nowMs: 2000, isPidAlive: () => true },
      ),
    ).toEqual({ stale: false });
  });

  it('enforces unidirectional authority bridge without silent bidirectional writeback', () => {
    const policy = getRepReportBridgePolicy();
    expect(policy.mode).toBe('unidirectional-authority');
    expect(policy.autoBidirectionalWriteback).toBe(false);
  });
});
