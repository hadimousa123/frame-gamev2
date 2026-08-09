<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/database.php";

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
$password = $data["password"] ?? "";

if (
    $full_name === "" ||
    $username === "" ||
    $email === "" ||
    $password === ""
) {
    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);

    exit;
}

if (strlen($password) < 6) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Password must be at least 6 characters"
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

$check = $conn->prepare(
    "SELECT id FROM users WHERE email = ? OR username = ?"
);

$check->bind_param("ss", $email, $username);

$check->execute();

$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode([
        "success" => false,
        "message" => "Email or username already exists"
    ]);

    exit;
}

$password_hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare(
    "INSERT INTO users (full_name, username, email, password_hash)
     VALUES (?, ?, ?, ?)"
);

$stmt->bind_param(
    "ssss",
    $full_name,
    $username,
    $email,
    $password_hash
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Account created successfully"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to create account"
    ]);
}

$stmt->close();
$check->close();
$conn->close();

?>
