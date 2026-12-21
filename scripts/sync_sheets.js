/**
 * ============================================================
 *  Google Sheets Live Data Sync
 *  Fetches real-time sales records from Google Sheets, parses
 *  dates, agents, plans, and sources, and updates data/data.json
 * ============================================================
 */

require('dotenv').config();
const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (_) {}
const https = require('https');
const fs = require('fs');
const path = require('path');

const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || '1owfB7wTbt19N449iqAv26pnmUNUSIN5Fh27v5aKWEHM';
const SPREADSHEET_ID_DEC = process.env.DECEMBER_SPREADSHEET_ID || '1HR79PiHD2QM5MfwjmC-H10dY-dhS5C0_rGI15KTCUek';
const SPREADSHEET_ID_NOV = process.env.NOVEMBER_SPREADSHEET_ID || process.env.SECONDARY_SPREADSHEET_ID || '1zqo0qcMQDuSJK5UXyvVS2FD6_yprRyJwmk997Fjl7UM';
const SPREADSHEET_ID_OCT = process.env.OCTOBER_SPREADSHEET_ID || '1AX5q7H8Umh__14_P-Ugs_8fVmYeyKN1uIlreSvTNvM4';
const SPREADSHEET_ID_SEP = process.env.SEPTEMBER_SPREADSHEET_ID || '10j9ilpBqcVAyatDryXl5_33pducazaNOVOm-RYI9yV8';
const SHEET_NAME = process.env.GOOGLE_SHEET_NAME || 'Sales Numbers';
const SECONDARY_SHEET_CACHE_FILE = path.join(__dirname, '..', 'data', 'secondary_sales_sheet.csv');
const REFUNDS_SPREADSHEET_ID = '1Q_IX-4CJK8_xr_7qicmhRQMOjIlLxHe0MBCS9bT-xnE';
const REFUNDS_SHEET_NAME = 'Refunds';
const REFUNDS_CACHE_FILE = path.join(__dirname, '..', 'data', 'refunds.csv');
const ATTENDANCE_ROSTER_FILE = path.join(__dirname, '..', 'data', 'attendance_roster.csv');
const METABASE_URL = 'https://metabase-bkp.theelefant.ai/public/question/a7ec6872-1841-408d-8f63-7d16e959b67c.csv';
const DELIVERY_FEE_CSV = path.join(__dirname, '..', 'data', 'delivery_fees.csv');
const DELIVERY_FEE_METABASE_URL = 'https://metabase-bkp.theelefant.ai/public/question/9fb8bbff-2dce-4127-bbf1-336ab5929bbb.csv';
const DIRECT_SALE_URL = 'https://metabase-bkp.theelefant.ai/public/question/37fddfd6-fc66-4c2b-91f6-70e47192334d.csv';
const MISSED_LEADS_URL = 'https://metabase-bkp.theelefant.ai/public/question/a2dc3828-0492-4009-85d1-ce6647dda724.csv';
const MISSED_LEADS_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/a213917a-7722-4459-8c47-d9c0335babec.csv';
const MISSED_LEADS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'missed_leads_details.csv');
const APP_DOWNLOADS_URL = 'https://metabase-bkp.theelefant.ai/public/question/739c97ae-ef79-4088-ac33-67c4b37ba6fd.csv';
const TOTAL_ACTIVE_SUBS_URL = 'https://metabase-bkp.theelefant.ai/public/question/ef5cfe31-4213-43e8-8c8d-cbd876733e57.csv';
const ACTIVE_SUBS_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/06440078-3d94-4759-974e-0d4b59eccaa5.csv';
const ACTIVE_SUBS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'active_subscriptions.csv');
const NEW_SUBS_7D_URL = 'https://metabase-bkp.theelefant.ai/public/question/9fc5c23c-8297-4511-8763-bdfb4036b7eb.csv';
const NEW_SUBS_7D_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/1fab800f-1d69-4e26-b356-418144d90443.csv';
const NEW_SUBS_7D_DETAILS_FILE = path.join(__dirname, '..', 'data', 'new_subs_7d_details.csv');
const NEW_USERS_7D_URL = 'https://metabase-bkp.theelefant.ai/public/question/40be1f89-570d-42b8-ab51-243e57425142.csv';
const NEW_USERS_YESTERDAY_URL = 'https://metabase-bkp.theelefant.ai/public/question/2a2bb684-0dd7-4b90-91d1-9e3de228e1b4.csv';
const TELECRM_LEADS_URL = 'https://metabase-bkp.theelefant.ai/public/question/30989a6b-c8d3-4e44-abc8-a03dbda8f55b.csv';
const SUBS_ENDING_5D_URL = 'https://metabase-bkp.theelefant.ai/public/question/51b44f84-76a4-4940-b075-f8362e426e01.csv';
const SUBS_EXPIRED_7D_URL = 'https://metabase-bkp.theelefant.ai/public/question/09dc0478-de41-4af1-982a-cfbb3a5c9cde.csv';
const SUBS_EXPIRING_TODAY_URL = 'https://metabase-bkp.theelefant.ai/public/question/2597639d-fdb9-41b4-a6c4-d3e458f92e2b.csv';
const PLAN_EXPIRING_NO_ORDER_URL = 'https://metabase-bkp.theelefant.ai/public/question/03c0f1ba-e346-4d1d-aaf8-02efdf36d12c.csv';
const PLAN_EXP_NO_ORDER_URL = 'https://metabase-bkp.theelefant.ai/public/question/3a786b1a-8b6e-4856-9f18-60949bc19d58.csv';
const ACTIVE_SUB_NO_ORDER_URL = 'https://metabase-bkp.theelefant.ai/public/question/fb796af2-6ed7-4c79-b39f-94f48aca3966.csv';
const NEW_USERS_DELIVERY_STATUS_URL = 'https://metabase-bkp.theelefant.ai/public/question/0b3450ef-d477-4a21-9038-73776a3904f4.csv';
const NEW_USERS_DELIVERY_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/46622b98-120c-473a-881b-d2aebe879fce.csv';
const NEW_USERS_DELIVERY_DETAILS_FILE = path.join(__dirname, '..', 'data', 'new_users_delivery_status_details.csv');
const ALL_NEW_USERS_ORDER_STATUS_URL = 'https://metabase-bkp.theelefant.ai/public/question/d88a76c5-bbde-4300-9421-8d86f9180a0d.csv';
const ALL_NEW_USERS_ORDER_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/e142aa5b-7f4f-433a-8540-28baec11c706.csv';
const ALL_NEW_USERS_ORDER_DETAILS_FILE = path.join(__dirname, '..', 'data', 'all_new_users_order_status_details.csv');
const APP_DOWNLOADS_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/e964576c-8d8c-4944-b859-57b166a13a1b.csv';
const APP_DOWNLOADS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'app_downloads_details.csv');
const TELECRM_LEADS_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/b3f36132-e371-4fa0-a186-1302ceaa8a80.csv';
const TELECRM_LEADS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'telecrm_leads_details.csv');
const SUBS_ENDING_5D_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/68f1530b-d09c-446e-b380-5da408fecf2a.csv';
const SUBS_ENDING_5D_DETAILS_FILE = path.join(__dirname, '..', 'data', 'subs_ending_5d_details.csv');
const SUBS_EXPIRED_7D_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/f2674048-51bb-43bf-beee-c6983651c727.csv';
const SUBS_EXPIRED_7D_DETAILS_FILE = path.join(__dirname, '..', 'data', 'subs_expired_7d_details.csv');
const SUBS_EXPIRING_TODAY_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/b7e9d453-fd39-4d31-81ce-330f4f5277cb.csv';
const SUBS_EXPIRING_TODAY_DETAILS_FILE = path.join(__dirname, '..', 'data', 'subs_expiring_today_details.csv');
const PLAN_EXP_NO_ORDER_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/debcc18f-227d-42ba-93ac-ce47f87e3b7c.csv';
const PLAN_EXP_NO_ORDER_DETAILS_FILE = path.join(__dirname, '..', 'data', 'plan_exp_no_order_details.csv');
const PLAN_EXPIRING_NO_ORDER_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/cec33372-48dd-44bf-8832-99b757075679.csv';
const PLAN_EXPIRING_NO_ORDER_DETAILS_FILE = path.join(__dirname, '..', 'data', 'plan_expiring_no_order_details.csv');
const ACTIVE_SUB_NO_ORDERS_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/d94cc795-d77d-477e-b61d-f96da7c2c6a7.csv';
const ACTIVE_SUB_NO_ORDERS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'active_sub_no_orders_details.csv');
const DELIVERY_FEES_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/69801b76-ec6c-403d-bde2-0592f7463715.csv';
const DELIVERY_FEES_DETAILS_FILE = path.join(__dirname, '..', 'data', 'delivery_fees_details.csv');
const SELF_UPGRADE_DETAILS_URL = 'https://metabase-bkp.theelefant.ai/public/question/4f0ba1fd-aaea-4db9-b172-8f9504cf9940.csv';
const SELF_UPGRADE_DETAILS_FILE = path.join(__dirname, '..', 'data', 'self_upgrade_details.csv');
const DIRECT_SALE_DETAILS_FILE = path.join(__dirname, '..', 'data', 'direct_sales_details.csv');
const DISPUTED_SALES_DETAILS_FILE = path.join(__dirname, '..', 'data', 'disputed_sales_details.csv');
const EVENTS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'events_details.csv');
const OVERALL_DEALS_DETAILS_FILE = path.join(__dirname, '..', 'data', 'overall_deals_details.csv');
const INSIDE_SALES_DETAILS_FILE = path.join(__dirname, '..', 'data', 'inside_sales_details.csv');
const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'data.json');

// Blacklist of production testing phone numbers to exclude from all reports and calculations
const TEST_PHONES = new Set([
  '8780064883',
  '780064883',
  '9574135032',
  '9328480657',
  '9662496428',
  '7984486999',
  '8401709901',
  '9727447284',
  '9054904685',
  '9624907494',
  '7984845745',
  '8320428676',
  '7226986110'
]);

function isTestPhone(phone) {
  if (!phone) return false;
  const clean = String(phone).replace(/\D/g, '');
  if (!clean) return false;
  for (const p of TEST_PHONES) {
    if (clean === p || clean.endsWith(p) || (clean.length >= 9 && p.endsWith(clean))) return true;
  }
  return false;
}

function lineContainsTestPhone(line) {
  if (!line || typeof line !== 'string') return false;
  for (const p of TEST_PHONES) {
    if (line.includes(p)) return true;
  }
  return false;
}

function stripTestPhonesFromCSV(csvContent) {
  if (!csvContent || typeof csvContent !== 'string') return csvContent;
  const lines = csvContent.split('\n');
  if (lines.length <= 1) return csvContent;
  const filtered = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (!lineContainsTestPhone(line)) {
      filtered.push(line);
    }
  }
  return filtered.join('\n');
}

function fetchURLWithRedirect(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchURLWithRedirect(res.headers.location).then(resolve).catch(reject);
        return;
      }
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

