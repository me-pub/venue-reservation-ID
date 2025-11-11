import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { images } from '../db/schema'
import * as fs from 'fs/promises'
import * as path from 'path'

const getDb = async () => (await import('./db')).db

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')

// Ensure upload directory exists
async function ensureUploadDir() {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true })
  } catch (error) {
    console.error('Failed to create upload directory:', error)
  }
}

export const uploadImage = createServerFn({ method: 'POST' })
  .inputValidator(
    (data: {
      entityType: 'venue' | 'court'
      entityId: string
      fileName: string
      fileData: string // base64
      mimeType: string
    }) => data
  )
  .handler(async ({ data }) => {
    await ensureUploadDir()

    const { entityType, entityId, fileName, fileData, mimeType } = data
    const db = await getDb()

    // Validate mime type
    if (!mimeType.startsWith('image/')) {
      throw new Error('Only image files are allowed')
    }

    // Generate unique filename
    const ext = fileName.split('.').pop() || 'jpg'
    const uniqueFileName = `${entityType}-${entityId}-${randomUUID()}.${ext}`
    const filePath = path.join(UPLOAD_DIR, uniqueFileName)
    const relativePath = `/uploads/${uniqueFileName}`

    try {
      // Save file
      const buffer = Buffer.from(fileData, 'base64')
      await fs.writeFile(filePath, buffer)

      // Get file size
      const stats = await fs.stat(filePath)

      // Find max display order for this entity
      const existingImages = await db
        .select()
        .from(images)
        .where(eq(images.entityId, entityId))

      const maxOrder = existingImages.length > 0 
        ? Math.max(...existingImages.map(img => img.displayOrder))
        : -1

      // Save to database
      const imageId = randomUUID()
      await db.insert(images).values({
        id: imageId,
        entityType,
        entityId,
        fileName,
        filePath: relativePath,
        mimeType,
        fileSize: stats.size,
        displayOrder: maxOrder + 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      return {
        id: imageId,
        fileName,
        filePath: relativePath,
        mimeType,
        fileSize: stats.size,
      }
    } catch (error) {
      // Clean up file if database insert fails
      try {
        await fs.unlink(filePath)
      } catch {}
      throw error
    }
  })

export const getEntityImages = createServerFn({ method: 'GET' })
  .inputValidator((data: string) => data)
  .handler(async ({ data: entityId }) => {
    const db = await getDb()
    return db
      .select()
      .from(images)
      .where(eq(images.entityId, entityId))
      .orderBy(images.displayOrder)
  })

export const deleteImage = createServerFn({ method: 'POST' })
  .inputValidator((data: { imageId: string }) => data)
  .handler(async ({ data }) => {
    const db = await getDb()
    
    // Get image record
    const imageRecord = await db
      .select()
      .from(images)
      .where(eq(images.id, data.imageId))
      .limit(1)

    if (imageRecord.length === 0) {
      throw new Error('Image not found')
    }

    const image = imageRecord[0]

    // Delete file from filesystem
    try {
      const filePath = path.join(process.cwd(), 'public', image.filePath.substring(1))
      await fs.unlink(filePath)
    } catch (error) {
      console.error('Failed to delete file:', error)
    }

    // Delete from database
    await db.delete(images).where(eq(images.id, data.imageId))

    return { success: true }
  })

export const reorderImages = createServerFn({ method: 'POST' })
  .inputValidator((data: { imageIds: string[] }) => data)
  .handler(async ({ data }) => {
    const db = await getDb()

    for (let i = 0; i < data.imageIds.length; i++) {
      await db
        .update(images)
        .set({ displayOrder: i, updatedAt: new Date() })
        .where(eq(images.id, data.imageIds[i]))
    }

    return { success: true }
  })
