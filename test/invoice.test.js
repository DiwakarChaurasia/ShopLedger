'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    name: 'CURRENT BEHAVIOUR: #1001 mixed 18% and 5% HSN items without a coupon',
    coupon: '',
    items: [
      { name: 'Assam CTC Masala Chai 250g', price: 140, qty: 2, hsn: '0902', gstRate: null },
      { name: 'Unpolished Toor Dal 1kg', price: 165, qty: 2, hsn: '0713', gstRate: null }
    ],
    invoice: { subtotal: 610, discount: 0, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9,
      rows: [{ gstPercent: 18, line: 280, lineTax: 50.4 }, { gstPercent: 5, line: 330, lineTax: 16.5 }] },
    pricing: { subtotal: 610, discount: 0, taxable: 610, tax: 66.9, cgst: 33.45, sgst: 33.45, total: 676.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1002 SAVE10 discount is capped and applied before HSN GST',
    coupon: 'SAVE10',
    items: [
      { name: 'Indrayani Basmati Rice 5kg', price: 640, qty: 1, hsn: '1006', gstRate: null },
      { name: 'Cold-Pressed Sunflower Oil 1L', price: 190, qty: 2, hsn: '1512', gstRate: null }
    ],
    invoice: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9,
      rows: [{ gstPercent: 5, line: 640, lineTax: 28.8 }, { gstPercent: 5, line: 380, lineTax: 17.1 }] },
    pricing: { subtotal: 1020, discount: 102, taxable: 918, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1004 SAVE10 cap applies before 5% HSN GST',
    coupon: 'SAVE10',
    items: [
      { name: 'Cold-Pressed Groundnut Oil 5L', price: 1120, qty: 2, hsn: '1508', gstRate: null }
    ],
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5,
      rows: [{ gstPercent: 5, line: 2240, lineTax: 104.5 }] },
    pricing: { subtotal: 2240, discount: 150, taxable: 2090, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008 all 18% HSN items without a coupon',
    coupon: '',
    items: [
      { name: 'Assam CTC Masala Chai 250g', price: 140, qty: 1, hsn: '0902', gstRate: null },
      { name: 'Kokum Sherbet Concentrate 750ml', price: 180, qty: 2, hsn: '2106', gstRate: null }
    ],
    invoice: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [{ gstPercent: 18, line: 140, lineTax: 25.2 }, { gstPercent: 18, line: 360, lineTax: 64.8 }] },
    pricing: { subtotal: 500, discount: 0, taxable: 500, tax: 90, cgst: 45, sgst: 45, total: 590 }
  }
];

for (const order of orders) {
  test(order.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const pricingTotals = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(k => [k, invoiceFigures[k]])),
      Object.fromEntries(Object.entries(order.invoice).filter(([key]) => key !== 'rows'))
    );
    assert.deepEqual(
      invoiceFigures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax })),
      order.invoice.rows
    );
    assert.deepEqual(
      Object.fromEntries(['subtotal', 'discount', 'taxable', 'tax', 'cgst', 'sgst', 'total'].map(k => [k, pricingTotals[k]])),
      order.pricing
    );
  });
}

test('Invoice matches checkout for #1004: HSN slab and capped SAVE10 discount apply before tax', () => {
  const order = {
    coupon: 'SAVE10',
    items: [{ name: 'Cold-Pressed Groundnut Oil 5L', price: 1120, qty: 2, hsn: '1508', gstRate: null }]
  };
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutTotals = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    Object.fromEntries(['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total'].map(k => [k, invoiceFigures[k]])),
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
  assert.deepEqual(
    invoiceFigures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax })),
    [{ gstPercent: 5, line: 2240, lineTax: 104.5 }]
  );
  assert.deepEqual(
    Object.fromEntries(['subtotal', 'discount', 'taxable', 'tax', 'cgst', 'sgst', 'total'].map(k => [k, checkoutTotals[k]])),
    { subtotal: 2240, discount: 150, taxable: 2090, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
});
