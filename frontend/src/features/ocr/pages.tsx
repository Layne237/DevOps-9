import { ScreenPlaceholder } from '../../components/ScreenPlaceholder';

// Owner: ATANGA

export function ScanNotebookPage() {
  return (
    <ScreenPlaceholder
      title="Scan my notebook"
      owner="ATANGA"
      stitch="scan_notebook_ocr_camera"
      requirements="FR-S04"
    />
  );
}

export function ReviewDraftsPage() {
  return (
    <ScreenPlaceholder
      title="Review OCR drafts"
      owner="ATANGA"
      stitch="review_ocr_drafts_agrolink"
      requirements="FR-S04"
    />
  );
}
