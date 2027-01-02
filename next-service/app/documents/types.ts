export type DocumentSummary = {
    id: number;
    name: string;
    contentType: string;
    sizeBytes: number;
    status: string;
    error: string | null;
    createdAt: string;
    updatedAt: string;
};

export type CreateDocumentResult = {
    id: number;
    name: string;
    contentType: string;
    sizeBytes: number;
    status: string;
    uploadUrl: string;
    headers: {
        "Content-Type": string;
        "Content-Length": string;
    };
};

export type CompleteDocumentResult = {
    id: number;
    name: string;
    contentType: string;
    sizeBytes: number;
    status: string;
};
