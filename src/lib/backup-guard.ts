export function shouldRefreshBackup(options: {
  liveExists: boolean;
  liveSize?: number;
  backupExists: boolean;
  backupSize?: number;
}): boolean {
  if (!options.liveExists) return false;
  if (!options.backupExists) return true;
  return (options.liveSize ?? 0) >= (options.backupSize ?? 0);
}
