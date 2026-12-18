import { Skeleton } from '../../01-atoms/01.17-Skeleton/Skeleton';

export type SkeletonPresetName = 'list' | 'card' | 'table-row' | 'form';

/** Placeholder shapes for the layouts that wait on data. */
export function SkeletonPreset({ preset }: { preset: SkeletonPresetName }) {
  if (preset === 'card')
    return (
      <div className="m-state-card">
        <Skeleton shape="rect" />
        <Skeleton lines={2} />
      </div>
    );
  if (preset === 'table-row')
    return (
      <div className="m-state-table">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} shape="rect" />
        ))}
      </div>
    );
  if (preset === 'form')
    return (
      <div className="m-state-form">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} shape="rect" />
        ))}
      </div>
    );
  return (
    <div className="m-state-list">
      {[0, 1, 2].map((row) => (
        <div key={row} className="m-state-row">
          <Skeleton shape="circle" />
          <Skeleton lines={1} />
        </div>
      ))}
    </div>
  );
}
