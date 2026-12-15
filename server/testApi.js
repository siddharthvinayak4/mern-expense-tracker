const BASE = 'http://localhost:5001/api/expenses';

let testExpenseId = null;

async function testCreateExpense() {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Test expense', amount: 100, category: 'Food', notes: 'created by testApi' })
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.log(`FAIL: create expense - status ${res.status} ${body.message || ''}`);
    return false;
  }
  const data = await res.json();
  if (!data.success || !data.data || !data.data._id) {
    console.log('FAIL: create expense - unexpected response shape');
    return false;
  }
  testExpenseId = data.data._id;
  console.log(`PASS: create expense (id ${testExpenseId})`);
  return true;
}

async function testGetAllExpenses() {
  const res = await fetch(BASE);
  if (!res.ok) {
    console.log(`FAIL: get all - status ${res.status}`);
    return false;
  }
  const data = await res.json();
  if (!data.success || !Array.isArray(data.data)) {
    console.log('FAIL: get all - unexpected response shape');
    return false;
  }
  console.log(`PASS: get all (${data.data.length} expenses)`);
  return true;
}

async function testGetByCategory() {
  const res = await fetch(`${BASE}?category=Food`);
  if (!res.ok) {
    console.log(`FAIL: get by category - status ${res.status}`);
    return false;
  }
  const data = await res.json();
  if (!data.success || !Array.isArray(data.data)) {
    console.log('FAIL: get by category - unexpected response shape');
    return false;
  }
  const allFood = data.data.every(item => item.category === 'Food');
  if (!allFood) {
    console.log('FAIL: get by category - some results not Food');
    return false;
  }
  console.log(`PASS: get by category (${data.data.length} Food expenses)`);
  return true;
}

async function testUpdateExpense() {
  if (!testExpenseId) {
    console.log('FAIL: no expense id to update');
    return false;
  }
  const res = await fetch(`${BASE}/${testExpenseId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 200, notes: 'updated by testApi' })
  });
  if (!res.ok) {
    console.log(`FAIL: update - status ${res.status}`);
    return false;
  }
  const data = await res.json();
  if (!data.success || data.data.amount !== 200 || data.data.notes !== 'updated by testApi') {
    console.log('FAIL: update data mismatch');
    return false;
  }
  console.log('PASS: update expense');
  return true;
}

async function testDeleteExpense() {
  if (!testExpenseId) {
    console.log('FAIL: no expense id to delete');
    return false;
  }
  const res = await fetch(`${BASE}/${testExpenseId}`, { method: 'DELETE' });
  if (!res.ok) {
    console.log(`FAIL: delete - status ${res.status}`);
    return false;
  }
  const data = await res.json();
  if (!data.success || data.data.id !== testExpenseId) {
    console.log('FAIL: delete - unexpected response');
    return false;
  }
  // verify it is gone
  const res2 = await fetch(BASE);
  if (!res2.ok) {
    console.log('FAIL: verify delete - get all failed');
    return false;
  }
  const all = await res2.json();
  const exists = all.data.some(item => item._id === testExpenseId);
  if (exists) {
    console.log('FAIL: expense still exists after delete');
    return false;
  }
  console.log('PASS: delete expense');
  return true;
}

async function testInvalidInput() {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Bad', category: 'NotACategory' }) // invalid category
  });
  if (res.status !== 400) {
    console.log(`FAIL: invalid input - status ${res.status}, expected 400`);
    return false;
  }
  console.log('PASS: invalid input returns 400');
  return true;
}

async function runAll() {
  let passed = 0;
  const total = 6;
  if (await testCreateExpense()) passed++;
  if (await testGetAllExpenses()) passed++;
  if (await testGetByCategory()) passed++;
  if (await testUpdateExpense()) passed++;
  if (await testDeleteExpense()) passed++;
  if (await testInvalidInput()) passed++;
  console.log(`Overall: ${passed}/${total} tests passed`);
  // final cleanup of any leftover test record
  if (testExpenseId) {
    try {
      await fetch(`${BASE}/${testExpenseId}`, { method: 'DELETE' });
    } catch (e) {
      // ignore
    }
  }
  return passed === total;
}

runAll().then(ok => {
  process.exit(ok ? 0 : 1);
});