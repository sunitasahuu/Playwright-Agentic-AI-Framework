export const pagedUsersSchema = {
  type: 'object',
  required: ['users', 'total', 'skip', 'limit'],
  properties: {
    users: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['id', 'firstName', 'lastName', 'email', 'username'],
        properties: {
          id: { type: 'number' },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          email: { type: 'string' },
          username: { type: 'string' }
        },
        additionalProperties: true
      }
    },
    total: { type: 'number' },
    skip: { type: 'number' },
    limit: { type: 'number' }
  },
  additionalProperties: true
} as const;

export const pagedProductsSchema = {
  type: 'object',
  required: ['products', 'total', 'skip', 'limit'],
  properties: {
    products: {
      type: 'array',
      minItems: 1,
      items: {
        type: 'object',
        required: ['id', 'title', 'price'],
        properties: {
          id: { type: 'number' },
          title: { type: 'string' },
          price: { type: 'number' }
        },
        additionalProperties: true
      }
    },
    total: { type: 'number' },
    skip: { type: 'number' },
    limit: { type: 'number' }
  },
  additionalProperties: true
} as const;
