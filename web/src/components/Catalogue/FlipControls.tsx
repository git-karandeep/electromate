import { Icon } from '../Icon';
import { pageLabel, progressPercent } from '../../lib/pageLabel';

export function FlipControls({
  pageIndex,
  totalPages,
  onPrevious,
  onNext,
  onFullscreen,
}: {
  pageIndex: number;
  totalPages: number;
  onPrevious: () => void;
  onNext: () => void;
  onFullscreen: () => void;
}) {
  const progress = progressPercent(pageIndex, totalPages);
  return (
    <div className="flip-controls">
      <button type="button" className="icon-button control-button" aria-label="Previous page" onClick={onPrevious}>
        <Icon name="previous" />
      </button>
      <span className="page-label" aria-live="polite">
        {pageLabel(pageIndex, totalPages)}
      </span>
      <div className="progress-track" role="progressbar" aria-label="Catalogue progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        <i style={{ width: `${progress}%` }}></i>
      </div>
      <button type="button" className="icon-button control-button" aria-label="Next page" onClick={onNext}>
        <Icon name="next" />
      </button>
      <button type="button" className="icon-button control-button" aria-label="Full-screen catalogue" onClick={onFullscreen}>
        <Icon name="fullscreen" />
      </button>
    </div>
  );
}
