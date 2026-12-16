import type { CollectionConfig } from 'payload'
import { adminOnly } from './Products'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: { tokenExpiration: 60 * 60 * 24 * 7, maxLoginAttempts: 8, lockTime: 600000, useSessions: true },
  admin: { useAsTitle: 'email' },
  access: {
    admin: () => false,
    create: ({ req }) => req.user?.collection === 'admins' || req.context.storeSignup === true,
    read: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    update: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { id: { equals: req.user.id } } : false,
    delete: adminOnly,
  },
  fields: [{ name: 'name', type: 'text', required: true, minLength: 2, maxLength: 80 }],
}
