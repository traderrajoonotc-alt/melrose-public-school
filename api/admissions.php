<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $rows = $pdo->query('SELECT * FROM admissions ORDER BY created_at DESC')->fetchAll();
  sendJson(['success' => true, 'data' => $rows]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $data = readJsonBody();
  if (empty($data['name']) || empty($data['phone'])) sendJson(['success' => false, 'error' => 'Name and phone are required'], 422);
  $statement = $pdo->prepare('INSERT INTO admissions (id,name,father,class_name,dob,phone,address,admission_fee,paid_fee,admission_date,status) VALUES (:id,:name,:father,:class_name,:dob,:phone,:address,:admission_fee,:paid_fee,:admission_date,:status)');
  $statement->execute([':id' => $data['id'], ':name' => $data['name'], ':father' => $data['father'] ?? '', ':class_name' => $data['className'] ?? '', ':dob' => $data['dob'] ?: null, ':phone' => $data['phone'], ':address' => $data['address'] ?? '', ':admission_fee' => (float)($data['admissionFee'] ?? 0), ':paid_fee' => (float)($data['paidFee'] ?? 0), ':admission_date' => $data['date'] ?: null, ':status' => $data['status'] ?? 'Pending']);
  sendJson(['success' => true, 'id' => $data['id']]);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
  $data = readJsonBody();
  $statement = $pdo->prepare('DELETE FROM admissions WHERE id = :id');
  $statement->execute([':id' => $data['id'] ?? '']);
  sendJson(['success' => true]);
}

sendJson(['success' => false, 'error' => 'Method not allowed'], 405);
