import { DocumentSummary } from "./types";

export function HistoryList({ documents }: { documents: DocumentSummary[] }) {
    if (documents.length === 0) {
        return <p>No documents yet</p>;
    }

    return (
        <ul>
            {documents.map((document) => (
                <li key={document.id}>
                    {document.name}
                    {document.status}
                    {document.error}
                    {document.createdAt}
                    {document.updatedAt}
                </li>
            ))}
        </ul>
    );
}
