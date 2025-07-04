export interface UploadResponse {
    message: string;
    error: string;
    success: boolean;
    data: {
        key: string;
        url: string;
        filename: string;
        size: number;
        mimeType: string;
    };
}

export interface UploadError {
    message: string;
    error: string;
    success: false;
} 