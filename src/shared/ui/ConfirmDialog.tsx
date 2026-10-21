import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Dialog, DialogContent } from './Dialog';
import { Field, Input } from './Form';

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  tone?: 'default' | 'danger';
  /** The user must type this text to enable the confirm button (destructive actions). */
  requireText?: string;
  requireTextLabel?: string;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/** Promise-based confirmation: `if (await confirm({...})) doIt()`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [typed, setTyped] = useState('');
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>((next) => {
    setOptions(next);
    setTyped('');
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  };

  const blocked = !!options?.requireText && typed.trim() !== options.requireText;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog open={!!options} onOpenChange={(open) => !open && settle(false)}>
        {options && (
          <DialogContent
            size="sm"
            title={options.title}
            description={options.description}
            footer={
              <>
                <Button variant="secondary" onClick={() => settle(false)}>
                  {t('common.cancel')}
                </Button>
                <Button
                  variant={options.tone === 'danger' ? 'danger' : 'primary'}
                  disabled={blocked}
                  onClick={() => settle(true)}
                  autoFocus={!options.requireText}
                >
                  {options.confirmLabel ?? t('common.confirm')}
                </Button>
              </>
            }
          >
            {options.requireText ? (
              <Field label={options.requireTextLabel}>
                <Input value={typed} onChange={(e) => setTyped(e.target.value)} autoFocus autoComplete="off" />
              </Field>
            ) : null}
          </DialogContent>
        )}
      </Dialog>
    </ConfirmContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useConfirm = () => {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside ConfirmProvider');
  return confirm;
};
