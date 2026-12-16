import type { CollectionConfig, Access } from 'payload'
import { categories } from '@/lib/store'
import { catalogTag, invalidateStore, productTag } from '@/lib/invalidate-store'

export const adminOnly: Access = ({ req }) => req.user?.collection === 'admins'

export const Products: CollectionConfig = {
  slug: 'products',
  orderable: true,
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'category', 'price', 'active'] },
  access: {
    read: ({ req }) => req.user?.collection === 'admins' ? true : { active: { equals: true } },
    create: adminOnly, update: adminOnly, delete: adminOnly,
  },
  hooks: {
    afterChange: [({ doc, previousDoc }) => {
      invalidateStore(catalogTag, productTag(doc.slug), ...(previousDoc?.slug ? [productTag(previousDoc.slug)] : []))
    }],
    afterDelete: [({ doc }) => { invalidateStore(catalogTag, productTag(doc.slug)) }],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 130 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true, maxLength: 100, validate: value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || 'Use lowercase letters, numbers and hyphens.' },
    { name: 'category', type: 'select', required: true, index: true, options: categories.map(({ id, name }) => ({ value: id, label: name })) },
    { name: 'summary', type: 'text', required: true, maxLength: 190 },
    { name: 'description', type: 'textarea', required: true },
    { name: 'price', type: 'number', required: true, min: 1, max: 100000 },
    { name: 'oldPrice', type: 'number', min: 1, max: 100000, validate: (value, { siblingData }) => value == null || value > Number((siblingData as { price?: number }).price) || 'Previous price must exceed current price.' },
    { name: 'badge', type: 'select', options: [{ label: 'جديد', value: 'new' }, { label: 'الأكثر طلبًا', value: 'popular' }] },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'specs', type: 'array', maxRows: 16, fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }] },
    { name: 'active', type: 'checkbox', defaultValue: true, index: true },
  ],
}
