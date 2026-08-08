export interface CRMRecord {
  _row_index: number;
  _skipped: boolean;
  _skip_reason: string | null;
  created_at: string | null;
  name: string | null;
  email: string | null;
  country_code: string | null;
  mobile_without_country_code: string | null;
  company: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  lead_owner: string | null;
  crm_status: string | null;
  crm_note: string | null;
  data_source: string | null;
  possession_time: string | null;
  description: string | null;
}

export interface PreviewResponse {
  filename: string;
  total_rows: number;
  headers: string[];
  preview_rows: Record<string, string>[];
  all_rows: Record<string, string>[];
}

export interface ImportResponse {
  total_input: number;
  total_imported: number;
  total_skipped: number;
  records: CRMRecord[];
  skipped_records: CRMRecord[];
}

export type AppStep = 'upload' | 'preview' | 'importing' | 'results';
