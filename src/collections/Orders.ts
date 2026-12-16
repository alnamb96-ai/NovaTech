import { APIError, type CollectionConfig, type FieldAccess } from 'payload'
import { adminOnly } from './Products'

const staff: FieldAccess = ({ req }) => req.user?.collection === 'admins'
const serverField = { create: staff, update: () => false }

export const Orders: CollectionConfig = {
  slug: 'orders',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'status', 'total', 'createdAt'] },
  access: {
    read: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { owner: { equals: req.user.id } } : false,
    create: ({ req }) => req.context.storeCheckout === true,
    update: adminOnly, delete: adminOnly,
  },
  hooks: {
    beforeValidate: [async ({ data, operation, req }) => {
      if (operation !== 'create' || !data) return data
      if (!Array.isArray(data.lines) || !data.lines.length || data.lines.length > 12) throw new APIError('Invalid order lines', 400)
      let total = 0
      const seen = new Set<string>()
      for (const line of data.lines) {
        if (!line || !['string', 'number'].includes(typeof line.product) || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 10 || seen.has(String(line.product))) throw new APIError('Invalid order item', 400)
        seen.add(String(line.product))
        const product = await req.payload.findByID({ collection: 'products', id: line.product, depth: 0, overrideAccess: false, user: req.user, req, disableErrors: true })
        if (!product?.active) throw new APIError('Product unavailable', 409)
        line.unitPrice = product.price
        line.title = product.title
        total += Math.round(product.price * 100) * line.quantity
      }
      return { ...data, total: total / 100, owner: req.user?.collection === 'users' ? req.user.id : null, status: 'pending' }
    }],
  },
  fields: [
    { name: 'name', type: 'text', required: true, minLength: 2, maxLength: 80 },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text', required: true, maxLength: 25, validate: value => typeof value === 'string' && /^\+?[0-9 ()-]{7,24}$/.test(value) && value.replace(/\D/g, '').length >= 7 || 'Invalid phone number.' },
    { name: 'address', type: 'textarea', required: true, minLength: 8, maxLength: 400 },
    { name: 'owner', type: 'relationship', relationTo: 'users', index: true, access: serverField },
    { name: 'lines', type: 'array', required: true, minRows: 1, maxRows: 12, access: { update: () => false }, fields: [
      { name: 'product', type: 'relationship', relationTo: 'products', required: true, access: { update: () => false } },
      { name: 'quantity', type: 'number', required: true, min: 1, max: 10, access: { update: () => false } },
      { name: 'title', type: 'text', access: serverField },
      { name: 'unitPrice', type: 'number', access: serverField },
    ] },
    { name: 'total', type: 'number', access: serverField },
    { name: 'status', type: 'select', options: ['pending', 'confirmed', 'completed', 'cancelled'], defaultValue: 'pending', access: { create: staff, update: staff } },
  ],
}
