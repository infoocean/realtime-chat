const USER_A_ID = '00000000-0000-4000-8000-000000000001';
const USER_B_ID = '00000000-0000-4000-8000-000000000002';
const CHAT_ID = '9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d';
const MESSAGE_ID = 'aBcDeFgHiJkLmNoPqRsTuV';

const errorResponse = (description: string) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
      example: { success: false, message: description },
    },
  },
});

const commonErrorResponses = {
  '400': errorResponse('Invalid request'),
  '403': errorResponse('Forbidden: the user is not a member of this chat'),
  '404': errorResponse('Resource not found'),
  '409': errorResponse('Duplicate resource'),
  '500': errorResponse('Internal server error'),
};

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Scalable Chat Backend API',
    description:
      'Chat backend built with Node.js, TypeScript, PostgreSQL (Prisma) and Firebase Firestore. ' +
      'There is no JWT authentication in this assignment: the supplied userId/senderId identifies the ' +
      'requester and membership-based authorization is enforced server-side. This cannot verify that a ' +
      'supplied ID belongs to the actual caller.',
    version: '1.0.0',
  },
  servers: [{ url: 'http://localhost:5000', description: 'Local development' }],
  tags: [
    { name: 'Chats' },
    { name: 'Messages' },
    { name: 'Read Receipts' },
    { name: 'Users' },
  ],
  components: {
    parameters: {
      ChatId: {
        name: 'chatId',
        in: 'path',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        example: CHAT_ID,
      },
      MessageId: {
        name: 'messageId',
        in: 'path',
        required: true,
        schema: { type: 'string' },
        example: MESSAGE_ID,
      },
      UserIdPath: {
        name: 'userId',
        in: 'path',
        required: true,
        schema: { type: 'string', format: 'uuid' },
        example: USER_A_ID,
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        required: ['success', 'message'],
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Resource not found' },
        },
      },
      CreateChatRequest: {
        type: 'object',
        required: ['userAId', 'userBId'],
        properties: {
          userAId: { type: 'string', format: 'uuid', example: USER_A_ID },
          userBId: { type: 'string', format: 'uuid', example: USER_B_ID },
        },
      },
      CreateChatResponse: {
        type: 'object',
        required: ['success', 'message', 'data'],
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Chat retrieved successfully',
          },
          data: {
            type: 'object',
            required: ['chatId'],
            properties: {
              chatId: { type: 'string', format: 'uuid', example: CHAT_ID },
            },
          },
        },
      },
      SendMessageRequest: {
        type: 'object',
        required: ['senderId', 'text'],
        properties: {
          senderId: { type: 'string', format: 'uuid', example: USER_A_ID },
          text: {
            type: 'string',
            maxLength: 4000,
            example: 'Hello, how are you?',
          },
        },
      },
      SendMessageResponse: {
        type: 'object',
        required: ['success', 'message', 'data'],
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Message sent successfully' },
          data: {
            type: 'object',
            properties: {
              messageId: { type: 'string', example: MESSAGE_ID },
              chatId: { type: 'string', format: 'uuid', example: CHAT_ID },
              senderId: { type: 'string', format: 'uuid', example: USER_A_ID },
              text: { type: 'string', example: 'Hello, how are you?' },
              createdAt: {
                type: 'string',
                format: 'date-time',
                example: '2026-12-25T10:00:00.000Z',
              },
            },
          },
        },
      },
      Message: {
        type: 'object',
        properties: {
          messageId: { type: 'string', example: MESSAGE_ID },
          chatId: { type: 'string', format: 'uuid', example: CHAT_ID },
          senderId: { type: 'string', format: 'uuid', example: USER_A_ID },
          text: { type: 'string', example: 'Hello, how are you?' },
          createdAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
            example: '2026-12-25T10:00:00.000Z',
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            nullable: true,
            example: null,
          },
          isEdited: { type: 'boolean', example: false },
          isDeleted: { type: 'boolean', example: false },
        },
      },
      GetMessagesResponse: {
        type: 'object',
        required: ['success', 'message', 'data'],
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'Messages retrieved successfully',
          },
          data: {
            type: 'object',
            properties: {
              messages: {
                type: 'array',
                items: { $ref: '#/components/schemas/Message' },
              },
              nextCursor: {
                type: 'string',
                nullable: true,
                example: null,
                description:
                  'Opaque cursor for the next page. Pass it as the cursor query parameter.',
              },
              hasMore: { type: 'boolean', example: false },
            },
          },
        },
      },
      MarkMessageReadRequest: {
        type: 'object',
        required: ['userId'],
        properties: {
          userId: { type: 'string', format: 'uuid', example: USER_B_ID },
        },
      },
      UpdateLastSeenRequest: {
        type: 'object',
        required: ['userId', 'messageId'],
        properties: {
          userId: { type: 'string', format: 'uuid', example: USER_B_ID },
          messageId: { type: 'string', example: MESSAGE_ID },
        },
      },
      SimpleSuccessResponse: {
        type: 'object',
        required: ['success', 'message'],
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Message marked as read' },
        },
      },
      UserChat: {
        type: 'object',
        properties: {
          chatId: { type: 'string', format: 'uuid', example: CHAT_ID },
          type: { type: 'string', enum: ['DIRECT', 'GROUP'], example: 'DIRECT' },
          members: {
            type: 'array',
            items: { type: 'string', format: 'uuid' },
            example: [USER_A_ID, USER_B_ID],
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            example: '2026-12-25T09:00:00.000Z',
          },
        },
      },
      UserChatsResponse: {
        type: 'object',
        required: ['success', 'message', 'data'],
        properties: {
          success: { type: 'boolean', example: true },
          message: {
            type: 'string',
            example: 'User chats retrieved successfully',
          },
          data: {
            type: 'array',
            items: { $ref: '#/components/schemas/UserChat' },
          },
        },
      },
    },
  },
  paths: {
    '/api/chat/create': {
      post: {
        tags: ['Chats'],
        summary: 'Create or get a direct chat',
        description:
          'Returns the existing direct chat between the two users, or creates a new one. ' +
          'User order does not matter and concurrent requests cannot create duplicates.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateChatRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Existing direct chat retrieved',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateChatResponse' },
              },
            },
          },
          '201': {
            description: 'New direct chat created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateChatResponse' },
              },
            },
          },
          ...commonErrorResponses,
        },
      },
    },
    '/api/chat/{chatId}/message/send': {
      post: {
        tags: ['Messages'],
        summary: 'Send a message',
        parameters: [{ $ref: '#/components/parameters/ChatId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SendMessageRequest' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Message sent successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SendMessageResponse' },
              },
            },
          },
          ...commonErrorResponses,
        },
      },
    },
    '/api/chat/{chatId}/messages': {
      get: {
        tags: ['Messages'],
        summary: 'Get messages with cursor-based pagination',
        description:
          'Returns messages ordered by createdAt ascending (document ID breaks timestamp ties). ' +
          'Because JWT authentication is not implemented, the userId query parameter is required ' +
          'and is used to verify chat membership.',
        parameters: [
          { $ref: '#/components/parameters/ChatId' },
          {
            name: 'userId',
            in: 'query',
            required: true,
            description: 'UUID of the requesting user, used for membership validation',
            schema: { type: 'string', format: 'uuid' },
            example: USER_A_ID,
          },
          {
            name: 'limit',
            in: 'query',
            required: false,
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 },
            example: 50,
          },
          {
            name: 'cursor',
            in: 'query',
            required: false,
            description: 'Opaque nextCursor returned by a previous response',
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': {
            description: 'Messages retrieved successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/GetMessagesResponse' },
              },
            },
          },
          ...commonErrorResponses,
        },
      },
    },
    '/api/chat/{chatId}/message/{messageId}/read': {
      post: {
        tags: ['Read Receipts'],
        summary: 'Mark a message as read',
        description:
          'Creates a read receipt for the user. Repeated calls are idempotent and keep the ' +
          'original readAt. A user cannot mark their own message as read.',
        parameters: [
          { $ref: '#/components/parameters/ChatId' },
          { $ref: '#/components/parameters/MessageId' },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MarkMessageReadRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Message marked as read',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/SimpleSuccessResponse',
                },
              },
            },
          },
          ...commonErrorResponses,
        },
      },
    },
    '/api/chat/{chatId}/lastseen': {
      post: {
        tags: ['Read Receipts'],
        summary: 'Update the last-seen message for a user',
        description:
          'Stores the last-seen message per user in Firestore. The position never moves backwards.',
        parameters: [{ $ref: '#/components/parameters/ChatId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateLastSeenRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Last seen updated successfully',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/SimpleSuccessResponse',
                },
              },
            },
          },
          ...commonErrorResponses,
        },
      },
    },
    '/api/user/{userId}/chats': {
      get: {
        tags: ['Users'],
        summary: 'List chats for a user',
        description:
          'Returns chats where the user is a member, ordered by updatedAt descending. ' +
          'Supports optional page and limit query parameters.',
        parameters: [
          { $ref: '#/components/parameters/UserIdPath' },
          {
            name: 'page',
            in: 'query',
            required: false,
            schema: { type: 'integer', minimum: 1, default: 1 },
            example: 1,
          },
          {
            name: 'limit',
            in: 'query',
            required: false,
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
            example: 20,
          },
        ],
        responses: {
          '200': {
            description: 'User chats retrieved successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserChatsResponse' },
              },
            },
          },
          ...commonErrorResponses,
        },
      },
    },
  },
};
