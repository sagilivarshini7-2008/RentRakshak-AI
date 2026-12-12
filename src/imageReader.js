import { createWorker } from 'tesseract.js'

export async function readImage(file, onProgress) {
  const worker = await createWorker('eng+tel', 1, {
    logger: (message) => {
      if (message.status === 'recognizing text') {
        onProgress?.(Math.round(message.progress * 100))
      }
    }
  })

  try {
    const result = await worker.recognize(file)
    const text = result.data.text.trim()

    if (!text) {
      throw new Error(
        'No readable text found. Please upload a clearer image.'
      )
    }

    return {
      totalPages: 1,
      pages: [
        {
          pageNumber: 1,
          text
        }
      ],
      fullText: text
    }
  } finally {
    await worker.terminate()
  }
}