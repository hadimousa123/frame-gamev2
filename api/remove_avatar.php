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

$user_id = (int)$_SESSION["user_id"];

$select_stmt = $conn->prepare(
    "SELECT avatar
     FROM users
     WHERE id = ?
     LIMIT 1"
);

$select_stmt->bind_param("i", $user_id);
$select_stmt->execute();
$result = $select_stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);

    $select_stmt->close();
    $conn->close();
    exit;
}

$user = $result->fetch_assoc();
$old_avatar = $user["avatar"];
$select_stmt->close();

if ($old_avatar === null || trim($old_avatar) === "") {
    echo json_encode([
        "success" => true,
        "message" => "Profile image already removed",
        "avatar" => null
    ]);

    $conn->close();
    exit;
}

$update_stmt = $conn->prepare(
    "UPDATE users
     SET avatar = NULL
     WHERE id = ?"
);

$update_stmt->bind_param("i", $user_id);

if (!$update_stmt->execute()) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to remove profile image"
    ]);

    $update_stmt->close();
    $conn->close();
    exit;
}

$update_stmt->close();

if (str_starts_with($old_avatar, "uploads/avatars/")) {
    $uploads_directory = realpath(__DIR__ . "/../uploads/avatars");
    $old_file = realpath(__DIR__ . "/../" . $old_avatar);

    if (
        $uploads_directory !== false &&
        $old_file !== false &&
        str_starts_with(
            $old_file,
            $uploads_directory . DIRECTORY_SEPARATOR
        ) &&
        is_file($old_file)
    ) {
        unlink($old_file);
    }
}

echo json_encode([
    "success" => true,
    "message" => "Profile image removed successfully",
    "avatar" => null
]);

$conn->close();

?>
