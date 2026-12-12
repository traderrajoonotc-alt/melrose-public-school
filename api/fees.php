<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $rows = $pdo->query('SELECT * FROM fee_records ORDER BY created_at DESC')->fetchAll();
  sendJson(['success' => true, 'data' => $rows]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $data = readJsonBody();
  if (empty($data['name']) || empty($data['roll'])) sendJson(['success' => false, 'error' => 'Name and roll number are required'], 422);
  $statement = $pdo->prepare('INSERT INTO fee_records (id,name,roll,class_name,month,year,fee_amount,discount,net_fee,paid_amount,due_amount,payment_method,payment_date,note) VALUES (:id,:name,:roll,:class_name,:month,:year,:fee_amount,:discount,:net_fee,:paid_amount,:due_amount,:payment_method,:payment_date,:note)');
  $statement->execute([':id' => $data['id'], ':name' => $data['name'], ':roll' => $data['roll'], ':class_name' => $data['className'] ?? '', ':month' => $data['month'] ?? '', ':year' => $data['year'] ?? '', ':fee_amount' => (float)($data['feeAmount'] ?? 0), ':discount' => (float)($data['discount'] ?? 0), ':net_fee' => (float)($data['netFee'] ?? 0), ':paid_amount' => (float)($data['paidAmount'] ?? 0), ':due_amount' => (float)($data['dueAmount'] ?? 0), ':payment_method' => $data['paymentMethod'] ?? 'Cash', ':payment_date' => $data['date'] ?: null, ':note' => $data['note'] ?? '']);
  sendJson(['success' => true, 'id' => $data['id']]);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
  $data = readJsonBody();
  $statement = $pdo->prepare('DELETE FROM fee_records WHERE id = :id');
  $statement->execute([':id' => $data['id'] ?? '']);
  sendJson(['success' => true]);
}

sendJson(['success' => false, 'error' => 'Method not allowed'], 405);