async function fetchSheetCSV(spreadsheetId, sheetName) {
  const exportUrls = [
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=1347888101`,
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=Sales%2FRev%20(Auto)`,
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&sheet=${encodeURIComponent(sheetName)}`,
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv`,
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`
  ];
  let bestData = null;
  let maxLines = 0;
  for (const url of exportUrls) {
    try {
      const data = await fetchURLWithRedirect(url);
      if (data && data.length > 50 && !data.includes('<!DOCTYPE html>') && !data.includes('Projection & Forecasting')) {
        const lineCount = data.split('\n').length;
        if (lineCount >= 10 && (data.includes('Organic') || data.includes('Renewal') || data.includes('Agent') || data.includes('Sale (Revenue)'))) {
          if (lineCount > maxLines) {
            maxLines = lineCount;
            bestData = data;
          }
        }
      }
    } catch (_) {}
  }
  if (bestData) {
    return bestData;
  }
  const fallbackUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  return fetchURLWithRedirect(fallbackUrl);
}

function fetchMetabaseCSV() {
  return fetchURLWithRedirect(METABASE_URL);
}

function parseCSVLine(text) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur.trim());
  return result;
}

function parseDate(rawDate, expectedMonth = null) {
  if (!rawDate) return null;
  const clean = rawDate.replace(/"/g, '').trim();
  if (!clean) return null;

  if (clean.includes('/')) {
    const parts = clean.split('/');
    if (parts.length === 3) {
      let p1 = parseInt(parts[0], 10);
      let p2 = parseInt(parts[1], 10);
      let y = parts[2].trim();
      if (y.length === 2) y = '20' + y;

      let m, d;
      // If expectedMonth is specified (e.g. 11 for November sheet, 10 for October)
      if (expectedMonth !== null) {
        if (p1 === expectedMonth) {
          m = p1;
          d = p2;
        } else if (p2 === expectedMonth) {
          d = p1;
          m = p2;
        }
      }

      if (!m || !d) {
        // If p1 > 12, it's definitely DD/MM/YYYY (e.g. 13/08/2026, 31/07/2026, 30/09/2026)
        if (p1 > 12) {
          d = p1;
          m = p2;
        }
        // If p2 > 12, it's definitely M/D/YYYY (e.g. 10/25/2026, 11/20/2026)
        else if (p2 > 12) {
          m = p1;
          d = p2;
        }
        // If first part is 11 (November in M/D/YYYY sheets: 11/1/2026 to 11/30/2026)
        else if (p1 === 11) {
          m = 11;
          d = p2;
        }
        // If first part is month 8, 9, 10, 12 with single digit day (e.g. 10/1/2026, 9/5/2026)
        else if ((p1 === 8 || p1 === 9 || p1 === 10 || p1 === 12) && parts[1].length === 1) {
          m = p1;
          d = p2;
        }
        // If parts[0] has 2 digits and parts[1] has 2 digits (standard DD/MM/YYYY, e.g. 01/10/2026)
        else if (parts[0].length === 2 && parts[1].length === 2) {
          d = p1;
          m = p2;
        }
        // If second part has leading zero like '08' or '09' (e.g. 12/08/2026)
        else if (parts[1].startsWith('0') && parts[1].length === 2) {
          d = p1;
          m = p2;
        }
        // If first part is single digit like 8/1/2026 or 9/5/2026 in M/D/YYYY format
        else if ((p1 === 8 || p1 === 9) && parts[0].length === 1) {
          m = p1;
          d = p2;
        }
        // Fallback: DD/MM/YYYY
        else {
          d = p1;
          m = p2;
        }
      }
      return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return clean;
}

function formatDirectSalePlan(rawPlan, rawCycle) {
  const p = (rawPlan || '').trim();
  const bc = (rawCycle || '').trim().toUpperCase();

  let cyclePrefix = '';
  if (bc === 'ANNUALLY') cyclePrefix = 'Annual';
  else if (bc === 'QUARTERLY') cyclePrefix = 'Quarterly';
  else if (bc === 'SEMI_ANNUAL' || bc === 'SEMI_ANNUALLY' || bc === '6 MONTHS') cyclePrefix = '6 months';
  else if (bc === 'MONTHLY') cyclePrefix = 'Monthly';

  let tier = p;
  if (tier.toLowerCase().startsWith('play ')) {
    tier = tier.slice(5).trim();
  }

  if (tier.toLowerCase().includes('ultra')) {
    if (cyclePrefix === 'Quarterly') return 'Quarterly Ultra';
    return 'Ultra Annually';
  }

  if (cyclePrefix && tier) {
    return `${cyclePrefix} ${tier}`;
  }
  return p || 'Annual Max';
}

function parseRosterCSV(csvText) {
  if (!csvText) return {};
  const lines = csvText.split('\n').filter(Boolean);
  if (lines.length < 4) return {};

  const r3 = parseCSVLine(lines[2]);
  const agentCols = [];
  for (let c = 0; c < r3.length; c++) {
    const val = r3[c].replace(/^"|"$/g, '').trim();
    if (val && val !== 'Planned' && val !== 'Actual' && val !== 'Day' && val.toLowerCase() !== 'aman kansal') {
      agentCols.push({ name: val, colPlanned: c, colActual: c + 1 });
    }
  }

  const isWorking = (status) => {
    if (!status) return false;
    const s = status.toLowerCase();
    if (s.includes('week off') || s.includes('leave') || s.includes('holiday') || s.includes('compoff') || s.includes('comp off')) {
      return false;
    }
    return true;
  };

  const rosterByDate = {};
  lines.slice(3).forEach(line => {
    const row = parseCSVLine(line);
    const rawDate = row[0].replace(/^"|"$/g, '').trim();
    const m = rawDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!m) return;
    const isoDate = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    const working = [];
    agentCols.forEach(a => {
      const p = row[a.colPlanned]?.replace(/^"|"$/g, '').trim();
      const act = row[a.colActual]?.replace(/^"|"$/g, '').trim();
      const eff = act || p || '';
      if (isWorking(eff)) {
        working.push(a.name);
      }
    });
    rosterByDate[isoDate] = working;
  });

  return rosterByDate;
}

async function syncSalesData() {
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffset);
  const todayIST = `${istDate.getUTCFullYear()}-${String(istDate.getUTCMonth() + 1).padStart(2, '0')}-${String(istDate.getUTCDate()).padStart(2, '0')}`;
  console.log(`⏳ Strict cutoff: only fetching data till 11:59 PM yesterday (excluding today: ${todayIST})...`);

  const recordsByDate = {};
  const sheetPhonesByDate = {};

  const seenSheetDeals = new Set();
  const secondarySheetPhones = new Set();
  const allRawSheetDeals = [];
  const allPureDirectDeals = [];
  const allSelfUpgradeDeals = [];

  function processSheetRows(lines, label, expectedMonth = null, startRow = 2) {
    if (!lines || lines.length <= startRow) return;
    let addedCount = 0;
    let skippedCount = 0;
    for (let i = startRow; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]).map(c => c.replace(/^"|"$/g, '').trim());
      const rawDate = cols[1];
      const phone = (cols[2] || '').replace(/\D/g, '').slice(-10);
      if (isTestPhone(phone) || lineContainsTestPhone(lines[i])) continue;
      const agent = cols[3];
      const rawRev = cols[4];
      const plan = cols[6];
      const count = parseFloat(cols[7]) || 1;
      const source = cols[8] || 'Organic';

      if (phone && phone.length >= 10) {
        secondarySheetPhones.add(phone);
      }

      if (!agent || !rawRev || !rawDate) continue;
      const rev = parseFloat(rawRev.replace(/[₹,\s]/g, '')) || 0;
      if (rev <= 0) continue;

      const isoDate = parseDate(rawDate, expectedMonth);
      if (!isoDate || isoDate.length !== 10 || isoDate >= todayIST) continue;

      // STRICT LOCK: Each monthly Go Getters sheet only provides deals for its own month!
      // Never allow Master archive or older monthly sheets to inject or pollute Nov/Dec deals.
      if (isoDate >= '2026-12-01' && !label.startsWith('December Go Getters')) {
        continue;
      }
      if (label.startsWith('December Go Getters') && !isoDate.startsWith('2026-12')) {
        continue;
      }
      if (isoDate >= '2026-11-01' && isoDate < '2026-12-01' && label !== 'November Go Getters') {
        continue;
      }
      if (label === 'November Go Getters' && !isoDate.startsWith('2026-11')) {
        continue;
      }

      // Unique deal signature across sheets to prevent duplicate records
      const dealKey = `${isoDate}|${phone || cols[0] || 'nophone'}|${agent.toLowerCase().trim()}|${Math.round(rev)}`;
      if (seenSheetDeals.has(dealKey)) {
        skippedCount++;
        continue;
      }
      seenSheetDeals.add(dealKey);
      addedCount++;

      const cleanPlan = plan || 'Annual Max';
      const isRentalPlan = cleanPlan.toLowerCase().includes('rental') || label.toLowerCase().includes('rental');
      const cleanSource = isRentalPlan ? 'Rental' : (source || 'Organic');
      const c5 = (cols[5] && cols[5].toLowerCase() !== 'no' && cols[5].toLowerCase() !== 'yes') ? cols[5] : '';
      const c9 = (cols[9] && cols[9].toLowerCase() !== 'no' && cols[9].toLowerCase() !== 'yes') ? cols[9] : '';
      const rawCustomer = c5 || c9;
      const cleanCustomer = rawCustomer || (phone ? `Customer (${phone.slice(-4)})` : 'Customer');

      const dealRecord = {
        dealKey,
        isoDate,
        rawDate,
        phone,
        agent,
        revenue: rev,
        customer: cleanCustomer,
        plan: cleanPlan,
        source: cleanSource,
        count,
        sheet: label,
        matchedAsOverlap: false
      };
      allRawSheetDeals.push(dealRecord);

      if (!sheetPhonesByDate[isoDate]) sheetPhonesByDate[isoDate] = {};
      if (phone && phone.length >= 10) {
        if (!sheetPhonesByDate[isoDate][phone]) sheetPhonesByDate[isoDate][phone] = [];
        sheetPhonesByDate[isoDate][phone].push(dealRecord);
      }

      if (!recordsByDate[isoDate]) {
        recordsByDate[isoDate] = {
          date: isoDate,
          totalRevenue: 0,
          salesCount: 0,
          transactions: 0,
          highestSale: { amount: 0, agent: null },
          agents: {},
          plans: {},
          sources: {},
          userBreakdown: null
        };
      }

      const day = recordsByDate[isoDate];
      day.totalRevenue += rev;
      day.salesCount += count;
      day.transactions += 1;

      // Track highest single sale
      const dealValue = count > 0 ? (rev / count) : rev;
      if (dealValue > day.highestSale.amount) {
        day.highestSale.amount = dealValue;
        day.highestSale.agent = agent || 'Unknown';
        day.highestSale.source = 'Inside Sales';
      }

      // Agents
      if (!day.agents[agent]) day.agents[agent] = { revenue: 0, count: 0 };
      day.agents[agent].revenue += rev;
      day.agents[agent].count += count;

      // Plans
      if (!day.plans[cleanPlan]) day.plans[cleanPlan] = { revenue: 0, count: 0 };
      day.plans[cleanPlan].revenue += rev;
      day.plans[cleanPlan].count += count;

      // Sources
      if (!day.sources[cleanSource]) day.sources[cleanSource] = { revenue: 0, count: 0 };
      day.sources[cleanSource].revenue += rev;
      day.sources[cleanSource].count += count;
    }
    console.log(`📊 [${label}] Processed ${lines.length - startRow} rows: ${addedCount} deals added, ${skippedCount} duplicates skipped.`);
  }

  // 0. Fetch December Go Getters sheet (Active live month)
  let sheetDecCSV = '';
  if (SPREADSHEET_ID_DEC) {
    try {
      console.log(`📡 Fetching December Go Getters sheet (${SPREADSHEET_ID_DEC})...`);
      sheetDecCSV = await fetchSheetCSV(SPREADSHEET_ID_DEC, 'Sales/Rev (Auto)');
      if (sheetDecCSV && sheetDecCSV.length > 50 && !sheetDecCSV.includes('<!DOCTYPE html>')) {
        fs.writeFileSync(SECONDARY_SHEET_CACHE_FILE, stripTestPhonesFromCSV(sheetDecCSV), 'utf-8');
        console.log(`✅ Cached Secondary Sales Sheet (Dec) to ${SECONDARY_SHEET_CACHE_FILE}`);
        const sheetDecLines = sheetDecCSV.split('\n').map(l => l.trim()).filter(Boolean);
        processSheetRows(sheetDecLines, 'December Go Getters', 12);
      } else {
        console.warn('⚠️ Warning: December sheet returned empty or unauthorized HTML page (ensure Google Sheet is shared with "Anyone with the link can view").');
      }
    } catch (sheetDecErr) {
      console.warn('⚠️ Warning: Could not fetch December Go Getters sheet:', sheetDecErr.message);
    }

    // 0b. Fetch December Go Getters — Rental subsheet
    try {
      console.log(`📡 Fetching December Go Getters Rental subsheet (${SPREADSHEET_ID_DEC})...`);
      let rentalDecCSV = await fetchURLWithRedirect(`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID_DEC}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('Rental')}`);
      if (!rentalDecCSV || rentalDecCSV.length <= 50 || rentalDecCSV.includes('<!DOCTYPE html>')) {
        rentalDecCSV = await fetchURLWithRedirect(`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID_DEC}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('rental')}`);
      }
      if (rentalDecCSV && rentalDecCSV.length > 50 && !rentalDecCSV.includes('<!DOCTYPE html>')) {
        const rentalDecLines = rentalDecCSV.split('\n').map(l => l.trim()).filter(Boolean);
        const firstDataCols = rentalDecLines.length > 1 ? parseCSVLine(rentalDecLines[1]).map(c => c.replace(/^"|"$/g, '').trim()) : [];
        const rentalStartRow = (firstDataCols[1] && firstDataCols[3] && firstDataCols[4]) ? 1 : 2;
        processSheetRows(rentalDecLines, 'December Go Getters (Rental)', 12, rentalStartRow);
      } else {
        console.warn('⚠️ Warning: December Rental subsheet returned empty or unauthorized HTML page.');
      }
    } catch (rentalDecErr) {
      console.warn('⚠️ Warning: Could not fetch December Go Getters Rental subsheet:', rentalDecErr.message);
    }
  }

  // 1. Fetch November Go Getters sheet (Previous month)
  let sheetNovCSV = '';
  try {
    console.log(`📡 Fetching November Go Getters sheet (${SPREADSHEET_ID_NOV})...`);
    sheetNovCSV = await fetchSheetCSV(SPREADSHEET_ID_NOV, 'Sales/Rev (Auto)');
    if (sheetNovCSV && sheetNovCSV.length > 50 && !sheetNovCSV.includes('<!DOCTYPE html>')) {
      if (!sheetDecCSV || sheetDecCSV.length <= 50 || sheetDecCSV.includes('<!DOCTYPE html>')) {
        fs.writeFileSync(SECONDARY_SHEET_CACHE_FILE, stripTestPhonesFromCSV(sheetNovCSV), 'utf-8');
        console.log(`✅ Cached Secondary Sales Sheet (Nov) to ${SECONDARY_SHEET_CACHE_FILE}`);
      }
      const sheetNovLines = sheetNovCSV.split('\n').map(l => l.trim()).filter(Boolean);
      processSheetRows(sheetNovLines, 'November Go Getters', 11);
    } else {
      console.warn('⚠️ Warning: November sheet returned empty or unauthorized HTML page (ensure Google Sheet is shared with "Anyone with the link can view").');
    }
  } catch (sheetNovErr) {
    console.warn('⚠️ Warning: Could not fetch November Go Getters sheet:', sheetNovErr.message);
  }

  // 1b. Fetch Attendance Roster sheets (combines October, November & December rosters)
  let rosterByDate = {};
  try {
    console.log('📡 Fetching Attendance Rosters (Dec, Nov & Oct)...');
    let rosterDecCSV = '';
    let rosterNovCSV = '';
    let rosterOctCSV = '';
    try {
      rosterDecCSV = await fetchURLWithRedirect(`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID_DEC}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('Attendence Roaster')}`);
    } catch (_) {}
    try {
      rosterNovCSV = await fetchURLWithRedirect(`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID_NOV}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('Attendence Roaster')}`);
    } catch (_) {}
    try {
      rosterOctCSV = await fetchURLWithRedirect(`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID_OCT}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('Attendence Roaster')}`);
    } catch (_) {}

    const rosterOct = (rosterOctCSV && rosterOctCSV.length > 50 && !rosterOctCSV.includes('<!DOCTYPE html>')) ? parseRosterCSV(rosterOctCSV) : {};
    const rosterNov = (rosterNovCSV && rosterNovCSV.length > 50 && !rosterNovCSV.includes('<!DOCTYPE html>')) ? parseRosterCSV(rosterNovCSV) : {};
    const rosterDec = (rosterDecCSV && rosterDecCSV.length > 50 && !rosterDecCSV.includes('<!DOCTYPE html>')) ? parseRosterCSV(rosterDecCSV) : {};
    rosterByDate = { ...rosterOct, ...rosterNov, ...rosterDec };

    if (rosterDecCSV && rosterDecCSV.length > 50 && !rosterDecCSV.includes('<!DOCTYPE html>')) {
      fs.writeFileSync(ATTENDANCE_ROSTER_FILE, rosterDecCSV, 'utf-8');
      console.log(`✅ Cached December Attendance Roster to ${ATTENDANCE_ROSTER_FILE}`);
    } else if (rosterNovCSV && rosterNovCSV.length > 50 && !rosterNovCSV.includes('<!DOCTYPE html>')) {
      fs.writeFileSync(ATTENDANCE_ROSTER_FILE, rosterNovCSV, 'utf-8');
      console.log(`✅ Cached November Attendance Roster to ${ATTENDANCE_ROSTER_FILE}`);
    }
    console.log(`✅ Merged Attendance Roster: ${Object.keys(rosterByDate).length} dates active (Oct: ${Object.keys(rosterOct).length}, Nov: ${Object.keys(rosterNov).length}, Dec: ${Object.keys(rosterDec).length})`);
  } catch (rosterErr) {
    console.warn('⚠️ Warning: Could not fetch Attendance Roster:', rosterErr.message);
  }
  if (Object.keys(rosterByDate).length === 0 && fs.existsSync(ATTENDANCE_ROSTER_FILE)) {
    try {
      rosterByDate = parseRosterCSV(fs.readFileSync(ATTENDANCE_ROSTER_FILE, 'utf-8'));
      console.log(`ℹ️ Loaded Attendance Roster from local cache (${Object.keys(rosterByDate).length} dates).`);
    } catch (_) {}
  }

  // 1c. Fetch October Go Getters sheet (Previous month)
  let sheetOctCSV = '';
  if (SPREADSHEET_ID_OCT) {
    try {
      console.log(`📡 Fetching October Go Getters sheet (${SPREADSHEET_ID_OCT})...`);
      sheetOctCSV = await fetchSheetCSV(SPREADSHEET_ID_OCT, 'Sales/Rev (Auto)');
      if (sheetOctCSV && sheetOctCSV.length > 50 && !sheetOctCSV.includes('<!DOCTYPE html>')) {
        const octLines = sheetOctCSV.split('\n').map(l => l.trim()).filter(Boolean);
        processSheetRows(octLines, 'October Go Getters', 10);
      }
    } catch (octErr) {
      console.warn('⚠️ Warning: Could not fetch October sheet:', octErr.message);
    }
  }

  // 2. Fetch September Go Getters sheet
  let sheetSepCSV = '';
  if (SPREADSHEET_ID_SEP) {
    try {
      console.log(`📡 Fetching September Go Getters sheet (${SPREADSHEET_ID_SEP})...`);
      sheetSepCSV = await fetchSheetCSV(SPREADSHEET_ID_SEP, 'Sales/Rev (Auto)');
      if (sheetSepCSV && sheetSepCSV.length > 50 && !sheetSepCSV.includes('<!DOCTYPE html>')) {
        const sepLines = sheetSepCSV.split('\n').map(l => l.trim()).filter(Boolean);
        processSheetRows(sepLines, 'September Go Getters', 9);
      }
    } catch (sepErr) {
      console.warn('⚠️ Warning: Could not fetch September sheet:', sepErr.message);
    }
  }

  // 3. Fetch Primary Google Sheet (Master archive & historical fallback)
  let sheetCSV = '';
  try {
    console.log(`📡 Fetching Primary Google Sheet: "${SHEET_NAME}" (${SPREADSHEET_ID})...`);
    sheetCSV = await fetchSheetCSV(SPREADSHEET_ID, SHEET_NAME);
    const sheetLines = sheetCSV.split('\n').map(l => l.trim()).filter(Boolean);
    processSheetRows(sheetLines, 'Primary Master Sheet', null);
  } catch (primErr) {
    console.warn('⚠️ Warning: Could not fetch Primary Master sheet:', primErr.message);
  }

  // Extract Events deals from all sheets (strictly till 11:59 PM yesterday)
  try {
    const evHeader = '"Sno","Date","Phone number","Agent","Sale (Revenue)","Duplicate","Plan","Count","Organic/Renewal","Sheet"';
    const allEvRows = [];
    const seenEv = new Set();

    const addEventRow = (line, sheetTag, expectedMonth = null) => {
      const cols = parseCSVLine(line).map(c => c.replace(/^"|"$/g, '').trim());
      const d = parseDate(cols[1], expectedMonth);
      if (!d || d >= todayIST) return;
      if (d >= '2026-12-01' && sheetTag !== 'DecemberSheet') return;
      if (d >= '2026-11-01' && d < '2026-12-01' && sheetTag !== 'NovemberSheet') return;
      const phone = (cols[2] || '').replace(/\D/g, '').slice(-10);
      if (isTestPhone(phone) || lineContainsTestPhone(line)) return;
      const agent = (cols[3] || '').trim().toLowerCase();
      const rev = parseFloat((cols[4] || '').replace(/[₹,\s]/g, '')) || 0;
      const key = `${d}|${phone || cols[0]}|${agent}|${Math.round(rev)}`;
      if (seenEv.has(key)) return;
      seenEv.add(key);
      allEvRows.push(`${line},"${sheetTag}"`);
    };

    if (typeof sheetDecCSV === 'string' && sheetDecCSV && !sheetDecCSV.includes('<!DOCTYPE html>')) {
      const linesDec = sheetDecCSV.split('\n').map(l => l.trim()).filter(Boolean);
      for (let i = 2; i < linesDec.length; i++) {
        if (linesDec[i].toLowerCase().includes('event')) {
          addEventRow(linesDec[i], 'DecemberSheet', 12);
        }
      }
    }
    if (typeof sheetNovCSV === 'string' && sheetNovCSV && !sheetNovCSV.includes('<!DOCTYPE html>')) {
      const linesNov = sheetNovCSV.split('\n').map(l => l.trim()).filter(Boolean);
      for (let i = 2; i < linesNov.length; i++) {
        if (linesNov[i].toLowerCase().includes('event')) {
          addEventRow(linesNov[i], 'NovemberSheet', 11);
        }
      }
    }
    if (typeof sheetOctCSV === 'string' && sheetOctCSV && !sheetOctCSV.includes('<!DOCTYPE html>')) {
      const linesOct = sheetOctCSV.split('\n').map(l => l.trim()).filter(Boolean);
      for (let i = 2; i < linesOct.length; i++) {
        if (linesOct[i].toLowerCase().includes('event')) {
          addEventRow(linesOct[i], 'OctoberSheet', 10);
        }
      }
    }
    if (typeof sheetSepCSV === 'string' && sheetSepCSV && !sheetSepCSV.includes('<!DOCTYPE html>')) {
      const linesSep = sheetSepCSV.split('\n').map(l => l.trim()).filter(Boolean);
      for (let i = 2; i < linesSep.length; i++) {
        if (linesSep[i].toLowerCase().includes('event')) {
          addEventRow(linesSep[i], 'SeptemberSheet', 9);
        }
      }
    }
    if (typeof sheetCSV === 'string' && !sheetCSV.includes('<!DOCTYPE html>')) {
      const lines1 = sheetCSV.split('\n').map(l => l.trim()).filter(Boolean);
      for (let i = 2; i < lines1.length; i++) {
        if (lines1[i].toLowerCase().includes('event')) {
          addEventRow(lines1[i], 'MasterSheet', null);
        }
      }
    }

    if (allEvRows.length > 0) {
      const evCSV = [evHeader, ...allEvRows].join('\n');
      fs.writeFileSync(EVENTS_DETAILS_FILE, evCSV, 'utf-8');
      const pubEv = path.join(__dirname, '..', 'public', 'data', 'events_details.csv');
      if (fs.existsSync(path.dirname(pubEv))) {
        fs.writeFileSync(pubEv, evCSV, 'utf-8');
      }
      console.log(`✅ Cached Events Details (${allEvRows.length} deals) to ${EVENTS_DETAILS_FILE}`);
    }
  } catch (evErr) {
    console.warn('⚠️ Could not cache Events Details:', evErr.message);
  }

  // Fetch Direct Sale Data
  try {
    console.log('🛍️ Fetching Direct Sale data from Metabase...');
    const dsCSV = await fetchURLWithRedirect(DIRECT_SALE_URL);
    try {
      fs.writeFileSync(DIRECT_SALE_DETAILS_FILE, stripTestPhonesFromCSV(dsCSV), 'utf8');
      console.log('🛍️ Cached Direct Sale CSV to data/direct_sales_details.csv');
    } catch (saveErr) {
      console.warn('⚠️ Could not cache direct_sales_details.csv:', saveErr.message);
    }
    const dsLines = dsCSV.split('\n').map(l => l.trim()).filter(Boolean);
    console.log(`🛍️ Processing ${dsLines.length - 1} Direct Sale rows...`);
    const allDisputedDeals = [];

    // Map column indices dynamically from header
    const dsHeader = parseCSVLine(dsLines[0] || '').map(c => c.replace(/^"|"$/g, '').trim().toLowerCase());
    const findCol = (keywords, fallbackIdx) => {
      const idx = dsHeader.findIndex(h => keywords.some(k => h.includes(k)));
      return idx !== -1 ? idx : fallbackIdx;
    };
    const colUserId = findCol(['user id', 'userid'], 0);
    const colUserName = findCol(['user name', 'username', 'customer'], 1);
    const colPhone = findCol(['phone'], 2);
    const colPlan = findCol(['subscription plan', 'plan'], 5);
    const colCycle = findCol(['billing cycle', 'cycle'], 6);
    const colAmount = findCol(['amount paid', 'amount', 'revenue', 'sale'], 8);
    const colDate = findCol(['payment date', 'payment_date', 'date'], 9);
    const colOrderId = findCol(['user_number', 'order id', 'order_id'], 4);

    for (let i = 1; i < dsLines.length; i++) {
      const cols = parseCSVLine(dsLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
      const rawDate = cols[colDate]; // Payment Date, e.g. 02/09/2026 11:31
      if (!rawDate) continue;
      const datePart = rawDate.split(' ')[0];
      const dParts = datePart.split('/');
      let isoDate = null;
      if (dParts.length === 3) {
        isoDate = `${dParts[2]}-${dParts[1]}-${dParts[0]}`; // YYYY-MM-DD
      } else if (datePart.includes('-') && datePart.split('-').length === 3) {
        isoDate = datePart;
      }
      if (!isoDate || isoDate.length !== 10 || isoDate >= todayIST) continue;
      const rev = parseFloat(cols[colAmount]) || 0; // Amount Paid
      if (rev <= 0) continue;

      const phone = (cols[colPhone] || '').replace(/\D/g, '').slice(-10);
      if (isTestPhone(phone) || lineContainsTestPhone(dsLines[i])) continue;

      if (!recordsByDate[isoDate]) {
        recordsByDate[isoDate] = {
          date: isoDate, totalRevenue: 0, salesCount: 0, transactions: 0,
          highestSale: { amount: 0, agent: null },
          agents: {}, plans: {}, sources: {}, userBreakdown: null
        };
      }

      const day = recordsByDate[isoDate];
      if (!day.directSaleCSV) {
        day.directSaleCSV = { count: 0, revenue: 0 };
      }
      day.directSaleCSV.count += 1;
      day.directSaleCSV.revenue += rev;

      // Deduplicate & Dispute detection: If this customer's deal was already logged by an agent in Google Sheets on this date:
      // Exclude from Inside Sales (agent, source, plan), exclude from Direct Sales, and add to standalone Overlap Deals category!
      if (phone && sheetPhonesByDate[isoDate] && sheetPhonesByDate[isoDate][phone] && sheetPhonesByDate[isoDate][phone].length > 0) {
        const inside = sheetPhonesByDate[isoDate][phone].shift();
        inside.matchedAsOverlap = true;
        inside.overlapPortalRevenue = rev;
        inside.overlapCustomerName = cols[colUserName] || '';
        inside.overlapDirectOrderId = cols[colOrderId] || '';
        inside.overlapDirectUserId = cols[colUserId] || '';
        inside.overlapDisputeNote = `Logged by Inside Sales agent (${inside.agent}) for ₹${inside.revenue} and also completed on Direct Portal for ₹${rev}`;

        const cleanPlan = formatDirectSalePlan(cols[colPlan] || '', cols[colCycle] || '') || inside.plan || 'Annual Max';
        const insideCount = inside.count || 1;
        const disputedItem = {
          date: isoDate,
          rawDate: rawDate,
          customerName: cols[colUserName] || inside.customer || 'Unknown',
          phone,
          agent: inside.agent || 'Unknown',
          insideRevenue: inside.revenue || 0,
          revenue: rev,
          directRevenue: rev,
          plan: cleanPlan,
          source: inside.source || 'Organic',
          directOrderId: cols[colOrderId] || '',
          directUserId: cols[colUserId] || '',
          disputeNote: `Logged by Inside Sales agent (${inside.agent}) for ₹${inside.revenue} and also completed on Direct Portal for ₹${rev}`
        };

        if (!day.collidingDeals) day.collidingDeals = [];
        if (!day.disputedDeals) day.disputedDeals = [];
        day.collidingDeals.push(disputedItem);
        day.disputedDeals.push(disputedItem);

        if (!day.collidingTotal) day.collidingTotal = { count: 0, revenue: 0 };
        day.collidingTotal.count += 1;
        day.collidingTotal.revenue += rev;

        if (!day.disputedTotal) day.disputedTotal = { count: 0, revenue: 0 };
        day.disputedTotal.count += 1;
        day.disputedTotal.revenue += rev;

        // 1. Keep Inside Sales Agent MTD/Daily credit intact (do not deduct Overlap Deals from agent sales)

        // 2. Deduct from Inside Sales Source (e.g. Organic, Renewals, Upgrade)
        const insideSrc = inside.source || 'Organic';
        if (day.sources[insideSrc]) {
          day.sources[insideSrc].revenue = Math.max(0, day.sources[insideSrc].revenue - inside.revenue);
          day.sources[insideSrc].count = Math.max(0, day.sources[insideSrc].count - insideCount);
        }

        // 3. Deduct from Inside Sales Plan
        const insidePlan = inside.plan || 'Annual Max';
        if (day.plans[insidePlan]) {
          day.plans[insidePlan].revenue = Math.max(0, day.plans[insidePlan].revenue - inside.revenue);
          day.plans[insidePlan].count = Math.max(0, day.plans[insidePlan].count - insideCount);
        }

        // 4. Add to standalone Overlap Deals Source
        if (!day.sources['Overlap Deals']) {
          day.sources['Overlap Deals'] = { revenue: 0, count: 0 };
        }
        day.sources['Overlap Deals'].revenue += rev;
        day.sources['Overlap Deals'].count += 1;

        // 5. Total Revenue & Sales Count adjustment
        // Replace inside.revenue with verified portal overlap revenue 'rev'
        day.totalRevenue = (day.totalRevenue - inside.revenue) + rev;
        day.salesCount = (day.salesCount - insideCount) + 1;

        allDisputedDeals.push(disputedItem);
        continue;
      }

      day.totalRevenue += rev;
      day.salesCount += 1;
      day.transactions += 1;

      if (rev > day.highestSale.amount) {
        day.highestSale.amount = rev;
        day.highestSale.agent = 'Self Serve';
        day.highestSale.source = 'Direct Sale';
      }

      const cleanSource = 'Direct Sale';
      if (!day.sources[cleanSource]) day.sources[cleanSource] = { revenue: 0, count: 0 };
      day.sources[cleanSource].revenue += rev;
      day.sources[cleanSource].count += 1;

      // Populate Plan Distribution for Direct Sale
      const rawPlan = cols[colPlan] || '';
      const rawCycle = cols[colCycle] || '';
      const cleanPlan = formatDirectSalePlan(rawPlan, rawCycle);
      if (!day.plans[cleanPlan]) day.plans[cleanPlan] = { revenue: 0, count: 0 };
      day.plans[cleanPlan].revenue += rev;
      day.plans[cleanPlan].count += 1;

      allPureDirectDeals.push({
        dealType: 'Direct Sale',
        isoDate,
        rawDate,
        customerName: cols[colUserName] || 'Direct Customer',
        phone,
        agent: 'Self Serve',
        revenue: rev,
        plan: cleanPlan,
        count: 1,
        source: 'Direct Portal',
        sheet: 'Metabase Direct Portal',
        orderId: cols[colOrderId] || '',
        userId: cols[colUserId] || '',
        note: 'Online Direct Portal Purchase'
      });
    }

    // Cache all disputed deals across dates to data/disputed_sales_details.csv
    try {
      const csvHeader = 'date,customer_name,phone,agent,inside_revenue,direct_revenue,plan,source,direct_order_id,direct_user_id,dispute_note\n';
      const csvRows = allDisputedDeals.map(d =>
        `"${d.date}","${(d.customerName || '').replace(/"/g, '""')}","${d.phone}","${(d.agent || '').replace(/"/g, '""')}",${d.insideRevenue},${d.directRevenue},"${(d.plan || '').replace(/"/g, '""')}","${(d.source || '').replace(/"/g, '""')}","${d.directOrderId}","${d.directUserId}","${(d.disputeNote || '').replace(/"/g, '""')}"`
      ).join('\n');
      fs.writeFileSync(DISPUTED_SALES_DETAILS_FILE, csvHeader + csvRows, 'utf8');
      console.log(`⚠️ Cached ${allDisputedDeals.length} Disputed Deals to ${DISPUTED_SALES_DETAILS_FILE}`);
    } catch (saveErr) {
      console.warn('⚠️ Could not cache disputed_sales_details.csv:', saveErr.message);
    }
  } catch (dsErr) {
    console.warn(`⚠️ Warning: Could not fetch Direct Sale data:`, dsErr.message);
  }

  // Fetch Metabase User Breakdown CSV
  try {
    console.log(`🌐 Fetching D-o-D User Breakdown from Metabase...`);
    const metabaseCSV = await fetchMetabaseCSV();
    const metaLines = metabaseCSV.split('\n').map(l => l.trim()).filter(Boolean);
    console.log(`📈 Processing ${metaLines.length} Metabase User Breakdown rows...`);

    // Row 0 is header: Date,Signups,Total OTP Verified Users,Serviceable,Rate
    for (let i = 1; i < metaLines.length; i++) {
      const cols = parseCSVLine(metaLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
      const rawDay = cols[0];
      if (!rawDay || rawDay >= todayIST) continue;

      const signups = parseInt(cols[1], 10) || 0;
      const otpVerified = parseInt(cols[2], 10) || 0;
      const serviceable = parseInt(cols[3], 10) || 0;
      const rateStr = cols[4] ? parseFloat(cols[4]).toFixed(1) + '%' : '0%';
      const serviceablePct = signups > 0 ? ((serviceable / signups) * 100).toFixed(1) + '%' : '0%';

      const userBreakdown = {
        signups,
        otpVerified,
        serviceable,
        serviceableWithPct: `${serviceable.toLocaleString('en-IN')} (${serviceablePct})`,
        serviceablePct: rateStr // use rate from Metabase or calculated
      };

      // Create a day entry even if no sales data exists for this date
      if (!recordsByDate[rawDay]) {
        recordsByDate[rawDay] = {
          date: rawDay,
          totalRevenue: 0,
          salesCount: 0,
          transactions: 0,
          agents: {},
          plans: {},
          sources: {},
          userBreakdown: null
        };
      }
      recordsByDate[rawDay].userBreakdown = userBreakdown;
    }
  } catch (metaErr) {
    console.warn(`⚠️ Warning: Could not fetch Metabase User Breakdown:`, metaErr.message);
  }

  // Fetch Delivery Fees from Metabase
  try {
    console.log('🚚 Fetching Delivery Fee data from Metabase...');
    const deliveryCSV = await fetchURLWithRedirect(DELIVERY_FEE_METABASE_URL);
    const dLines = deliveryCSV.split('\n').map(l => l.trim()).filter(Boolean);
    let attachedCount = 0;

    // Skip header row, parse each data row
    for (let i = 1; i < dLines.length; i++) {
      const dCols = parseCSVLine(dLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
      if (dCols.length < 5) continue;

      const dateKey = parseDate(dCols[0]);  // parse transaction_date
      if (!dateKey || dateKey.length !== 10 || dateKey >= todayIST) continue;

      const deliveryFee = {
        transactions: parseInt(dCols[1], 10) || 0,
        charge: parseFloat(dCols[2]) || 0,
        tax: parseFloat(dCols[3]) || 0,
        total: parseFloat(dCols[4]) || 0
      };

      if (deliveryFee.total > 0 && recordsByDate[dateKey]) {
        recordsByDate[dateKey].deliveryFee = deliveryFee;
        console.log(`✅ Delivery fee attached to ${dateKey}: ₹${deliveryFee.total} (${deliveryFee.transactions} txns)`);
        attachedCount++;
      }
    }
    if (attachedCount === 0) console.log('ℹ️  No delivery fee rows matched existing dates.');
  } catch (delErr) {
    console.warn('⚠️ Warning: Could not fetch Delivery Fee CSV:', delErr.message);
  }

  // Fetch Missed Leads from Metabase
  try {
    console.log('🎯 Fetching Missed Leads data from Metabase...');
    const missedCSV = await fetchURLWithRedirect(MISSED_LEADS_URL);
    const mLines = missedCSV.split('\n').map(l => l.trim()).filter(Boolean);
    const missedLeads = {};
    for (let i = 1; i < mLines.length; i++) {
      const mCols = parseCSVLine(mLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
      if (mCols.length >= 2) {
        missedLeads[mCols[0]] = parseInt(mCols[1], 10) || 0;
      }
    }

    // Attach to yesterday (IST-based, not UTC)
    const _istNowMs = Date.now() + (5.5 * 60 * 60 * 1000);
    const _istYest = new Date(_istNowMs - (24 * 60 * 60 * 1000));
    const yyyymmdd = `${_istYest.getUTCFullYear()}-${String(_istYest.getUTCMonth() + 1).padStart(2, '0')}-${String(_istYest.getUTCDate()).padStart(2, '0')}`;
    const targetKey = recordsByDate[yyyymmdd] ? yyyymmdd : Object.keys(recordsByDate).sort().slice(-1)[0];
    if (targetKey) {
      recordsByDate[targetKey].missedLeads = missedLeads;
      console.log(`✅ Missed Leads attached to ${targetKey}`);
    }
  } catch (missErr) {
    console.warn('⚠️ Warning: Could not fetch Missed Leads:', missErr.message);
  }

  // Fetch Refunds Google Sheet
  try {
    console.log(`💸 Fetching Refunds data from Google Sheet: "${REFUNDS_SHEET_NAME}"...`);
    const refundsCSV = await fetchSheetCSV(REFUNDS_SPREADSHEET_ID, REFUNDS_SHEET_NAME);
    const cleanRefundsCSV = stripTestPhonesFromCSV(refundsCSV);
    if (cleanRefundsCSV && cleanRefundsCSV.length > 50) {
      fs.writeFileSync(REFUNDS_CACHE_FILE, cleanRefundsCSV, 'utf-8');
      console.log(`✅ Cached Refunds CSV to ${REFUNDS_CACHE_FILE}`);
    }
    const refLines = cleanRefundsCSV.split('\n').map(l => l.trim()).filter(Boolean);
    console.log(`📊 Processing ${Math.max(0, refLines.length - 1)} Refunds rows...`);

    for (let i = 1; i < refLines.length; i++) {
      if (lineContainsTestPhone(refLines[i])) continue;
      const cols = parseCSVLine(refLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
      // Header: Received At(0), Event(1), Refund ID(2), Payment ID(3), Amount(4), Currency(5), Status(6), ..., Refund Created At(13)
      const rawDate = cols[13] || cols[0];
      if (!rawDate) continue;

      let isoDate = null;
      if (rawDate.includes('T')) {
        isoDate = rawDate.split('T')[0];
      } else if (rawDate.includes(' ')) {
        const dPart = rawDate.split(' ')[0];
        if (dPart.includes('/')) {
          const parts = dPart.split('/');
          if (parts.length === 3) {
            isoDate = `${parts[2]}-${String(parts[1]).padStart(2, '0')}-${String(parts[0]).padStart(2, '0')}`;
          }
        } else if (dPart.includes('-')) {
          isoDate = dPart;
        }
      } else if (rawDate.includes('/')) {
        const parts = rawDate.split('/');
        if (parts.length === 3) {
          isoDate = `${parts[2]}-${String(parts[1]).padStart(2, '0')}-${String(parts[0]).padStart(2, '0')}`;
        }
      }

      if (!isoDate || isoDate.length !== 10 || isoDate >= todayIST) continue;

      const rawAmount = parseFloat((cols[4] || '').replace(/[₹,\s]/g, '')) || 0;
      const status = (cols[6] || 'processed').toLowerCase();

      if (!recordsByDate[isoDate]) {
        recordsByDate[isoDate] = {
          date: isoDate,
          totalRevenue: 0,
          salesCount: 0,
          transactions: 0,
          highestSale: { amount: 0, agent: null },
          agents: {},
          plans: {},
          sources: {},
          userBreakdown: null
        };
      }

      if (!recordsByDate[isoDate].refunds) {
        recordsByDate[isoDate].refunds = { count: 0, total: 0, items: [] };
      }

      recordsByDate[isoDate].refunds.count += 1;
      recordsByDate[isoDate].refunds.total += rawAmount;
      recordsByDate[isoDate].refunds.items.push({
        refundId: cols[2],
        paymentId: cols[3],
        amount: rawAmount,
        status,
        date: rawDate
      });
    }
  } catch (refErr) {
    console.warn('⚠️ Warning: Could not fetch Refunds data:', refErr.message);
  }

  const sortedDays = Object.values(recordsByDate).filter(d => d.date < todayIST).sort((a, b) => a.date.localeCompare(b.date));

  // Attach workingAgents from roster to each day in sortedDays
  sortedDays.forEach(day => {
    if (rosterByDate[day.date] && rosterByDate[day.date].length > 0) {
      day.workingAgents = rosterByDate[day.date];
    } else {
      day.workingAgents = Object.keys(day.agents || {});
    }
  });

  // Compute rolling 7-day refunds for each day
  for (let i = 0; i < sortedDays.length; i++) {
    const startIdx = Math.max(0, i - 6);
    let r7Total = 0;
    let r7Count = 0;
    for (let j = startIdx; j <= i; j++) {
      if (sortedDays[j].refunds) {
        r7Total += sortedDays[j].refunds.total || 0;
        r7Count += sortedDays[j].refunds.count || 0;
      }
    }
    sortedDays[i].refundsLast7Days = { total: r7Total, count: r7Count };
    if (!sortedDays[i].refunds) {
      sortedDays[i].refunds = { count: 0, total: 0, items: [] };
    }
  }

  function getTargetDays(days) {
    const dates = new Set();
    // Always use IST for "yesterday" so GitHub Actions (UTC) picks the right date
    const istNowMs = Date.now() + (5.5 * 60 * 60 * 1000);
    const istYest = new Date(istNowMs - (24 * 60 * 60 * 1000));
    const istYestStr = `${istYest.getUTCFullYear()}-${String(istYest.getUTCMonth() + 1).padStart(2, '0')}-${String(istYest.getUTCDate()).padStart(2, '0')}`;
    dates.add(istYestStr);

    const withSales = days.filter(x => (x.salesCount || 0) > 0 || (x.totalRevenue || 0) > 0);
    if (withSales.length > 0) {
      dates.add(withSales[withSales.length - 1].date);
    }

    const targets = [];
    for (const dt of dates) {
      const found = days.find(x => x.date === dt);
      if (found && !targets.includes(found)) targets.push(found);
    }
    if (targets.length === 0 && days.length > 0) {
      targets.push(days[days.length - 1]);
    }
    return targets;
  }

  // Fetch New user in last 7 days (app downloads) — direct count from Metabase (40be1f89)
  try {
    console.log(`📱 Fetching New Users (7d, app downloads) from Metabase...`);
    const nu7dCSV = await fetchURLWithRedirect(NEW_USERS_7D_URL);
    const nu7dLines = nu7dCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (nu7dLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(nu7dLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const newUsers7d = parseInt(cols[0], 10);
      if (!isNaN(newUsers7d)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.newUsers7d = newUsers7d;
          console.log(`✅ New Users (7d, app downloads): ${newUsers7d} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (appErr) {
    console.warn('⚠️ Warning: Could not process New Users (7d) from Metabase:', appErr.message);
  }

  // Fetch New user yesterday (app downloads) — calculated from details list to match app-downloads-details.html
  try {
    console.log(`📱 Calculating New Users (yesterday, app downloads) from Details list...`);
    let appDlCSV = '';
    if (fs.existsSync(APP_DOWNLOADS_DETAILS_FILE)) {
      appDlCSV = fs.readFileSync(APP_DOWNLOADS_DETAILS_FILE, 'utf-8');
    }
    if (!appDlCSV || appDlCSV.length < 50) {
      appDlCSV = await fetchURLWithRedirect(APP_DOWNLOADS_DETAILS_URL);
      fs.writeFileSync(APP_DOWNLOADS_DETAILS_FILE, appDlCSV, 'utf-8');
    }

    if (appDlCSV && appDlCSV.length > 50 && !appDlCSV.includes('HTTP ERROR 500')) {
      const allLines = appDlCSV.split('\n').filter(Boolean);
      const headerCols = parseCSVLine(allLines[0]).map(h => h.trim().toLowerCase());
      const createdIdx = headerCols.indexOf('created_at');
      const dateCounts = {};
      for (let i = 1; i < allLines.length; i++) {
        const c = parseCSVLine(allLines[i]);
        const created = c[createdIdx] || '';
        if (created) {
          const dPart = created.split('T')[0];
          dateCounts[dPart] = (dateCounts[dPart] || 0) + 1;
        }
      }
      const availDates = Object.keys(dateCounts).sort().reverse();
      const latestDateStr = availDates[0] || '';
      const yesterdayCount = dateCounts[latestDateStr] || 0;

      if (yesterdayCount > 0) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.newUsersYesterday = yesterdayCount;
          console.log(`✅ New Users (yesterday, app downloads) from Details (${latestDateStr}): ${yesterdayCount} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (appErr) {
    console.warn('⚠️ Warning: Could not process New Users (yesterday) from Details list:', appErr.message);
  }

  // Fetch Total Active Subscriptions from Metabase (ef5cfe31)
  try {
    console.log(`📡 Fetching Total Active Subscriptions from Metabase...`);
    const activeSubsCSV = await fetchURLWithRedirect(TOTAL_ACTIVE_SUBS_URL);
    const activeSubsLines = activeSubsCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (activeSubsLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(activeSubsLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const totalActiveSubs = parseInt(cols[0], 10);
      if (!isNaN(totalActiveSubs)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.activeSubs = totalActiveSubs;
          console.log(`✅ Total Active Subs: ${totalActiveSubs} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Total Active Subscriptions:', err.message);
  }

  // Fetch New Subscribers in last 7 days directly from Metabase (9fc5c23c)
  try {
    console.log(`📡 Fetching New Subscribers in last 7 days from Metabase (${NEW_SUBS_7D_URL})...`);
    const newSubsCSV = await fetchURLWithRedirect(NEW_SUBS_7D_URL);
    const newSubsLines = newSubsCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (newSubsLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(newSubsLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const newSubs7d = parseInt(cols[0], 10);
      if (!isNaN(newSubs7d)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.newSubs7d = newSubs7d;
          console.log(`✅ New Subs (7d) from Metabase: ${newSubs7d} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (subsErr) {
    console.warn('⚠️ Warning: Could not fetch New Subscribers (7d) from Metabase:', subsErr.message);
  }

  // Fallback: calculate New Subscribers in last 7 days from verified sales data if not populated
  getTargetDays(sortedDays).forEach(targetDay => {
    if (targetDay.newSubs7d === undefined) {
      const l7 = sortedDays.filter(d => d.date <= targetDay.date).slice(-7);
      const sum = l7.reduce((acc, d) => {
        const sources = d.sources || {};
        const newFromSources = Object.entries(sources).reduce((s, [src, val]) => {
          if (!/renewal|upgrade/i.test(src)) return s + (val.count || 0);
          return s;
        }, 0);
        return acc + newFromSources;
      }, 0);
      targetDay.newSubs7d = sum;
      console.log(`ℹ️ New Subs (7d) calculated from sales data: ${sum} attached to ${targetDay.date}`);
    }
  });

  // Fetch Total TeleCRM Leads Generated yesterday (30989a6b)
  try {
    console.log(`📞 Fetching TeleCRM Leads (yesterday) from Metabase...`);
    const teleCrmCSV = await fetchURLWithRedirect(TELECRM_LEADS_URL);
    const teleCrmLines = teleCrmCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (teleCrmLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(teleCrmLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const teleCrmLeads = parseInt(cols[0], 10);
      if (!isNaN(teleCrmLeads)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.teleCrmLeads = teleCrmLeads;
          console.log(`✅ TeleCRM Leads (yesterday): ${teleCrmLeads} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process TeleCRM Leads from Metabase:', err.message);
  }

  // Fetch Subscription ending in next 5 days (51b44f84)
  try {
    console.log(`📅 Fetching Subscriptions Ending (next 5d) from Metabase...`);
    const subs5dCSV = await fetchURLWithRedirect(SUBS_ENDING_5D_URL);
    const subs5dLines = subs5dCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (subs5dLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(subs5dLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const subsEnding5d = parseInt(cols[0], 10);
      if (!isNaN(subsEnding5d)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.subsEnding5d = subsEnding5d;
          console.log(`✅ Subs Ending (next 5d): ${subsEnding5d} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Subs Ending 5d from Metabase:', err.message);
  }

  // Fetch Subscription expired / cancelled in last 7 days (09dc0478)
  try {
    console.log(`📅 Fetching Subscriptions Expired/Cancelled (last 7d) from Metabase...`);
    const subsExp7dCSV = await fetchURLWithRedirect(SUBS_EXPIRED_7D_URL);
    const subsExp7dLines = subsExp7dCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (subsExp7dLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(subsExp7dLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const subsExpired7d = parseInt(cols[0], 10);
      if (!isNaN(subsExpired7d)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.subsExpired7d = subsExpired7d;
          console.log(`✅ Subs Expired/Cancelled (last 7d): ${subsExpired7d} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Subs Expired/Cancelled 7d from Metabase:', err.message);
  }

  // Fetch Subscription expiring today (2597639d)
  try {
    console.log(`📅 Fetching Subscriptions Expiring Today from Metabase...`);
    const subsExpTodayCSV = await fetchURLWithRedirect(SUBS_EXPIRING_TODAY_URL);
    const subsExpTodayLines = subsExpTodayCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (subsExpTodayLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(subsExpTodayLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const subsExpiringToday = parseInt(cols[0], 10);
      if (!isNaN(subsExpiringToday)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.subsExpiringToday = subsExpiringToday;
          console.log(`✅ Subs Expiring Today: ${subsExpiringToday} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Subs Expiring Today from Metabase:', err.message);
  }

  // Fetch Plan expiring and not placed a single order (03c0f1ba)
  try {
    console.log(`📦 Fetching Plan Expiring No Order from Metabase...`);
    const planExpCSV = await fetchURLWithRedirect(PLAN_EXPIRING_NO_ORDER_URL);
    const planExpLines = planExpCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (planExpLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(planExpLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const planExpiringNoOrder = parseInt(cols[0], 10);
      if (!isNaN(planExpiringNoOrder)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.planExpiringNoOrder = planExpiringNoOrder;
          console.log(`✅ Plan Expiring No Order: ${planExpiringNoOrder} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Plan Expiring No Order from Metabase:', err.message);
  }

  // Fetch Plan expired and not a single order placed (3a786b1a)
  try {
    console.log(`📦 Fetching Plan Expired No Order from Metabase...`);
    const planExpNoOrdCSV = await fetchURLWithRedirect(PLAN_EXP_NO_ORDER_URL);
    const planExpNoOrdLines = planExpNoOrdCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (planExpNoOrdLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(planExpNoOrdLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const planExpNoOrder = parseInt(cols[0], 10);
      if (!isNaN(planExpNoOrder)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.planExpNoOrder = planExpNoOrder;
          console.log(`✅ Plan Expired No Order: ${planExpNoOrder} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Plan Expired No Order from Metabase:', err.message);
  }

  // Fetch Active subscriber & no orders placed yet (fb796af2)
  try {
    console.log(`📦 Fetching Active Sub No Order from Metabase...`);
    const actSubNoOrdCSV = await fetchURLWithRedirect(ACTIVE_SUB_NO_ORDER_URL);
    const actSubNoOrdLines = actSubNoOrdCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (actSubNoOrdLines.length > 1 && sortedDays.length > 0) {
      const cols = parseCSVLine(actSubNoOrdLines[1]).map(c => c.replace(/^"|"$/g, '').trim());
      const activeSubNoOrder = parseInt(cols[0], 10);
      if (!isNaN(activeSubNoOrder)) {
        getTargetDays(sortedDays).forEach(targetDay => {
          targetDay.activeSubNoOrder = activeSubNoOrder;
          console.log(`✅ Active Sub No Order: ${activeSubNoOrder} attached to ${targetDay.date}`);
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process Active Sub No Order from Metabase:', err.message);
  }

  // Fetch New Users Delivery Status (0b3450ef)
  try {
    console.log(`🚚 Fetching New Users Delivery Status from Metabase...`);
    const delivCSV = await fetchURLWithRedirect(NEW_USERS_DELIVERY_STATUS_URL);
    const delivLines = delivCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (delivLines.length > 1 && sortedDays.length > 0) {
      const deliveryStatus = {};
      for (let i = 1; i < delivLines.length; i++) {
        const parts = parseCSVLine(delivLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
        if (parts.length >= 2) {
          const rowName = parts[0];
          const count = parseInt(parts[1], 10);
          const val = isNaN(count) ? 0 : count;
          deliveryStatus[rowName] = val;

          if (/placed/i.test(rowName)) deliveryStatus['Orders Placed'] = val;
          if (/confirmed/i.test(rowName)) deliveryStatus['Orders Confirmed'] = val;
          if (/ready_to_ship|ready to ship/i.test(rowName)) deliveryStatus['Orders Ready to Ship'] = val;
          if (/shipped/i.test(rowName) && !/ready/i.test(rowName)) deliveryStatus['Orders Shipped'] = val;
        }
      }
      if (deliveryStatus['Orders Not Delivered'] === undefined) {
        deliveryStatus['Orders Not Delivered'] = (deliveryStatus['Orders Placed'] || 0) +
          (deliveryStatus['Orders Confirmed'] || 0) +
          (deliveryStatus['Orders Ready to Ship'] || 0) +
          (deliveryStatus['Orders Shipped'] || 0);
      }
      getTargetDays(sortedDays).forEach(targetDay => {
        targetDay.newUsersDeliveryStatus = deliveryStatus;
        console.log(`✅ New Users Delivery Status attached to ${targetDay.date}:`, JSON.stringify(deliveryStatus));
      });
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process New Users Delivery Status from Metabase:', err.message);
  }

  // Fetch and cache New Users Delivery Status Detailed Records (46622b98)
  try {
    console.log(`🚚 Fetching New Users Delivery Status Detailed List from Metabase...`);
    const delivDetailsCSV = await fetchURLWithRedirect(NEW_USERS_DELIVERY_DETAILS_URL);
    if (delivDetailsCSV && delivDetailsCSV.length > 50) {
      fs.writeFileSync(NEW_USERS_DELIVERY_DETAILS_FILE, stripTestPhonesFromCSV(delivDetailsCSV), 'utf-8');
      console.log(`✅ Cached New Users Delivery Status details (${delivDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${NEW_USERS_DELIVERY_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache New Users Delivery Status details from Metabase:', err.message);
  }

  // Fetch User Order and Delivery Status of all New Users (d88a76c5)
  try {
    console.log(`📦 Fetching User Order and Delivery Status of all New Users from Metabase...`);
    const allNuCSV = await fetchURLWithRedirect(ALL_NEW_USERS_ORDER_STATUS_URL);
    const allNuLines = allNuCSV.split('\n').map(l => l.trim()).filter(Boolean);
    if (allNuLines.length > 1 && sortedDays.length > 0) {
      const orderStatus = {};
      for (let i = 1; i < allNuLines.length; i++) {
        const parts = parseCSVLine(allNuLines[i]).map(c => c.replace(/^"|"$/g, '').trim());
        if (parts.length >= 2) {
          const rowName = parts[0];
          const count = parseInt(parts[1], 10);
          orderStatus[rowName] = isNaN(count) ? 0 : count;
        }
      }
      getTargetDays(sortedDays).forEach(targetDay => {
        targetDay.allNewUsersOrderStatus = orderStatus;
        console.log(`✅ All New Users Order Status attached to ${targetDay.date}:`, JSON.stringify(orderStatus));
      });
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not process All New Users Order Status from Metabase:', err.message);
  }

  // Fetch and cache User Order and Delivery Status of all New Users Detailed Records (e142aa5b)
  try {
    console.log(`📦 Fetching User Order & Delivery Status Detailed List for All New Users from Metabase...`);
    const allNuDetailsCSV = await fetchURLWithRedirect(ALL_NEW_USERS_ORDER_DETAILS_URL);
    if (allNuDetailsCSV && allNuDetailsCSV.length > 50 && !allNuDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(ALL_NEW_USERS_ORDER_DETAILS_FILE, stripTestPhonesFromCSV(allNuDetailsCSV), 'utf-8');
      console.log(`✅ Cached All New Users Order Status details (${allNuDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${ALL_NEW_USERS_ORDER_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache All New Users Order Status details from Metabase:', err.message);
  }

  // Fetch and cache App Downloads / New Users Details (e964576c)
  try {
    console.log(`📱 Fetching App Downloads / New Users Detailed List from Metabase...`);
    const appDlDetailsCSV = await fetchURLWithRedirect(APP_DOWNLOADS_DETAILS_URL);
    if (appDlDetailsCSV && appDlDetailsCSV.length > 50 && !appDlDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(APP_DOWNLOADS_DETAILS_FILE, stripTestPhonesFromCSV(appDlDetailsCSV), 'utf-8');
      console.log(`✅ Cached App Downloads details (${appDlDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${APP_DOWNLOADS_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache App Downloads details from Metabase:', err.message);
  }

  // Fetch and cache TeleCRM Leads Details (b3f36132)
  try {
    console.log(`📞 Fetching TeleCRM Leads Detailed List from Metabase...`);
    const telecrmDetailsCSV = await fetchURLWithRedirect(TELECRM_LEADS_DETAILS_URL);
    if (telecrmDetailsCSV && telecrmDetailsCSV.length > 50 && !telecrmDetailsCSV.includes('HTTP ERROR 500')) {
      const cleanedCSV = stripTestPhonesFromCSV(telecrmDetailsCSV);
      fs.writeFileSync(TELECRM_LEADS_DETAILS_FILE, cleanedCSV, 'utf-8');
      console.log(`✅ Cached TeleCRM Leads details (${cleanedCSV.split('\n').filter(Boolean).length - 1} records) to ${TELECRM_LEADS_DETAILS_FILE}`);
      const tLines = cleanedCSV.split('\n').filter(Boolean);
      if (tLines.length > 1 && sortedDays.length > 0) {
        const headerCols = parseCSVLine(tLines[0]);
        const sIdx = headerCols.indexOf('dropdown_is_serviceable');
        if (sIdx !== -1) {
          let servCount = 0;
          for (let i = 1; i < tLines.length; i++) {
            const rowCols = parseCSVLine(tLines[i]);
            if ((rowCols[sIdx] || '').trim().toLowerCase() === 'yes') {
              servCount++;
            }
          }
          getTargetDays(sortedDays).forEach(targetDay => {
            targetDay.teleCrmServiceableLeads = servCount;
            console.log(`✅ TeleCRM Serviceable Leads (yesterday): ${servCount} attached to ${targetDay.date}`);
          });
        }
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache TeleCRM Leads details from Metabase:', err.message);
  }

  // Fetch and cache Subscriptions Ending in Next 5 Days Details (68f1530b)
  try {
    console.log(`📅 Fetching Subscriptions Ending (Next 5 Days) Detailed List from Metabase...`);
    const subs5dDetailsCSV = await fetchURLWithRedirect(SUBS_ENDING_5D_DETAILS_URL);
    if (subs5dDetailsCSV && subs5dDetailsCSV.length > 50 && !subs5dDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(SUBS_ENDING_5D_DETAILS_FILE, stripTestPhonesFromCSV(subs5dDetailsCSV), 'utf-8');
      console.log(`✅ Cached Subscriptions Ending 5d details (${subs5dDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${SUBS_ENDING_5D_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Subscriptions Ending 5d details from Metabase:', err.message);
  }

  // Fetch and cache Subscriptions Expired / Cancelled in Last 7 Days Details (f2674048)
  try {
    console.log(`📅 Fetching Subscriptions Expired / Cancelled (Last 7 Days) Detailed List from Metabase...`);
    const subsExpiredDetailsCSV = await fetchURLWithRedirect(SUBS_EXPIRED_7D_DETAILS_URL);
    if (subsExpiredDetailsCSV && subsExpiredDetailsCSV.length > 50 && !subsExpiredDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(SUBS_EXPIRED_7D_DETAILS_FILE, stripTestPhonesFromCSV(subsExpiredDetailsCSV), 'utf-8');
      console.log(`✅ Cached Subscriptions Expired 7d details (${subsExpiredDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${SUBS_EXPIRED_7D_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Subscriptions Expired 7d details from Metabase:', err.message);
  }

  // Fetch and cache Subscriptions Expiring Today Details (b7e9d453)
  try {
    console.log(`📅 Fetching Subscriptions Expiring Today Detailed List from Metabase...`);
    const subsTodayDetailsCSV = await fetchURLWithRedirect(SUBS_EXPIRING_TODAY_DETAILS_URL);
    if (subsTodayDetailsCSV && subsTodayDetailsCSV.length > 50 && !subsTodayDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(SUBS_EXPIRING_TODAY_DETAILS_FILE, stripTestPhonesFromCSV(subsTodayDetailsCSV), 'utf-8');
      console.log(`✅ Cached Subscriptions Expiring Today details (${subsTodayDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${SUBS_EXPIRING_TODAY_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Subscriptions Expiring Today details from Metabase:', err.message);
  }

  // Fetch and cache Plan Expired and Not a Single Order Placed Details (debcc18f)
  try {
    console.log(`📦 Fetching Plan Expired & No Order Detailed List from Metabase...`);
    const planExpDetailsCSV = await fetchURLWithRedirect(PLAN_EXP_NO_ORDER_DETAILS_URL);
    if (planExpDetailsCSV && planExpDetailsCSV.length > 50 && !planExpDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(PLAN_EXP_NO_ORDER_DETAILS_FILE, stripTestPhonesFromCSV(planExpDetailsCSV), 'utf-8');
      console.log(`✅ Cached Plan Expired No Order details (${planExpDetailsCSV.split('\n').filter(Boolean).length - 1} records) to ${PLAN_EXP_NO_ORDER_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Plan Expired No Order details from Metabase:', err.message);
  }

  // Fetch and cache Plan Expiring and Not Placed a Single Order Details (cec33372)
  try {
    console.log(`📦 Fetching Plan Expiring & No Order Detailed List from Metabase...`);
    const planExpiringDetailsCSV = await fetchURLWithRedirect(PLAN_EXPIRING_NO_ORDER_DETAILS_URL);
    if (planExpiringDetailsCSV && !planExpiringDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(PLAN_EXPIRING_NO_ORDER_DETAILS_FILE, stripTestPhonesFromCSV(planExpiringDetailsCSV), 'utf-8');
      const linesCount = planExpiringDetailsCSV.split('\n').filter(Boolean).length;
      console.log(`✅ Cached Plan Expiring No Order details (${Math.max(0, linesCount - 1)} records) to ${PLAN_EXPIRING_NO_ORDER_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Plan Expiring No Order details from Metabase:', err.message);
  }

  // Fetch and cache Active Subscriber & No Orders Placed Yet Details (d94cc795)
  try {
    console.log(`📦 Fetching Active Sub & No Order Detailed List from Metabase...`);
    const actSubNoOrdDetailsCSV = await fetchURLWithRedirect(ACTIVE_SUB_NO_ORDERS_DETAILS_URL);
    if (actSubNoOrdDetailsCSV && actSubNoOrdDetailsCSV.length > 50 && !actSubNoOrdDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(ACTIVE_SUB_NO_ORDERS_DETAILS_FILE, stripTestPhonesFromCSV(actSubNoOrdDetailsCSV), 'utf-8');
      const linesCount = actSubNoOrdDetailsCSV.split('\n').filter(Boolean).length;
      console.log(`✅ Cached Active Sub No Order details (${Math.max(0, linesCount - 1)} records) to ${ACTIVE_SUB_NO_ORDERS_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Active Sub No Order details from Metabase:', err.message);
  }

  // Fetch and cache Delivery Fees Detailed List (69801b76)
  try {
    console.log(`🚚 Fetching Delivery Fees Detailed List from Metabase...`);
    const delivFeesDetailsCSV = await fetchURLWithRedirect(DELIVERY_FEES_DETAILS_URL);
    if (delivFeesDetailsCSV && !delivFeesDetailsCSV.includes('HTTP ERROR 500')) {
      const incomingLines = delivFeesDetailsCSV.split('\n').map(l => l.trim()).filter(Boolean);
      // Read existing records so we never wipe previous days' delivery records
      const existingMap = new Map();
      let header = incomingLines[0] || '';
      if (fs.existsSync(DELIVERY_FEES_DETAILS_FILE)) {
        const existingLines = fs.readFileSync(DELIVERY_FEES_DETAILS_FILE, 'utf-8').split('\n').map(l => l.trim()).filter(Boolean);
        if (existingLines.length > 0) {
          if (!header) header = existingLines[0];
          for (let i = 1; i < existingLines.length; i++) {
            const id = existingLines[i].split(',')[0];
            if (id) existingMap.set(id, existingLines[i]);
          }
        }
      }
      // Merge incoming records if any
      if (incomingLines.length > 1) {
        for (let i = 1; i < incomingLines.length; i++) {
          const id = incomingLines[i].split(',')[0];
          if (id) existingMap.set(id, incomingLines[i]);
        }
      }
      if (existingMap.size > 0 && header) {
        const mergedCSV = [header, ...Array.from(existingMap.values())].join('\n');
        fs.writeFileSync(DELIVERY_FEES_DETAILS_FILE, stripTestPhonesFromCSV(mergedCSV), 'utf-8');
        const pubDf = path.join(__dirname, '..', 'public', 'data', 'delivery_fees_details.csv');
        if (fs.existsSync(path.dirname(pubDf))) {
          fs.writeFileSync(pubDf, stripTestPhonesFromCSV(mergedCSV), 'utf-8');
        }
        console.log(`✅ Cached Delivery Fees details (${existingMap.size} records) to ${DELIVERY_FEES_DETAILS_FILE}`);
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Delivery Fees details from Metabase:', err.message);
  }

  // Fetch and cache Missed Leads Details (a213917a)
  try {
    console.log(`⏰ Fetching Missed Leads (>24 hrs) Detailed List from Metabase...`);
    const missedDetailsCSV = await fetchURLWithRedirect(MISSED_LEADS_DETAILS_URL);
    if (missedDetailsCSV && missedDetailsCSV.length > 50 && !missedDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(MISSED_LEADS_DETAILS_FILE, stripTestPhonesFromCSV(missedDetailsCSV), 'utf-8');
      const linesCount = missedDetailsCSV.split('\n').filter(Boolean).length;
      console.log(`✅ Cached Missed Leads details (${Math.max(0, linesCount - 1)} records) to ${MISSED_LEADS_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Missed Leads details from Metabase:', err.message);
  }

  // Fetch and cache New Subscribers in Last 7 Days Details (1fab800f)
  try {
    console.log(`⚡ Fetching New Subscribers (Last 7 Days) Detailed List from Metabase...`);
    const newSubsDetailsCSV = await fetchURLWithRedirect(NEW_SUBS_7D_DETAILS_URL);
    if (newSubsDetailsCSV && newSubsDetailsCSV.length > 50 && !newSubsDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(NEW_SUBS_7D_DETAILS_FILE, stripTestPhonesFromCSV(newSubsDetailsCSV), 'utf-8');
      const linesCount = newSubsDetailsCSV.split('\n').filter(Boolean).length;
      console.log(`✅ Cached New Subscribers 7d details (${Math.max(0, linesCount - 1)} records) to ${NEW_SUBS_7D_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache New Subscribers 7d details from Metabase:', err.message);
  }

  // Fetch and cache Total Active Subscriptions Detailed Records (06440078)
  try {
    console.log(`📦 Fetching Total Active Subscriptions Detailed List from Metabase...`);
    const actSubsDetailsCSV = await fetchURLWithRedirect(ACTIVE_SUBS_DETAILS_URL);
    if (actSubsDetailsCSV && actSubsDetailsCSV.length > 50 && !actSubsDetailsCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(ACTIVE_SUBS_DETAILS_FILE, stripTestPhonesFromCSV(actSubsDetailsCSV), 'utf-8');
      const linesCount = actSubsDetailsCSV.split('\n').filter(Boolean).length;
      console.log(`✅ Cached Active Subscriptions details (${Math.max(0, linesCount - 1)} records) to ${ACTIVE_SUBS_DETAILS_FILE}`);
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Active Subscriptions details from Metabase:', err.message);
  }

  // Fetch and cache Self Upgrades Detailed Records (4f0ba1fd)
  try {
    console.log(`🚀 Fetching Self Upgrades Detailed List from Metabase...`);
    const selfUpgradeCSV = await fetchURLWithRedirect(SELF_UPGRADE_DETAILS_URL);
    if (selfUpgradeCSV && selfUpgradeCSV.length > 50 && !selfUpgradeCSV.includes('HTTP ERROR 500')) {
      fs.writeFileSync(SELF_UPGRADE_DETAILS_FILE, stripTestPhonesFromCSV(selfUpgradeCSV), 'utf-8');
      const lines = selfUpgradeCSV.split('\n').filter(Boolean);
      console.log(`✅ Cached Self Upgrades details (${Math.max(0, lines.length - 1)} records) to ${SELF_UPGRADE_DETAILS_FILE}`);

      if (lines.length > 1) {
        // Map of date -> { totalCount, totalRevenue, coupon40Count, coupon40Revenue, otherCount, otherRevenue, deals }
        const upgradesByDate = {};
        for (let i = 1; i < lines.length; i++) {
          const cols = parseCSVLine(lines[i]).map(c => c.replace(/^"|"$/g, '').trim());
          const paidOn = parseDate(cols[12]) || cols[12];
          const newCoupon = (cols[10] || '').toUpperCase();
          const newPaid = parseFloat(cols[11]) || 0;
          const isCoupon40 = newCoupon.includes('40');
          const phone = (cols[2] || '').replace(/\D/g, '').slice(-10);
          if (isTestPhone(phone) || lineContainsTestPhone(lines[i])) continue;
          const inSecondarySheet = phone.length >= 10 && secondarySheetPhones.has(phone);

          if (paidOn) {
            if (!upgradesByDate[paidOn]) {
              upgradesByDate[paidOn] = {
                totalCount: 0,
                totalRevenue: 0,
                coupon40Count: 0,
                coupon40Revenue: 0,
                otherCount: 0,
                otherRevenue: 0,
                deals: []
              };
            }
            const u = upgradesByDate[paidOn];

            // Only count deals that are NOT in the secondary sales sheet
            if (!inSecondarySheet) {
              u.totalCount++;
              u.totalRevenue += newPaid;
              if (isCoupon40) {
                u.coupon40Count++;
                u.coupon40Revenue += newPaid;
              } else {
                u.otherCount++;
                u.otherRevenue += newPaid;
              }

              allSelfUpgradeDeals.push({
                dealType: 'Self Upgrade',
                isoDate: paidOn,
                rawDate: cols[12] || paidOn,
                customerName: cols[1] || 'Self Upgrade Customer',
                phone: phone,
                agent: 'Self Serve',
                revenue: newPaid,
                plan: cols[8] || 'Annual Max',
                count: 1,
                source: 'Self Upgrade',
                sheet: 'Metabase Self Upgrades',
                orderId: cols[10] ? `Coupon: ${cols[10]}` : '',
                userId: cols[0] || '',
                note: isCoupon40 ? 'Self Upgrade (Coupon 40)' : 'Self Upgrade Deal'
              });
            }

            u.deals.push({
              userId: cols[0],
              parent: cols[1],
              phone: cols[2],
              oldPlan: cols[3],
              oldPaid: parseFloat(cols[7]) || 0,
              newPlan: cols[8],
              newPaid: newPaid,
              coupon: cols[10],
              paid: newPaid,
              isCoupon40: isCoupon40,
              inSecondarySheet: inSecondarySheet
            });
          }
        }

        // Attach to sortedDays and include pure self upgrades in total revenue and deal counts
        sortedDays.forEach(day => {
          const su = upgradesByDate[day.date];
          if (su) {
            day.selfUpgrade = su;
            if (su.totalCount > 0) {
              day.totalRevenue += su.totalRevenue;
              day.salesCount += su.totalCount;
              day.transactions += su.totalCount;

              if (!day.sources) day.sources = {};
              if (!day.sources['Self Upgrade']) day.sources['Self Upgrade'] = { revenue: 0, count: 0 };
              day.sources['Self Upgrade'].revenue += su.totalRevenue;
              day.sources['Self Upgrade'].count += su.totalCount;

              su.deals.forEach(dl => {
                if (!dl.inSecondarySheet) {
                  const pName = dl.newPlan || 'Annual Max';
                  if (!day.plans[pName]) day.plans[pName] = { revenue: 0, count: 0 };
                  day.plans[pName].revenue += dl.paid;
                  day.plans[pName].count += 1;

                  if (dl.paid > (day.highestSale?.amount || 0)) {
                    day.highestSale = {
                      amount: dl.paid,
                      agent: 'Self Serve',
                      source: 'Self Upgrade'
                    };
                  }
                }
              });
            }
          } else {
            day.selfUpgrade = {
              totalCount: 0,
              totalRevenue: 0,
              coupon40Count: 0,
              coupon40Revenue: 0,
              otherCount: 0,
              otherRevenue: 0,
              deals: []
            };
          }
        });
      }
    }
  } catch (err) {
    console.warn('⚠️ Warning: Could not cache Self Upgrades details from Metabase:', err.message);
  }

  if (!sortedDays || sortedDays.length === 0) {
    console.warn('⚠️ Warning: No days parsed or all remote sources failed. Keeping existing data/data.json intact.');
    return [];
  }

  // -------------------------------------------------------------
  // Generate & Cache Overall Deals Details CSV (All Channels)
  // -------------------------------------------------------------
  try {
    const allOverallDeals = [];

    // 1. Inside Sales & Overlap Deals
    allRawSheetDeals.forEach(d => {
      if (d.matchedAsOverlap) {
        allOverallDeals.push({
          dealType: 'Overlap Deal',
          isoDate: d.isoDate,
          rawDate: d.rawDate || d.isoDate,
          customerName: d.overlapCustomerName || d.customer || 'Customer',
          phone: d.phone,
          agent: d.agent,
          revenue: d.overlapPortalRevenue || d.revenue,
          plan: d.plan,
          count: 1,
          source: 'Overlap Deals',
          sheet: `${d.sheet} & Direct Portal`,
          orderId: d.overlapDirectOrderId || '',
          userId: d.overlapDirectUserId || '',
          note: d.overlapDisputeNote || `Logged by ${d.agent} (₹${d.revenue}) & completed online (₹${d.overlapPortalRevenue})`
        });
      } else {
        const isEvent = (d.source || '').toLowerCase().includes('event');
        allOverallDeals.push({
          dealType: isEvent ? 'Events' : 'Inside Sales',
          isoDate: d.isoDate,
          rawDate: d.rawDate || d.isoDate,
          customerName: d.customer || 'Customer',
          phone: d.phone,
          agent: d.agent,
          revenue: d.revenue,
          plan: d.plan,
          count: d.count || 1,
          source: d.source || 'Organic',
          sheet: d.sheet,
          orderId: '',
          userId: '',
          note: `${d.source || 'Inside'} Deal from ${d.sheet}`
        });
      }
    });

    // 2. Pure Direct Sales
    allPureDirectDeals.forEach(d => {
      allOverallDeals.push(d);
    });

    // 3. Pure Self Upgrades
    allSelfUpgradeDeals.forEach(d => {
      allOverallDeals.push(d);
    });

    // Sort by Date DESC, then Revenue DESC (excluding any test phones)
    const validOverallDeals = allOverallDeals.filter(d => !isTestPhone(d.phone));
    validOverallDeals.sort((a, b) => {
      if (b.isoDate !== a.isoDate) return b.isoDate.localeCompare(a.isoDate);
      return b.revenue - a.revenue;
    });

    const overallHeader = '"Sno","Date","Deal Type","Customer Name","Phone Number","Agent","Plan","Count","Revenue (₹)","Source / Channel","Sheet / Reference","Order ID","User ID","Notes"\n';
    const overallRows = validOverallDeals.map((d, idx) => {
      const cName = (d.customerName || '').replace(/"/g, '""');
      const ag = (d.agent || '').replace(/"/g, '""');
      const pl = (d.plan || '').replace(/"/g, '""');
      const src = (d.source || '').replace(/"/g, '""');
      const sh = (d.sheet || '').replace(/"/g, '""');
      const ord = (d.orderId || '').replace(/"/g, '""');
      const usr = (d.userId || '').replace(/"/g, '""');
      const nt = (d.note || '').replace(/"/g, '""');
      return `"${idx + 1}","${d.isoDate}","${d.dealType}","${cName}","${d.phone}","${ag}","${pl}",${d.count || 1},${d.revenue},"${src}","${sh}","${ord}","${usr}","${nt}"`;
    }).join('\n');

    fs.writeFileSync(OVERALL_DEALS_DETAILS_FILE, overallHeader + overallRows, 'utf8');
    console.log(`✅ Cached Complete Overall Deals (${validOverallDeals.length} deals) to ${OVERALL_DEALS_DETAILS_FILE}`);

    // Also cache clean inside_sales_details.csv
    const nonOverlapSheetDeals = allRawSheetDeals.filter(d => !d.matchedAsOverlap && !isTestPhone(d.phone));
    const insideHeader = '"Sno","Date","Phone number","Agent","Sale (Revenue)","Duplicate","Plan","Count","Organic/Renewal","Sheet"\n';
    const insideRows = nonOverlapSheetDeals.map((d, idx) => {
      const ag = (d.agent || '').replace(/"/g, '""');
      const pl = (d.plan || '').replace(/"/g, '""');
      const src = (d.source || '').replace(/"/g, '""');
      const sh = (d.sheet || '').replace(/"/g, '""');
      return `"${idx + 1}","${d.rawDate || d.isoDate}","${d.phone}","${ag}","${d.revenue}","No","${pl}","${d.count || 1}","${src}","${sh}"`;
    }).join('\n');
    fs.writeFileSync(INSIDE_SALES_DETAILS_FILE, insideHeader + insideRows, 'utf8');
    console.log(`✅ Cached Clean Inside Sales (${nonOverlapSheetDeals.length} deals) to ${INSIDE_SALES_DETAILS_FILE}`);
  } catch (dealErr) {
    console.warn('⚠️ Could not cache overall deals / inside sales CSV:', dealErr.message);
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(sortedDays, null, 2), 'utf-8');
  try {
    const dataDir = path.join(__dirname, '..', 'data');
    const pubDataDir = path.join(__dirname, '..', 'public', 'data');
    if (!fs.existsSync(pubDataDir)) fs.mkdirSync(pubDataDir, { recursive: true });
    const allFiles = fs.readdirSync(dataDir);
    allFiles.forEach(f => {
      try {
        fs.copyFileSync(path.join(dataDir, f), path.join(pubDataDir, f));
      } catch (_) {}
    });
    console.log(`📁 Synced ${allFiles.length} data files to ${pubDataDir}`);
  } catch (copyErr) {
    console.warn('⚠️ Warning: Could not mirror files to public/data:', copyErr.message);
  }
  console.log(`✅ Successfully synced ${sortedDays.length} days of data with D-o-D User Breakdown & Refunds to ${OUTPUT_FILE}`);

  return sortedDays;
}

if (require.main === module) {
  syncSalesData().catch(err => {
    console.error('❌ Error syncing data:', err);
    process.exit(1);
  });
}

module.exports = { syncSalesData, fetchSheetCSV, fetchMetabaseCSV };
