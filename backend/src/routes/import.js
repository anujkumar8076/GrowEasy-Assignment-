import express from 'express';
import multer from 'multer';
import { parseCSV } from '../utils/csvParser.js';
import { extractCRMRecords } from '../services/aiExtractor.js';

const router = express.Router();

// Store file in memory (no disk I/O needed)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.originalname.endsWith('.csv')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are accepted'));
    }
  },
});

/**
 * POST /api/preview
 * Upload and parse CSV — returns raw rows for preview.
 * No AI processing here.
 */
router.post('/preview', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { headers, rows } = await parseCSV(req.file.buffer);

    if (rows.length === 0) {
      return res.status(400).json({ error: 'CSV file contains no data rows' });
    }

    res.json({
      filename: req.file.originalname,
      total_rows: rows.length,
      headers,
      // Send first 100 rows for preview to keep response fast
      preview_rows: rows.slice(0, 100),
      // Send all rows as base64 so frontend can pass them back for import
      // (avoids re-upload; keeps backend stateless)
      all_rows: rows,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/import
 * Accepts pre-parsed rows from the frontend and runs AI extraction.
 */
router.post('/import', express.json({ limit: '20mb' }), async (req, res, next) => {
  try {
    const { rows } = req.body;

    if (!rows || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'No rows provided for import' });
    }

    if (rows.length > 5000) {
      return res.status(400).json({ error: 'Maximum 5000 rows per import' });
    }

    const result = await extractCRMRecords(rows);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export { router as importRouter };
