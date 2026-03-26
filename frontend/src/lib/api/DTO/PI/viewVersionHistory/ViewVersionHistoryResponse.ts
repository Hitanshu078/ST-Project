import type { VersionHistoryData } from './VersionHistoryData'

export interface ViewVersionHistoryResponse {
  message: string
  versions: VersionHistoryData[]
}
