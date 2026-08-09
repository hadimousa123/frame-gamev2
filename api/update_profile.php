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

$bio = trim($data["bio"] ?? "");

if (strlen($bio) > 500) {
    echo json_encode([
        "success" => false,
        "message" => "Bio must not exceed 500 characters"
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$stmt = $conn->prepare(
    "UPDATE users
     SET bio = ?
     WHERE id = ?"
);

$stmt->bind_param("si", $bio, $user_id);

if (!$stmt->execute()) {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update profile"
    ]);

    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Profile updated successfully",
    "bio" => $bio
]);

$stmt->close();
$conn->close();

?>