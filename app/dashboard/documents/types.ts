// app/dashboard/documents/types.ts

export type DocumentKind = "image" | "pdf" | "other";

/** One flattened attachment, joined with the client it was sent to/from
 *  and the message it came from. A single message with 3 attachments
 *  produces 3 of these. */
export interface DocumentAttachment {
  id: string; // `${messageId}-${attachmentIndex}` — attachments have no own id
  messageId: string;
  clientUid: string;
  clientName: string;
  senderName: string;
  name: string;
  url: string;
  contentType: string;
  sizeBytes: number;
  createdAt: Date;
}
