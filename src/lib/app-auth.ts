import { cookies } from 'next/headers'
import { createLocalReq, logoutOperation } from 'payload'
import { getPayloadClient } from './payload'

const cookieName = 'app-session'
const age = 7 * 24 * 60 * 60

export function createAppAuth(collection: 'users') {
  async function current() {
    const token = (await cookies()).get(cookieName)?.value
    if (!token) return null
    const payload = await getPayloadClient()
    const { user } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) })
    return user?.collection === collection ? user : null
  }
  return {
    current,
    async login(email: string, password: string) {
      const payload = await getPayloadClient()
      const result = await payload.login({ collection, data: { email, password }, overrideAccess: false })
      if (!result.token) throw new Error('Missing session')
      ;(await cookies()).set(cookieName, result.token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: age })
    },
    async logout() {
      try {
        const user = await current()
        if (user) {
          const payload = await getPayloadClient()
          const req = await createLocalReq({ user }, payload)
          await logoutOperation({ collection: payload.collections[collection], req })
        }
      } finally { (await cookies()).delete(cookieName) }
    },
  }
}

export const appAuth = createAppAuth('users')
