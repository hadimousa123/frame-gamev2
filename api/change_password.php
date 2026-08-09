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

$current_password = $data["current_password"] ?? "";
$new_password = $data["new_password"] ?? "";

if ($current_password === "" || $new_password === "") {
    echo json_encode([
        "success" => false,
        "message" => "All password fields are required"
    ]);

    exit;
}

if (strlen($new_password) < 6) {
    echo json_encode([
        "success" => false,
        "message" => "New password must be at least 6 characters"
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$stmt = $conn->prepare(
    "SELECT password_hash
     FROM users
     WHERE id = ?
     LIMIT 1"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);

    exit;
}

$user = $result->fetch_assoc();

if (!password_verify($current_password, $user["password_hash"])) {
    echo json_encode([
        "success" => false,
        "message" => "Current password is incorrect"
    ]);

    exit;
}

$new_hash = password_hash($new_password, PASSWORD_DEFAULT);

$update = $conn->prepare(
    "UPDATE users
     SET password_hash = ?
     WHERE id = ?"
);

$update->bind_param("si", $new_hash, $user_id);

if (!$update->execute()) {
    echo json_encode([
        "success" => false,
        "message" => "Failed to change password"
    ]);

    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Password changed successfully"
]);

$update->close();
$stmt->close();
$conn->close();

?>