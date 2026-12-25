import {
  FieldPath,
  FieldValue,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase-admin/firestore';
import { getDb } from '../../config/firebase';
import { BadRequestError } from '../../shared/errors/AppError';
import { timestampToDate } from '../../shared/utils/firestore';
import type { MessagesPageCursor, StoredMessage } from './message.types';

interface RawMessageData {
  senderId: string;
  text: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isEdited?: boolean;
  isDeleted?: boolean;
}

function mapSnapshotToStoredMessage(
  snapshot: QueryDocumentSnapshot<DocumentData>,
): StoredMessage {
  const data = snapshot.data() as RawMessageData;
  return {
    id: snapshot.id,
    senderId: data.senderId,
    text: data.text,
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
    isEdited: data.isEdited ?? false,
    isDeleted: data.isDeleted ?? false,
  };
}

export function encodeCursor(cursor: MessagesPageCursor): string {
  return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url');
}

export function decodeCursor(encoded: string): MessagesPageCursor {
  let parsed: unknown;
  try {
    parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as unknown;
  } catch {
    throw new BadRequestError('Invalid cursor');
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('createdAtMs' in parsed) ||
    !('messageId' in parsed)
  ) {
    throw new BadRequestError('Invalid cursor');
  }

  const { createdAtMs, messageId } = parsed as Record<string, unknown>;
  if (
    typeof createdAtMs !== 'number' ||
    !Number.isFinite(createdAtMs) ||
    typeof messageId !== 'string' ||
    messageId.length === 0
  ) {
    throw new BadRequestError('Invalid cursor');
  }

  return { createdAtMs, messageId };
}

export async function createMessage(
  chatId: string,
  senderId: string,
  text: string,
): Promise<StoredMessage> {
  const db = getDb();
  const messageRef = db
    .collection('chats')
    .doc(chatId)
    .collection('messages')
    .doc();

  await messageRef.set({
    senderId,
    text,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: null,
    isEdited: false,
    isDeleted: false,
  });

  const snapshot = await messageRef.get();
  return mapSnapshotToStoredMessage(
    snapshot as QueryDocumentSnapshot<DocumentData>,
  );
}

export async function findMessageById(
  chatId: string,
  messageId: string,
): Promise<StoredMessage | null> {
  const db = getDb();
  const snapshot = await db
    .collection('chats')
    .doc(chatId)
    .collection('messages')
    .doc(messageId)
    .get();

  if (!snapshot.exists) {
    return null;
  }
  return mapSnapshotToStoredMessage(
    snapshot as QueryDocumentSnapshot<DocumentData>,
  );
}

export interface MessagesPage {
  messages: StoredMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function listMessages(
  chatId: string,
  limit: number,
  cursor: MessagesPageCursor | null,
): Promise<MessagesPage> {
  const db = getDb();

  let query = db
    .collection('chats')
    .doc(chatId)
    .collection('messages')
    .orderBy('createdAt', 'asc')
    .orderBy(FieldPath.documentId(), 'asc');

  if (cursor) {
    query = query.startAfter(
      Timestamp.fromMillis(cursor.createdAtMs),
      cursor.messageId,
    ) as typeof query;
  }

  // Fetch one extra document to determine hasMore without a count query.
  const snapshot = await query.limit(limit + 1).get();
  const documents = snapshot.docs;

  const hasMore = documents.length > limit;
  const pageDocuments = hasMore ? documents.slice(0, limit) : documents;
  const messages = pageDocuments.map(mapSnapshotToStoredMessage);

  let nextCursor: string | null = null;
  if (hasMore) {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.createdAt) {
      nextCursor = encodeCursor({
        createdAtMs: lastMessage.createdAt.getTime(),
        messageId: lastMessage.id,
      });
    }
  }

  return { messages, nextCursor, hasMore };
}
