// app/api/upload/route.ts
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSignedUploadParams } from '@/lib/cloudinary'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return Response.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const params = getSignedUploadParams()
  return Response.json(params)
}
