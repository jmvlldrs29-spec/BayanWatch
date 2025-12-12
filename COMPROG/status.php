<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

$complaint_id = $_POST['complaint_id'] ?? '';
$status       = $_POST['status'] ?? '';

$allowed = ['Pending', 'In Progress', 'Resolved'];

if (!$complaint_id || !in_array($status, $allowed, true)) {
    echo json_encode(['success' => false, 'message' => 'Invalid complaint_id or status.']);
    exit;
}

$sql = "UPDATE complaints SET status = ? WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param('si', $status, $complaint_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to update status.']);
}

$stmt->close();
$conn->close();