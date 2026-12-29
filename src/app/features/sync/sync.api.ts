/**
 * What other features may use from sync.
 * The stats page shows <section appSyncCard></section> before the backup card (old stBackupCard0).
 * The card hides itself when sync isn't available; `SyncService.available` can be used to skip it entirely.
 */
export { SyncCardComponent } from './ui/sync-card.component';
export { SyncService } from '../../core/sync/sync.service';
