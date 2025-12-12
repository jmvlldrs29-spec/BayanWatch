<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

$full_name = $_POST['full_name'] ?? '';
$password  = $_POST['password'] ?? '';
$role      = $_POST['role'] ?? 'resident';

// Very simple validation
if (trim($full_name) === '' || trim($password) === '') {
    echo json_encode(['success' => false, 'message' => 'Name and password are required.']);
    exit;
}

// VERY SIMPLE: store password as plain text in password_hash column (Option A).
// In real life you MUST use password_hash().
$password_hash = $password;

// Check if user already exists with same name + role
$sqlCheck = "SELECT id FROM users WHERE full_name = ? AND role = ? LIMIT 1";
$stmt = $conn->prepare($sqlCheck);
$stmt->bind_param('ss', $full_name, $role);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'User already exists.']);
    $stmt->close();
    exit;
}
$stmt->close();

// Insert new user
$sqlInsert = "INSERT INTO users (full_name, password_hash, role) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sqlInsert);
$stmt->bind_param('sss', $full_name, $password_hash, $role);

if ($stmt->execute()) {
    $user_id = $stmt->insert_id;
    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $user_id,
            'full_name' => $full_name,
            'role' => $role
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to register user.']);
}

$stmt->close();
$conn->close();