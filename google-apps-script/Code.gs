/**
 * Oye Pinni order sheet.
 * Every order placed on the website becomes one row in the "Orders" tab.
 * Setup steps are in the README ("Connect the order sheet").
 */

// Optional: put an email here to get a mail for every new order.
const NOTIFY_EMAIL = '';

const HEADERS = [
  'Order ID', 'Date', 'Status', 'Payment', 'Name', 'Phone', 'Email', 'Area', 'Address',
  'City', 'PIN code', 'Items', 'Packs', 'Weight (g)', 'Subtotal', 'Delivery', 'Total', 'Note',
];
const STATUSES = ['New', 'Confirmed', 'Packed', 'Out for delivery', 'Delivered', 'Cancelled'];
const PAYMENTS = ['Pending', 'Paid'];

/** Run this once from the Apps Script editor. It creates the Orders tab. */
function setup() {
  ordersSheet();
}

function ordersSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName('Orders');
  if (sheet) return sheet;

  sheet = book.insertSheet('Orders', 0);
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#74122a').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  sheet.getRange('B2:B').setNumberFormat('dd mmm yyyy, h:mm am/pm');
  sheet.getRange('O2:Q').setNumberFormat('"₹"#,##0');
  sheet.setColumnWidth(9, 260);
  sheet.setColumnWidth(12, 280);
  sheet.getRange('C2:C').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sheet.getRange('D2:D').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(PAYMENTS, true).build());
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const o = JSON.parse(e.postData.contents);
    if (!/^OP-\d{6}-[A-Z0-9]{4}$/.test(o.id) || !o.name || !/^[6-9]\d{9}$/.test(o.phone) || !o.items) {
      return reply({ ok: false, error: 'Invalid order' });
    }

    const sheet = ordersSheet();
    const last = sheet.getLastRow();
    const known = last > 1 ? sheet.getRange(2, 1, last - 1, 1).getValues() : [];
    if (known.some(function (r) { return r[0] === o.id; })) return reply({ ok: true });

    const row = last + 1;
    const subtotal = amount(o.subtotal);
    // Shipping stays blank until you agree it with the customer. Total adds up by itself.
    const delivery = o.delivery === null ? '' : amount(o.delivery);
    sheet.getRange(row, 1, 1, HEADERS.length).setValues([[
      o.id, new Date(), 'New', 'Pending', text(o.name), text(o.phone), text(o.email), text(o.area),
      text(o.address), text(o.city), text(o.pincode), text(o.items), amount(o.packs), amount(o.grams),
      subtotal, delivery, '=O' + row + '+P' + row, text(o.note),
    ]]);
    SpreadsheetApp.flush();

    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail(NOTIFY_EMAIL, 'New order ' + o.id,
          [o.name, o.phone, o.items, 'Subtotal: ₹' + subtotal, o.address, o.city + ' ' + o.pincode].join('\n'));
      } catch (mailError) {
        console.error(mailError); // The order is already saved.
      }
    }
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'Could not save' });
  } finally {
    lock.releaseLock();
  }
}

function amount(v) {
  const n = Number(v);
  return isFinite(n) && n >= 0 ? n : 0;
}

/** Plain text only: stops anything typed on the site from running as a formula. */
function text(v) {
  const s = String(v == null ? '' : v).slice(0, 1000);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
