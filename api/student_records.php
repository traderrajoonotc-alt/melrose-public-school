<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $rows = $pdo->query('SELECT * FROM student_records ORDER BY created_at DESC')->fetchAll();
  sendJson(['success' => true, 'data' => $rows]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $data = readJsonBody();
  if (empty($data['name']) || empty($data['roll'])) sendJson(['success' => false, 'error' => 'Name and roll number are required'], 422);

  $sql = 'INSERT INTO student_records (id,name,roll,father,class_name,present_days,absent_days,total_days,fee_monthly,fee_paid,performance)
          VALUES (:id,:name,:roll,:father,:class_name,:present,:absent,:total,:fee_monthly,:fee_paid,:performance)
          ON DUPLICATE KEY UPDATE name=:name2,roll=:roll2,father=:father2,class_name=:class_name2,present_days=:present2,absent_days=:absent2,total_days=:total2,fee_monthly=:fee_monthly2,fee_paid=:fee_paid2,performance=:performance2';
  $statement = $pdo->prepare($sql);
  $statement->execute([
    ':id' => $data['id'], ':name' => $data['name'], ':roll' => $data['roll'], ':father' => $data['father'] ?? '',
    ':class_name' => $data['className'] ?? '', ':present' => (int)($data['present'] ?? 0), ':absent' => (int)($data['absent'] ?? 0),
    ':total' => (int)($data['totalDays'] ?? 0), ':fee_monthly' => (float)($data['feeMonthly'] ?? 0),
    ':fee_paid' => (float)($data['feePaid'] ?? 0), ':performance' => $data['performance'] ?? '',
    ':name2' => $data['name'], ':roll2' => $data['roll'], ':father2' => $data['father'] ?? '', ':class_name2' => $data['className'] ?? '',
    ':present2' => (int)($data['present'] ?? 0), ':absent2' => (int)($data['absent'] ?? 0), ':total2' => (int)($data['totalDays'] ?? 0),
    ':fee_monthly2' => (float)($data['feeMonthly'] ?? 0), ':fee_paid2' => (float)($data['feePaid'] ?? 0), ':performance2' => $data['performance'] ?? ''
  ]);
  sendJson(['success' => true, 'id' => $data['id']]);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
  $data = readJsonBody();
  $statement = $pdo->prepare('DELETE FROM student_records WHERE id = :id');
  $statement->execute([':id' => $data['id'] ?? '']);
  sendJson(['success' => true]);
}

sendJson(['success' => false, 'error' => 'Method not allowed'], 405);
