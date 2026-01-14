import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import multer from 'multer'
import axios from 'axios'
import FormData from 'form-data'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())

// Multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({ storage })

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running' })
})

// Pinata upload endpoint
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    const { name, description } = req.body

    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' })
    }

    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' })
    }

    const PINATA_API_KEY = process.env.PINATA_API_KEY
    const PINATA_SECRET = process.env.PINATA_SECRET_API_KEY

    if (!PINATA_API_KEY || !PINATA_SECRET) {
      return res.status(500).json({ error: 'Pinata credentials not configured' })
    }

    // Upload image to Pinata
    const imageFormData = new FormData()
    imageFormData.append('file', Buffer.from(req.file.buffer), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    })

    const imageResponse = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      imageFormData,
      {
        headers: {
          ...imageFormData.getHeaders(),
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET,
        },
      }
    )

    const imageHash = imageResponse.data.IpfsHash

    // Create metadata JSON
    const metadata = {
      name,
      description,
      image: `https://gateway.pinata.cloud/ipfs/${imageHash}`,
    }

    // Upload metadata to Pinata
    const metadataResponse = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      metadata,
      {
        headers: {
          'Content-Type': 'application/json',
          pinata_api_key: PINATA_API_KEY,
          pinata_secret_api_key: PINATA_SECRET,
        },
      }
    )

    const metadataHash = metadataResponse.data.IpfsHash
    const metadataUrl = `https://gateway.pinata.cloud/ipfs/${metadataHash}`

    res.json({ 
      success: true, 
      metadataUrl,
      imageHash,
      metadataHash
    })
  } catch (error) {
    console.error('Upload error:', error.message)
    res.status(500).json({ 
      error: 'Upload failed',
      details: error.message 
    })
  }
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`)
  console.log(`📍 Accessible at http://127.0.0.1:${PORT}`)
  console.log('✅ CORS enabled for frontend')
  console.log('📌 Pinata integration active')
})
