<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/database.php";

if (!isset($_SESSION["user_id"])) {
    echo json_encode([
        "success" => true,
        "logged_in" => false
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$stmt = $conn->prepare(
    "SELECT id, full_name, username, email
     FROM users
     WHERE id = ?
     LIMIT 1"
);

$stmt->bind_param("i", $user_id);

$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    session_unset();
    session_destroy();

    echo json_encode([
        "success" => true,
        "logged_in" => false
    ]);

    exit;
}

$user = $result->fetch_assoc();

echo json_encode([
    "success" => true,
    "logged_in" => true,
    "user" => [
        "id" => $user["id"],
        "full_name" => $user["full_name"],
        "username" => $user["username"],
        "email" => $user["email"]
    ]
]);

$stmt->close();
$conn->close();

?>