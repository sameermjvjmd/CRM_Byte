export interface ImportPreviewResponse {
    fileToken: string;
    headers: string[];
    previewRows: Record<string, string>[];
    totalRowsEstimate: number;
}

export interface ImportMappingRequest {
    fileToken: string;
    entityType: string;
    fieldMapping: Record<string, string>; // Header -> PropertyName
    updateExisting: boolean;
}

export interface ImportResult {
    totalProcessed: number;
    successCount: number;
    errorCount: number;
    errors: string[];
    skipped: string[];
}
