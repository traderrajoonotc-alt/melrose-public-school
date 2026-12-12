<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $results = $pdo->query('SELECT * FROM results ORDER BY created_at DESC')->fetchAll();
  foreach ($results as &$result) {
    $statement = $pdo->prepare('SELECT subject_name,mid_obtained,final_obtained,mid_total,final_total FROM result_subjects WHERE result_id = :id');
    $statement->execute([':id' => $result['id']]);
    $result['subjects'] = $statement->fetchAll();
  }
  sendJson(['success' => true, 'data' => $results]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $data = readJsonBody();
  if (empty($data['name']) || empty($data['roll'])) sendJson(['success' => false, 'error' => 'Name and roll number are required'], 422);

  $consolidated = $data['consolidated'] ?? [];
  $pdo->beginTransaction();
  try {
    $statement = $pdo->prepare('INSERT INTO results (id,name,roll,father,class_name,session,term,obtained,total,percentage,grade,remarks,attendance,present_days,absent_days,total_days,learning_obtained,learning_total,yearly_attendance_obtained,yearly_attendance_total,activities_obtained,activities_total) VALUES (:id,:name,:roll,:father,:class_name,:session,:term,:obtained,:total,:percentage,:grade,:remarks,:attendance,:present_days,:absent_days,:total_days,:learning_obtained,:learning_total,:year_att_obtained,:year_att_total,:activities_obtained,:activities_total)');
    $statement->execute([
      ':id' => $data['id'], ':name' => $data['name'], ':roll' => $data['roll'], ':father' => $data['father'] ?? '', ':class_name' => $data['className'] ?? '', ':session' => $data['session'] ?? '', ':term' => $data['term'] ?? '', ':obtained' => (float)($data['obtained'] ?? 0), ':total' => (float)($data['total'] ?? 0), ':percentage' => (float)($data['percentage'] ?? 0), ':grade' => $data['grade'] ?? '', ':remarks' => $data['remarks'] ?? '', ':attendance' => $data['attendance'] ?? '0%', ':present_days' => (int)($data['presentDays'] ?? 0), ':absent_days' => (int)($data['absentDays'] ?? 0), ':total_days' => (int)($data['totalDays'] ?? 0), ':learning_obtained' => (float)($consolidated['learning']['obtained'] ?? 0), ':learning_total' => (float)($consolidated['learning']['total'] ?? 300), ':year_att_obtained' => (float)($consolidated['attendance']['obtained'] ?? 0), ':year_att_total' => (float)($consolidated['attendance']['total'] ?? 138), ':activities_obtained' => (float)($consolidated['activities']['obtained'] ?? 0), ':activities_total' => (float)($consolidated['activities']['total'] ?? 300)
    ]);

    $subjectStatement = $pdo->prepare('INSERT INTO result_subjects (result_id,subject_name,mid_obtained,final_obtained,mid_total,final_total) VALUES (:result_id,:subject_name,:mid_obtained,:final_obtained,:mid_total,:final_total)');
    foreach ($data['subjects'] ?? [] as $subject) {
      $subjectStatement->execute([':result_id' => $data['id'], ':subject_name' => $subject['name'], ':mid_obtained' => (float)($subject['mid'] ?? 0), ':final_obtained' => (float)($subject['final'] ?? 0), ':mid_total' => (float)($subject['midTotal'] ?? 100), ':final_total' => (float)($subject['finalTotal'] ?? 100)]);
    }
    $pdo->commit();
    sendJson(['success' => true, 'id' => $data['id']]);
  } catch (Throwable $exception) {
    $pdo->rollBack();
    sendJson(['success' => false, 'error' => $exception->getMessage()], 500);
  }
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
  $data = readJsonBody();
  $statement = $pdo->prepare('DELETE FROM results WHERE id = :id');
  $statement->execute([':id' => $data['id'] ?? '']);
  sendJson(['success' => true]);
}

sendJson(['success' => false, 'error' => 'Method not allowed'], 405);
