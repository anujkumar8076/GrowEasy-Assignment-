import Anthropic from '@anthropic-ai/sdk';
import { chunkArray } from '../utils/csvParser.js';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const BATCH_SIZE = 20;
const MAX_RETRIES = 3;

const CRM_STATUS_VALUES = [
  'GOOD_LEAD_FOLLOW_UP',
  'DID_NOT_CONNECT',
  'BAD_LEAD',
  'SALE_DONE',
];

const DATA_SOURCE_VALUES = [
  'leads_on_demand',
  'meridian_tower',
  'eden_park',
  'varah_swamy',
  'sarjapur_plots',
];

const SYSTEM_PROMPT = `You are a CRM data extraction specialist. Your job is to intelligently map CSV rows from any format into a standardized GrowEasy CRM structure.

CSV files come from diverse sources: Facebook Lead exports, Google Ads, Excel sheets, Real Estate CRM exports, sales reports, and manually created spreadsheets. Column names will vary wildly. You must use intelligent field matching, not exact column name matching.

## Output Format
Return ONLY a valid JSON object with this exact structure:
{
  "records": [
    {
      "_row_index": <number>,
      "created_at": <string|null>,
      "name": <string|null>,
      "email": <string|null>,
      "country_code": <string|null>,
      "mobile_without_country_code": <string|null>,
      "company": <string|null>,
      "city": <string|null>,
      "state": <string|null>,
      "country": <string|null>,
      "lead_owner": <string|null>,
      "crm_status": <string|null>,
      "crm_note": <string|null>,
      "data_source": <string|null>,
      "possession_time": <string|null>,
      "description": <string|null>,
      "_skipped": <boolean>,
      "_skip_reason": <string|null>
    }
  ]
}

## Field Mapping Rules

**name**: Look for: full_name, first_name+last_name (combine with space), contact_name, lead_name, person_name, customer_name, fname, lname, prospect_name, client_name, Name, etc.

**email**: Look for: email_address, email, e-mail, mail, contact_email, primary_email, work_email, business_email, Email, etc. If multiple emails exist, use the first one and append the rest to crm_note.

**mobile_without_country_code**: Look for: phone, mobile, phone_number, cell, contact_number, tel, telephone, whatsapp, mob, ph_no, Phone, Mobile, Contact, etc. Strip country codes (+91, 91, +1, 1, etc.) from the number itself - put ONLY the local number here. If multiple phones exist, use the first one and append the rest to crm_note.

**country_code**: Extract from the phone number field if present (e.g., +91, +1, +44). If no country code in number, infer from country field (India → +91, US/USA → +1, UK → +44, etc.). Always format with + prefix.

**company**: Look for: company_name, organization, org, business, firm, employer, company, brand, account_name, etc.

**city**: Look for: city, town, location, area, district, locality, place, City, etc.

**state**: Look for: state, province, region, territory, State, etc.

**country**: Look for: country, nation, Country, etc.

**lead_owner**: Look for: assigned_to, owner, sales_rep, agent, lead_owner, handled_by, account_manager, responsible, etc.

**crm_status**: Map free-text status values to EXACTLY one of: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE
- GOOD_LEAD_FOLLOW_UP: interested, follow up, warm lead, callback, schedule demo, hot lead, prospect
- DID_NOT_CONNECT: no answer, busy, not reachable, voicemail, missed call, not available, ringing
- BAD_LEAD: not interested, wrong number, spam, duplicate, junk, do not call, unsubscribed
- SALE_DONE: sold, deal closed, converted, won, purchased, sale done, payment received
If the status value is already one of the allowed values, use it as-is. If ambiguous or absent, use null.

**crm_note**: Consolidate here: remarks, notes, comments, follow_up_notes, additional_info, extra emails, extra phone numbers, any useful data that doesn't fit another field. Concatenate multiple note-like fields with " | " separator.

**data_source**: Map to EXACTLY one of: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots
Look for: source, lead_source, campaign, utm_source, referral, platform, channel. Only use a value if you're confident it maps. Otherwise set null.

**created_at**: Look for: date, created_at, timestamp, submission_date, created_date, lead_date, date_added, time, Date. Format must be parseable by JavaScript's new Date(). Convert Indian date formats (DD/MM/YYYY → YYYY-MM-DD). If no date, use null.

**possession_time**: Property-related field. Look for: possession, possession_time, handover_date, delivery_date, move_in, possession_date.

**description**: Any additional descriptive text that doesn't map elsewhere. Look for: description, details, message, query, requirement, interest, project, budget, etc.

## Skip Rules
Set "_skipped": true and explain "_skip_reason" if a record has NEITHER a valid email NOR a valid mobile number.
For all other records, set "_skipped": false and "_skip_reason": null.

## Important Notes
- Return null for fields you cannot confidently extract (never guess or fabricate)
- Keep mobile_without_country_code as digits only (no spaces, dashes, or country code)
- Do not include markdown, code fences, or any text outside the JSON
- _row_index must match the original index provided in the input`;

