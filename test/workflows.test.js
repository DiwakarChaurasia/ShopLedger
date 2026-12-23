'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shopledger-test-'));
process.env.SHOPLEDGER_DB_FILE = path.join(dir, 'db.json');
test('inventory accepts exact available stock, rejects invalid quantity, and restores stock on cancellation', () => {
  const inventory = require('../lib/inventory');
  const products = [{ id: 1, name: 'Test item', stock: 2, reserved: 0 }];
  assert.equal(inventory.check(products, [{ id: 1, qty: 0 }]).ok, false);
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, true);
  inventory.reserve(products, [{ id: 1, qty: 2 }]);
  assert.equal(products[0].stock, 0);
  inventory.release(products, [{ id: 1, qty: 2 }]);
  assert.equal(products[0].stock, 2);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('Khata settlements reject invalid and excessive amounts without changing balances', () => {
  const ledger = require('../lib/ledger');
  const db = { customers: [{ id: 1, name: 'Test', openingBalance: 0, totalBilled: 50, totalSettled: 0 }], settlements: [], nextSettlementId: 501 };
  assert.equal(ledger.recordSettlement(db, 1, 'NaN', 'cash').ok, false);
  assert.equal(ledger.recordSettlement(db, 1, 51, 'cash').ok, false);
  assert.equal(db.customers[0].totalSettled, 0);
  assert.equal(ledger.recordSettlement(db, 1, '20', 'cash').ok, true);
  assert.equal(db.customers[0].totalSettled, 20);
});
