import { getDatabase } from '../../config/getDatabase.ts'

export async function logout(id: string) {
  await getDatabase().session.update({ where: { id }, data: { revoked_at: new Date() } })
}
