/// <reference types="vite/client" />

export interface GameComponentProps {
  onReportResult?: (summary: import('../hub/types').GameResultSummary) => void
}
