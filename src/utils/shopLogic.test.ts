import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialCartState,
  setSweetWeight,
  removeSweetFromCart,
  adjustSweetGrams,
  getHeaderThailaSummary,
  getReceiptSummary,
  formatINR,
  formatWeight,
} from './cart';
import {
  evaluateChoreography,
  getProgressForTray,
} from './scrollChoreography';
import { buildUpiQrMatrix } from './qrGenerator';

test('cart starts with empty header summary and default sample order on receipt', () => {
  const initial = createInitialCartState();
  const header = getHeaderThailaSummary(initial);
  assert.equal(header.itemCount, 0);
  assert.equal(header.totalAmount, 0);

  const receipt = getReceiptSummary(initial);
  assert.equal(receipt.isSampleOrder, true);
  assert.equal(receipt.lines.length, 3);
  // Kaju Katli 1kg (1280) + Besan Barfi 500g (340) + Gulab Jamun 500g (260) = 1880
  assert.equal(receipt.total, 1880);
  assert.equal(receipt.formattedTotal, '₹1,880');
});

test('selecting weight buttons updates both header Thaila and live receipt accurately', () => {
  let cart = createInitialCartState();
  cart = setSweetWeight(cart, 'motichoor-laddoo', 500);
  cart = setSweetWeight(cart, 'kaju-katli', 1000);
  cart = setSweetWeight(cart, 'garam-jalebi', 250, true);

  const header = getHeaderThailaSummary(cart);
  assert.equal(header.itemCount, 3);
  // 320 + 1280 + 120 = 1720
  assert.equal(header.totalAmount, 1720);

  const receipt = getReceiptSummary(cart);
  assert.equal(receipt.isSampleOrder, false);
  assert.equal(receipt.total, 1720);

  // Adjusting weight down and removing an item
  cart = adjustSweetGrams(cart, 'motichoor-laddoo', -250);
  assert.equal(getHeaderThailaSummary(cart).totalAmount, 1560);

  cart = removeSweetFromCart(cart, 'garam-jalebi');
  assert.equal(getHeaderThailaSummary(cart).itemCount, 2);
  assert.equal(getHeaderThailaSummary(cart).totalAmount, 1440);
});

test('formatWeight and formatINR format Indian currency and weights cleanly', () => {
  assert.equal(formatWeight(250), '250g');
  assert.equal(formatWeight(1000), '1 kg');
  assert.equal(formatWeight(1500), '1.5 kg');
  assert.equal(formatINR(1280), '₹1,280');
});

test('scroll choreography maps all 6 chapters, shutter lift, showcase trays, and Lalaji celebration', () => {
  const ch1 = evaluateChoreography(0.05);
  assert.equal(ch1.chapterId, 1);
  assert.equal(ch1.shutterOpen, 0);
  assert.equal(ch1.lalaji.action, 'wave');

  const ch2 = evaluateChoreography(0.23);
  assert.equal(ch2.chapterId, 2);
  assert.ok(ch2.shutterOpen > 0.2 && ch2.shutterOpen < 0.9);
  assert.equal(ch2.lalaji.action, 'lift-shutter');

  // Verify each showcase tray anchor lands on the exact tray
  for (let i = 0; i < 5; i++) {
    const p = getProgressForTray(i);
    const ch3 = evaluateChoreography(p);
    assert.equal(ch3.chapterId, 3);
    assert.equal(ch3.activeTrayIndex, i);
    assert.equal(ch3.shutterOpen, 1);
  }

  const ch4Kadhai = evaluateChoreography(0.65);
  assert.equal(ch4Kadhai.chapterId, 4);
  assert.equal(ch4Kadhai.isHeritageBeat, false);
  assert.equal(ch4Kadhai.lalaji.action, 'fry-jalebi');

  const ch4Heritage = evaluateChoreography(0.73);
  assert.equal(ch4Heritage.chapterId, 4);
  assert.equal(ch4Heritage.isHeritageBeat, true);

  const ch5Pending = evaluateChoreography(0.84, false);
  assert.equal(ch5Pending.chapterId, 5);
  assert.equal(ch5Pending.lalaji.action, 'present-bill');

  const ch5Confirmed = evaluateChoreography(0.84, true);
  assert.equal(ch5Confirmed.lalaji.action, 'celebrate');

  const ch6 = evaluateChoreography(0.96, true);
  assert.equal(ch6.chapterId, 6);
});

test('UPI QR matrix generates valid 21x21 finder pattern deterministically', () => {
  const m1 = buildUpiQrMatrix('upi://pay?pa=sweetshop1965@upi&am=1880');
  const m2 = buildUpiQrMatrix('upi://pay?pa=sweetshop1965@upi&am=1880');
  assert.equal(m1.length, 21);
  assert.equal(m1[0].length, 21);
  assert.equal(m1[0][0], true);
  assert.equal(m1[3][3], true);
  assert.deepEqual(m1, m2);
});
