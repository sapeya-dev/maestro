import { useCallback, useState, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Input } from '../../01-atoms/01.02-Input/Input';
import { Surface } from '../../01-atoms/01.23-Surface/Surface';
import { Text } from '../../01-atoms/01.24-Text/Text';
import { Dialog } from '../03.01-Dialog/Dialog';
import './DangerZone.css';

export interface DangerZoneProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Section heading naming the irreversible action. */
  title: ReactNode;
  /** Clear explanation of what will be permanently lost. */
  description: ReactNode;
  /** Label on the destructive action button (e.g. "Delete project"). */
  actionLabel: string;
  /** Optional exact string the user must type before the action unlocks. */
  confirmText?: string;
  /** Custom floating label for the type-to-confirm input. */
  confirmInputLabel?: string;
  /**
   * Enables hold-to-action confirmation via `Button`'s `importantAction` prop (E4),
   * paired with an accessible non-hold `Dialog` fallback (B6) on short click or explicit trigger.
   */
  holdToConfirm?: boolean;
  /** Optional hint passed to the hold-to-action button. */
  holdHint?: string;
  /** Label for the non-hold dialog fallback button when `holdToConfirm` is active. */
  dialogTriggerLabel?: string;
  /** Label for the cancel button inside the confirmation dialog. */
  cancelLabel?: string;
  /** Called once confirmation succeeds. Supports async handlers. */
  onConfirm: () => void | Promise<void>;
  className?: string;
}

/**
 * Destructive-action organism composing a danger `Surface`, optional
 * type-the-name `Input`, optional hold-to-action `Button` (`importantAction`)
 * with an accessible non-hold `Dialog` fallback, and `aria-live` status announcements.
 */
export function DangerZone({
  title,
  description,
  actionLabel,
  confirmText,
  confirmInputLabel,
  holdToConfirm = false,
  holdHint,
  dialogTriggerLabel: dialogTriggerLabelProp,
  cancelLabel: cancelLabelProp,
  onConfirm,
  density,
  motion,
  className,
}: DangerZoneProps) {
  const { t } = useLocale();
  const dialogTriggerLabel = dialogTriggerLabelProp ?? t('dangerZone.confirmDialog');
  const cancelLabel = cancelLabelProp ?? t('common.cancel');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const unlocked = confirmText === undefined || typed === confirmText;

  const executeConfirm = useCallback(async () => {
    setBusy(true);
    setAnnouncement(t('dangerZone.confirmed', { action: actionLabel }));
    try {
      await onConfirm();
      setDialogOpen(false);
      setTyped('');
    } finally {
      setBusy(false);
    }
  }, [actionLabel, onConfirm, t]);

  const openFallbackDialog = useCallback(() => {
    setAnnouncement(t('dangerZone.dialogOpened', { action: actionLabel }));
    setDialogOpen(true);
  }, [actionLabel, t]);

  return (
    <Surface tone="danger" className={cx('m-danger-zone', className)} {...dataApi({ density, motion })}>
      <div className="m-danger-zone-head">
        <Text as="h3" variant="heading">
          {title}
        </Text>
        <Text variant="body-sm" color="secondary">
          {description}
        </Text>
      </div>

      {confirmText !== undefined && (
        <div className="m-danger-zone-confirm">
          <Input
            label={confirmInputLabel ?? t('dangerZone.typeToUnlock', { text: confirmText })}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            valid={typed.length > 0 && unlocked}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      )}

      <div className="m-danger-zone-actions">
        {holdToConfirm ? (
          <>
            <Button
              tone="danger"
              importantAction
              holdHint={holdHint}
              disabled={!unlocked || busy}
              loading={busy}
              onConfirm={() => void executeConfirm()}
              onHoldFallback={openFallbackDialog}
            >
              {actionLabel}
            </Button>
            <Button variant="ghost" disabled={!unlocked || busy} onClick={openFallbackDialog}>
              {dialogTriggerLabel}
            </Button>
          </>
        ) : (
          <Button tone="danger" disabled={!unlocked || busy} loading={busy} onClick={openFallbackDialog}>
            {actionLabel}
          </Button>
        )}
      </div>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        tone="danger"
        title={title}
        description={description}
        footer={(close) => (
          <>
            <Button variant="ghost" onClick={close} disabled={busy}>
              {cancelLabel}
            </Button>
            <Button tone="danger" loading={busy} onClick={() => void executeConfirm()}>
              {actionLabel}
            </Button>
          </>
        )}
      />

      <span className="m-danger-zone-sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </Surface>
  );
}
