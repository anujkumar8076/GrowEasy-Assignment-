import { parse } from 'csv-parse';
import { Readable } from 'stream';

/**
 * Parses a CSV buffer into an array of row objects.
 * Returns { headers: string[], rows: Record<string, string>[] }
 */
export async function parseCSV(buffer) {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headers = [];

    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true,
    });

    parser.on('readable', () => {
      let record;
      while ((record = parser.read()) !== null) {
        if (headers.length === 0) {
          headers = Object.keys(record);
        }
        rows.push(record);
      }
    });

    parser.on('error', reject);
    parser.on('end', () => resolve({ headers, rows }));

    Readable.from(buffer).pipe(parser);
  });
}

/**
 * Splits an array into chunks of a given size.
 */
export function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}
