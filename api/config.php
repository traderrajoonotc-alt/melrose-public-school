<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

$host = '127.0.0.1';
$dbName = 'melrose_school';
$user = 'root';
$password = '';

try {
  $pdo = new PDO("mysql:host=$host;dbname=$dbName;charset=utf8mb4", $user, $password, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);
} catch (PDOException $exception) {
  http_response_code(500);
  echo json_encode(['success' => false, 'error' => 'Database connection failed', 'detail' => $exception->getMessage()]);
  exit;
}

function readJsonBody() {
  $body = file_get_contents('php://input');
  return $body ? json_decode($body, true) : [];
}

function sendJson($data, $status = 200) {
  http_response_code($status);
  echo json_encode($data);
  exit;
}
