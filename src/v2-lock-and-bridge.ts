export interface LockLease {
  lockId: string;
  pid: number;
  acquiredAtMs: number;
  ttlMs: number;
}

export interface LockEnvironmentCheck {
  path: string;
  isNetworkOrCloudSync: boolean;
  warning?: string;
}

const NETWORK_OR_SYNC_PATH_RE = /(?:onedrive|dropbox|icloud|google\s*drive|\\\\[^\\]+\\|^\/\/[^/]+\/|\/mnt\/smb|\/volumes\/smb)/i;

/**
 * Detects OneDrive / SMB / cloud-synced directories where POSIX/Windows file locks
 * are unreliable and emits an explicit warning.
 */
export function checkRepLockEnvironment(rootPath: string): LockEnvironmentCheck {
  const normalized = String(rootPath || '');
  if (NETWORK_OR_SYNC_PATH_RE.test(normalized)) {
    return {
      path: normalized,
      isNetworkOrCloudSync: true,
      warning:
        'REP root appears to be inside a cloud-synced or SMB/network mount (OneDrive/SMB). Cross-process file locks may not prevent concurrent .jsonl corruption; move REP root to a local disk.',
    };
  }
  return { path: normalized, isNetworkOrCloudSync: false };
}

/**
 * Determines whether an existing cross-process lock lease is stale based on TTL
 * or dead-PID check.
 */
export function isLockLeaseStale(
  lease: LockLease,
  options: { nowMs?: number; isPidAlive?: (pid: number) => boolean } = {},
): { stale: boolean; reason?: 'ttl_expired' | 'pid_dead' } {
  const nowMs = options.nowMs ?? Date.now();
  if (nowMs - lease.acquiredAtMs > lease.ttlMs) {
    return { stale: true, reason: 'ttl_expired' };
  }
  if (options.isPidAlive && !options.isPidAlive(lease.pid)) {
    return { stale: true, reason: 'pid_dead' };
  }
  return { stale: false };
}

export interface RepSyncBridgePolicy {
  mode: 'unidirectional-authority';
  authoritySource: 'rep-ledger';
  autoBidirectionalWriteback: false;
  explicitSyncCommand: string;
}

/**
 * Enforces v2.0 unidirectional authority bridge between `.rep.json` and `dsh-research-report`
 * to prevent echo-loop corruption from silent bidirectional sync.
 */
export function getRepReportBridgePolicy(): RepSyncBridgePolicy {
  return {
    mode: 'unidirectional-authority',
    authoritySource: 'rep-ledger',
    autoBidirectionalWriteback: false,
    explicitSyncCommand: 'dsh-rep-sync --from-rep',
  };
}
