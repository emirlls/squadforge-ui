import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Input } from '@/shared/ui/Form';

/** Search box and total count above an administration table. */
export const AdminToolbar = ({
  search,
  onSearch,
  placeholder,
  summary,
}: {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  summary?: ReactNode;
}) => (
  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
      <Input value={search} onChange={(e) => onSearch(e.target.value)} placeholder={placeholder} className="pl-9" />
    </div>
    {summary && <span className="text-sm text-muted">{summary}</span>}
  </div>
);

export const AdminTable = ({
  head,
  children,
  dimmed,
  minWidthClass = 'min-w-[40rem]',
}: {
  head: ReactNode;
  children: ReactNode;
  dimmed?: boolean;
  /** Below this width the table scrolls horizontally instead of squeezing columns. */
  minWidthClass?: string;
}) => (
  <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
    {/* relative: absolutely positioned children (sr-only labels) stay inside the scroll area */}
    <div className="scrollbar-thin relative overflow-x-auto">
      <table className={`w-full text-sm ${minWidthClass}`}>
        <thead>
          <tr className="border-b border-border bg-surface-2/60 text-xs text-muted uppercase">{head}</tr>
        </thead>
        <tbody className={dimmed ? 'opacity-60 transition-opacity' : 'transition-opacity'}>{children}</tbody>
      </table>
    </div>
  </div>
);
