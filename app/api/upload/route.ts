// app/api/upload/route.ts
import { getServerSession } from 'next-auth'
import { adminAuthOptions } from '@/lib/auth-admin'
import { getSignedUploadParams } from '@/lib/cloudinary'

export async function GET() {
  try {
    const session = await getServerSession(adminAuthOptions)
    if (!session || session.user.role !== 'admin') {
      return Response.json({ error: 'Unauthorised' }, { status: 401 })
    }

    const params = getSignedUploadParams()
    return Response.json(params)
  } catch (err) {
    console.error('GET /api/upload:', err)
    return Response.json({ error: 'Failed to generate upload signature' }, { status: 500 })
  }
}
