import type { CollectionConfig } from 'payload'
import { adminOnly } from './Products'

export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: { useAsTitle: 'name' },
  access: {
    read: adminOnly, update: adminOnly, delete: adminOnly,
    create: ({ req }) => req.context.storeContact === true,
  },
  fields: [
    { name: 'name', type: 'text', required: true, minLength: 2, maxLength: 80 },
    { name: 'email', type: 'email', required: true },
    { name: 'message', type: 'textarea', required: true, minLength: 10, maxLength: 1500 },
  ],
}
