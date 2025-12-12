<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Get comments for one complaint
    $complaint_id = $_GET['complaint_id'] ?? '';
    if (!$complaint_id) {
        echo json_encode(['success' => false, 'message' => 'complaint_id is required.']);
        exit;
    }

    $sql = "SELECT id, complaint_id, user_id, author_name, comment_text, created_at
            FROM comments
            WHERE complaint_id = ?
            ORDER BY created_at ASC";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param('i', $complaint_id);
    $stmt->execute();
    $result = $stmt->get_result();

    $comments = [];
    while ($row = $result->fetch_assoc()) {
        $comments[] = $row;
    }

    echo json_encode(['success' => true, 'comments' => $comments]);
    $stmt->close();
    $conn->close();
    exit;
}

if ($method === 'POST') {
    // Add new comment
    $complaint_id = $_POST['complaint_id'] ?? '';
    $user_id      = $_POST['user_id'] ?? '';
    $author_name  = $_POST['author_name'] ?? '';
    $comment_text = $_POST['comment_text'] ?? '';

    if (!$complaint_id || !$user_id || trim($author_name) === '' || trim($comment_text) === '') {
        echo json_encode(['success' => false, 'message' => 'Missing comment fields.']);
        exit;
    }

    $sql = "INSERT INTO comments (complaint_id, user_id, author_name, comment_text)
            VALUES (?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param('iiss', $complaint_id, $user_id, $author_name, $comment_text);

    if ($stmt->execute()) {
        $id = $stmt->insert_id;
        echo json_encode([
            'success' => true,
            'comment' => [
                'id' => $id,
                'complaint_id' => (int)$complaint_id,
                'user_id' => (int)$user_id,
                'author_name' => $author_name,
                'comment_text' => $comment_text,
                'created_at' => date('Y-m-d H:i:s')
            ]
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add comment.']);
    }

    $stmt->close();
    $conn->close();
    exit;
}

// If method is not GET or POST
echo json_encode(['success' => false, 'message' => 'Invalid request method.']);