import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getDb } from '../../config/firebase';
import { timestampToDate } from '../../shared/utils/firestore';

interface LastSeenData {
  userId: string;
  lastSeenMessageId: string;
  lastSeenMessageCreatedAt?: unknown;
  lastSeenAt?: unknown;
}

/**
 * Compares two message positions the same way messages are ordered:
 * createdAt ascending, then document ID ascending.
 * Returns a positive number if position A is after position B.
 */
function compareMessagePositions(
  aCreatedAt: Date | null,
  aMessageId: string,
  bCreatedAt: Date | null,
  bMessageId: string,
): number {
  if (aCreatedAt && bCreatedAt) {
    const diff = aCreatedAt.getTime() - bCreatedAt.getTime();
    if (diff !== 0) {
      return diff;
    }
  } else if (aCreatedAt && !bCreatedAt) {
    return 1;
  } else if (!aCreatedAt && bCreatedAt) {
    return -1;
  }

  if (aMessageId < bMessageId) return -1;
  if (aMessageId > bMessageId) return 1;
  return 0;
}

export async function createReadReceiptIfAbsent(
  chatId: string,
  messageId: string,
  userId: string,
): Promise<void> {
  const db = getDb();
  const receiptRef = db
    .collection('chats')
    .doc(chatId)
    .collection('messages')
    .doc(messageId)
    .collection('readReceipts')
    .doc(userId);

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(receiptRef);
    if (snapshot.exists) {
      // Idempotent: keep the original readAt timestamp.
      return;
    }
    transaction.set(receiptRef, {
      userId,
      readAt: FieldValue.serverTimestamp(),
    });
  });
}

export async function updateLastSeenIfForward(
  chatId: string,
  userId: string,
  messageId: string,
  messageCreatedAt: Date | null,
): Promise<void> {
  const db = getDb();
  const lastSeenRef = db
    .collection('chats')
    .doc(chatId)
    .collection('lastSeen')
    .doc(userId);

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(lastSeenRef);

    if (snapshot.exists) {
      const data = snapshot.data() as LastSeenData | undefined;
      if (data) {
        const existingCreatedAt = timestampToDate(
          data.lastSeenMessageCreatedAt,
        );
        const comparison = compareMessagePositions(
          existingCreatedAt,
          data.lastSeenMessageId,
          messageCreatedAt,
          messageId,
        );
        if (comparison >= 0) {
          // Already at or past this message: never move backwards.
          return;
        }
      }
    }

    transaction.set(lastSeenRef, {
      userId,
      lastSeenMessageId: messageId,
      lastSeenMessageCreatedAt: messageCreatedAt
        ? Timestamp.fromDate(messageCreatedAt)
        : null,
      lastSeenAt: FieldValue.serverTimestamp(),
    });
  });
}
