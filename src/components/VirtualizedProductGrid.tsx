import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { rafScrollToY, subscribeRafScroll } from '../utils/rafScroll';

interface VirtualizedProductGridProps<T extends { id: string }> {
  items: T[];
  expandedId: string | null;
  jumpTargetId?: string | null;
  onJumpHandled?: () => void;
  estimatedRowHeight?: number;
  rowGap?: number;
  overscanRows?: number;
  renderItem: (item: T, index: number) => ReactNode;
}

/**
 * Viewport-windowed virtual grid synced to requestAnimationFrame scrolling.
 * Mounts only rows near the active viewport so large product catalogs keep
 * DOM node count compact and scrolling stays fast.
 */
export function VirtualizedProductGrid<T extends { id: string }>({
  items,
  expandedId,
  jumpTargetId,
  onJumpHandled,
  estimatedRowHeight = 505,
  rowGap = 20,
  overscanRows = 2,
  renderItem,
}: VirtualizedProductGridProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [columns, setColumns] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 2 : 1
  );
  const [rowHeights, setRowHeights] = useState<Record<number, number>>({});
  const [visibleRange, setVisibleRange] = useState<{ startRow: number; endRow: number }>({
    startRow: 0,
    endRow: 4,
  });

  // Track responsive 1-col / 2-col breakpoint via ResizeObserver
  useEffect(() => {
    const updateCols = () => {
      const nextCols = window.innerWidth >= 768 ? 2 : 1;
      setColumns((prev) => (prev === nextCols ? prev : nextCols));
    };
    updateCols();
    const ro = new ResizeObserver(updateCols);
    if (containerRef.current) {
      ro.observe(containerRef.current);
    }
    return () => ro.disconnect();
  }, []);

  const rows = useMemo(() => {
    const grouped: { rowIndex: number; entries: { item: T; index: number }[] }[] = [];
    for (let i = 0; i < items.length; i += columns) {
      const slice = items.slice(i, i + columns).map((item, offset) => ({
        item,
        index: i + offset,
      }));
      grouped.push({ rowIndex: grouped.length, entries: slice });
    }
    return grouped;
  }, [items, columns]);

  // Reset measured heights when item list or column count changes
  useEffect(() => {
    setRowHeights({});
  }, [items.length, columns]);

  const rowLayouts = useMemo(() => {
    const offsets: number[] = [];
    let y = 0;
    for (let r = 0; r < rows.length; r++) {
      offsets.push(y);
      const hasExpanded = rows[r].entries.some((e) => e.item.id === expandedId);
      const fallbackHeight = hasExpanded ? estimatedRowHeight + 290 : estimatedRowHeight;
      const measured = rowHeights[r] ?? fallbackHeight;
      y += measured + (r < rows.length - 1 ? rowGap : 0);
    }
    return { offsets, totalHeight: y };
  }, [rows, rowHeights, expandedId, estimatedRowHeight, rowGap]);

  // Coalesced rAF scroll listener computes visible window cleanly without per-px React thrash
  useEffect(() => {
    const recomputeWindow = (viewportHeight: number) => {
      const container = containerRef.current;
      if (!container || rows.length === 0) {
        setVisibleRange({ startRow: 0, endRow: Math.max(0, rows.length - 1) });
        return;
      }

      const rect = container.getBoundingClientRect();
      // Local visible bounds inside container
      const viewTop = -rect.top;
      const viewBottom = viewTop + viewportHeight;
      const overscanPx = overscanRows * (estimatedRowHeight + rowGap);
      const windowTop = Math.max(0, viewTop - overscanPx);
      const windowBottom = viewBottom + overscanPx;

      let startRow = 0;
      while (
        startRow < rows.length - 1 &&
        (rowLayouts.offsets[startRow] ?? 0) + (rowHeights[startRow] ?? estimatedRowHeight) <
          windowTop
      ) {
        startRow++;
      }

      let endRow = startRow;
      while (
        endRow < rows.length - 1 &&
        (rowLayouts.offsets[endRow] ?? 0) <= windowBottom
      ) {
        endRow++;
      }

      setVisibleRange((prev) =>
        prev.startRow === startRow && prev.endRow === endRow
          ? prev
          : { startRow, endRow }
      );
    };

    const unsubscribe = subscribeRafScroll(({ viewportHeight }) => {
      recomputeWindow(viewportHeight);
    });

    recomputeWindow(window.innerHeight || 800);
    return unsubscribe;
  }, [rows.length, rowLayouts, rowHeights, estimatedRowHeight, rowGap, overscanRows]);

  // Smooth jump to virtualized row offset when a Demand Spotlight item is picked
  useEffect(() => {
    if (!jumpTargetId || !containerRef.current) return;
    const targetIdx = items.findIndex((item) => item.id === jumpTargetId);
    if (targetIdx < 0) return;

    const targetRow = Math.floor(targetIdx / columns);
    const offsetInContainer = rowLayouts.offsets[targetRow] ?? 0;
    const containerTop =
      containerRef.current.getBoundingClientRect().top +
      (window.scrollY || window.pageYOffset || 0);
    const desiredScrollY = Math.max(0, containerTop + offsetInContainer - 90);

    // Ensure row is pre-mounted cleanly before scroll finishes
    setVisibleRange({
      startRow: Math.max(0, targetRow - overscanRows),
      endRow: Math.min(rows.length - 1, targetRow + overscanRows + 1),
    });

    rafScrollToY(desiredScrollY, 620);
    onJumpHandled?.();
  }, [jumpTargetId, items, columns, rowLayouts.offsets, overscanRows, rows.length, onJumpHandled]);

  const clampedStart = Math.max(0, Math.min(visibleRange.startRow, Math.max(0, rows.length - 1)));
  const clampedEnd = Math.max(clampedStart, Math.min(visibleRange.endRow, Math.max(0, rows.length - 1)));

  const topSpacerHeight = clampedStart > 0 ? (rowLayouts.offsets[clampedStart] ?? 0) : 0;
  const lastRenderedBottom =
    clampedEnd < rows.length
      ? (rowLayouts.offsets[clampedEnd] ?? 0) +
        (rowHeights[clampedEnd] ?? estimatedRowHeight) +
        (clampedEnd < rows.length - 1 ? rowGap : 0)
      : rowLayouts.totalHeight;
  const bottomSpacerHeight = Math.max(0, rowLayouts.totalHeight - lastRenderedBottom);

  return (
    <div ref={containerRef} className="w-full">
      {topSpacerHeight > 0 && (
        <div aria-hidden="true" style={{ height: `${topSpacerHeight}px` }} />
      )}

      <div className="flex flex-col" style={{ gap: `${rowGap}px` }}>
        {rows.slice(clampedStart, clampedEnd + 1).map((row) => (
          <VirtualizedRow
            key={row.rowIndex}
            rowIndex={row.rowIndex}
            columns={columns}
            onMeasure={(idx, h) => {
              setRowHeights((prev) =>
                prev[idx] && Math.abs(prev[idx] - h) < 2 ? prev : { ...prev, [idx]: h }
              );
            }}
          >
            {row.entries.map(({ item, index }) => renderItem(item, index))}
          </VirtualizedRow>
        ))}
      </div>

      {bottomSpacerHeight > 0 && (
        <div aria-hidden="true" style={{ height: `${bottomSpacerHeight}px` }} />
      )}
    </div>
  );
}

function VirtualizedRow({
  rowIndex,
  columns,
  onMeasure,
  children,
}: {
  rowIndex: number;
  columns: number;
  onMeasure: (rowIndex: number, height: number) => void;
  children: ReactNode;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rowRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) onMeasure(rowIndex, h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rowIndex, onMeasure]);

  return (
    <div
      ref={rowRef}
      className={
        columns === 2
          ? 'grid grid-cols-1 md:grid-cols-2 gap-5 items-start'
          : 'grid grid-cols-1 gap-5 items-start'
      }
    >
      {children}
    </div>
  );
}
