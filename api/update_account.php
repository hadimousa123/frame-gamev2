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

$full_name = trim($data["full_name"] ?? "");
$username = trim($data["username"] ?? "");
$email = trim($data["email"] ?? "");

if ($full_name === "" || $username === "" || $email === "") {
    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);

    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email address"
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$check = $conn->prepare(
    "SELECT id
     FROM users
     WHERE (username = ? OR email = ?)
     AND id <> ?"
);

$check->bind_param("ssi", $username, $email, $user_id);

$check->execute();

$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "Username or email already exists"
    ]);

    exit;
}

$stmt = $conn->prepare(
    "UPDATE users
     SET full_name = ?, username = ?, email = ?
     WHERE id = ?"
);

$stmt->bind_param(
    "sssi",
    $full_name,
    $username,
    $email,
    $user_id
);

if (!$stmt->execute()) {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update account"
    ]);

    exit;
}

$_SESSION["username"] = $username;

echo json_encode([
    "success" => true,
    "message" => "Account updated successfully",
    "user" => [
        "id" => $user_id,
        "full_name" => $full_name,
        "username" => $username,
        "email" => $email
    ]
]);

$stmt->close();
$check->close();
$conn->close();

?>