<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/db.php';

$user_id = $_POST['user_id'] ?? '';
$author_name = $_POST['author_name'] ?? '';
$location = $_POST['location'] ?? '';
$category = $_POST['category'] ?? '';
$text = $_POST['text'] ?? '';
$status = "Pending";

if (!$user_id || !$author_name || !$location || !$category || !$text) {
    echo json_encode(["success" => false, "message" => "Missing fields"]);
    exit;
}

/* FILE UPLOAD */
$media_path = null;
$media_type = null;

if (!empty($_FILES['media']['name'])) {
    $file = $_FILES['media'];
    $ext = pathinfo($file['name'], PATHINFO_EXTENSION);

    $media_type = str_contains($file['type'], 'audio') ? 'audio' :
                  (str_contains($file['type'], 'video') ? 'video' : null);

    $filename = time() . "_" . rand(1000,9999) . "." . $ext;
    $target = __DIR__ . "/../uploads/" . $filename;

    if (move_uploaded_file($file['tmp_name'], $target)) {
        $media_path = $filename;
    }
}

$sql = "INSERT INTO complaints 
(user_id, author_name, location, category, status, text, media_path, media_type)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param(
    "isssssss",
    $user_id,
    $author_name,
    $location,
    $category,
    $status,
    $text,
    $media_path,
    $media_type
);

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    echo json_encode(["success" => false, "message" => $conn->error]);
}

$stmt->close();
$conn->close();