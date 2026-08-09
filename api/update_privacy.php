<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/database.php";

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Unauthorized"
    ]);

    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$profile_visibility = $data["profile_visibility"] ?? "";
$list_visibility = $data["list_visibility"] ?? "";
$friend_request_permission = $data["friend_request_permission"] ?? "";

$allowed_visibility = [
    "public",
    "friends",
    "private"
];

$allowed_friend_permissions = [
    "everyone",
    "friends_of_friends",
    "none"
];

if (!in_array($profile_visibility, $allowed_visibility, true)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid profile visibility"
    ]);

    exit;
}

if (!in_array($list_visibility, $allowed_visibility, true)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid list visibility"
    ]);

    exit;
}

if (!in_array(
    $friend_request_permission,
    $allowed_friend_permissions,
    true
)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid friend request permission"
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$stmt = $conn->prepare(
    "UPDATE users
     SET profile_visibility = ?,
         list_visibility = ?,
         friend_request_permission = ?
     WHERE id = ?"
);

$stmt->bind_param(
    "sssi",
    $profile_visibility,
    $list_visibility,
    $friend_request_permission,
    $user_id
);

if (!$stmt->execute()) {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update privacy settings"
    ]);

    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Privacy settings updated successfully",
    "privacy" => [
        "profile_visibility" => $profile_visibility,
        "list_visibility" => $list_visibility,
        "friend_request_permission" => $friend_request_permission
    ]
]);

$stmt->close();
$conn->close();

?>