<?php
header("Content-Type: application/json");
require_once _DIR_ . '/../config/db.php';

$sql = "SELECT id, user_id, text, category, location, media_path, media_type, status, created_at, likes
        FROM complaints
        ORDER BY created_at DESC";

$result = $conn->query($sql);

$complaints = [];

while ($row = $result->fetch_assoc()) {

    // Build media URL if exists
    $mediaUrl = null;
    if (!empty($row['media_path'])) {
        $mediaUrl = "/bayanwatch1/uploads/" . $row['media_path'];
    }

    $complaints[] = [
        "id"        => (int)$row["id"],
        "user_id"   => (int)$row["user_id"],
        "author"    => "User " . $row["user_id"],  // adjust later if you want names
        "initials"  => "U" . $row["user_id"],
        "text"      => $row["text"],
        "category"  => $row["category"],
        "location"  => $row["location"],
        "status"    => $row["status"],
        "timeAgo"   => $row["created_at"],
        "mediaUrl"  => $mediaUrl,
        "mediaType" => $row["media_type"],
        "likes"     => (int)$row["likes"],
        "likedUsers" => []
    ];
}

echo json_encode($complaints);
$conn->close();