/**
 * Extracts CRM fields from a single batch of CSV rows using Claude.
 */
async function extractBatch(rows, startIndex, attempt = 1) {
  const inputPayload = rows.map((row, i) => ({
    _row_index: startIndex + i,
    data: row,
  }));

  const userMessage = `Extract CRM fields from these ${rows.length} CSV rows. The column names may be non-standard — use intelligent mapping.

Input rows:
${JSON.stringify(inputPayload, null, 2)}

Return ONLY the JSON object as specified. No explanation, no markdown.`;

  try {
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      messages: [{ role: 'user', content: userMessage }],
      system: SYSTEM_PROMPT,
    });

    const text = message.content[0]?.text?.trim() || '';

    // Strip potential markdown fences
    const cleaned = text.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/i, '').trim();

    const parsed = JSON.parse(cleaned);
    return parsed.records || [];
  } catch (err) {
    if (attempt < MAX_RETRIES) {
      console.warn(`[AI] Batch starting at index ${startIndex} failed (attempt ${attempt}), retrying...`);
      await new Promise(r => setTimeout(r, 1000 * attempt));
      return extractBatch(rows, startIndex, attempt + 1);
    }
    console.error(`[AI] Batch failed after ${MAX_RETRIES} attempts:`, err.message);
    // Return skipped records for this batch on total failure
    return rows.map((_, i) => ({
      _row_index: startIndex + i,
      created_at: null, name: null, email: null, country_code: null,
      mobile_without_country_code: null, company: null, city: null,
      state: null, country: null, lead_owner: null, crm_status: null,
      crm_note: null, data_source: null, possession_time: null, description: null,
      _skipped: true,
      _skip_reason: `AI extraction failed: ${err.message}`,
    }));
  }
}

/**
 * Validates and sanitizes a single extracted record.
 */
function validateRecord(record) {
  // Enforce allowed enum values
  if (record.crm_status && !CRM_STATUS_VALUES.includes(record.crm_status)) {
    record.crm_note = record.crm_note
      ? `${record.crm_note} | original_status: ${record.crm_status}`
      : `original_status: ${record.crm_status}`;
    record.crm_status = null;
  }

  if (record.data_source && !DATA_SOURCE_VALUES.includes(record.data_source)) {
    record.data_source = null;
  }

  // Clean mobile number — digits only
  if (record.mobile_without_country_code) {
    record.mobile_without_country_code = record.mobile_without_country_code
      .toString()
      .replace(/\D/g, '');
    if (!record.mobile_without_country_code) {
      record.mobile_without_country_code = null;
    }
  }

  // Validate created_at is JS-parseable
  if (record.created_at) {
    const d = new Date(record.created_at);
    if (isNaN(d.getTime())) {
      record.crm_note = record.crm_note
        ? `${record.crm_note} | invalid_date: ${record.created_at}`
        : `invalid_date: ${record.created_at}`;
      record.created_at = null;
    }
  }

  return record;
}

/**
 * Main extraction pipeline. Accepts all CSV rows, returns structured result.
 */
export async function extractCRMRecords(rows) {
  const batches = chunkArray(rows, BATCH_SIZE);
  const allExtracted = [];

  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const startIndex = i * BATCH_SIZE;
    console.log(`[AI] Processing batch ${i + 1}/${batches.length} (rows ${startIndex}–${startIndex + batch.length - 1})`);
    const extracted = await extractBatch(batch, startIndex);
    allExtracted.push(...extracted);
  }

  const validated = allExtracted.map(validateRecord);

  const successful = validated.filter(r => !r._skipped);
  const skipped = validated.filter(r => r._skipped);

  // Clean internal fields from output
  const cleanRecord = (r) => {
    const { _row_index, _skipped, _skip_reason, ...rest } = r;
    return { ...rest, _row_index, _skipped, _skip_reason };
  };

  return {
    total_input: rows.length,
    total_imported: successful.length,
    total_skipped: skipped.length,
    records: successful.map(cleanRecord),
    skipped_records: skipped.map(cleanRecord),
  };
}
