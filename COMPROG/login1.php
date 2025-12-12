<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

$full_name = $_POST['full_name'] ?? '';
$password  = $_POST['password'] ?? '';

if (trim($full_name) === '' || trim($password) === '') {
    echo json_encode(['success' => false, 'message' => 'Name and password required.']);
    exit;
}

// Option A: compare plain text password with password_hash column
$sql = "SELECT id, full_name, password_hash, role FROM users WHERE full_name = ? LIMIT 1";
$stmt = $conn->prepare($sql);
$stmt->bind_param('s', $full_name);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    if ($row['password_hash'] === $password) {
        echo json_encode([
            'success' => true,
            'user' => [
                'id' => (int)$row['id'],
                'full_name' => $row['full_name'],
                'role' => $row['role']
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Incorrect password.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'User not found.']);
}

$stmt->close();
$conn->close();