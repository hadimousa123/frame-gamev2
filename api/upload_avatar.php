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

if (!isset($_FILES["avatar"])) {
    echo json_encode([
        "success" => false,
        "message" => "No image selected"
    ]);

    exit;
}

$file = $_FILES["avatar"];

if ($file["error"] !== UPLOAD_ERR_OK) {
    echo json_encode([
        "success" => false,
        "message" => "Image upload failed"
    ]);

    exit;
}

$max_size = 2 * 1024 * 1024;

if ($file["size"] > $max_size) {
    echo json_encode([
        "success" => false,
        "message" => "Image must be smaller than 2 MB"
    ]);

    exit;
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file["tmp_name"]);

$allowed_types = [
    "image/jpeg" => "jpg",
    "image/png" => "png",
    "image/webp" => "webp"
];

if (!isset($allowed_types[$mime])) {
    echo json_encode([
        "success" => false,
        "message" => "Only JPG, PNG, and WEBP images are allowed"
    ]);

    exit;
}

$user_id = $_SESSION["user_id"];

$extension = $allowed_types[$mime];

$file_name =
    "avatar_" .
    $user_id .
    "_" .
    bin2hex(random_bytes(8)) .
    "." .
    $extension;

$upload_directory = "../uploads/avatars/";

if (!is_dir($upload_directory)) {
    mkdir($upload_directory, 0755, true);
}

$destination = $upload_directory . $file_name;

if (!move_uploaded_file($file["tmp_name"], $destination)) {
    echo json_encode([
        "success" => false,
        "message" => "Failed to save image"
    ]);

    exit;
}

$avatar_path = "uploads/avatars/" . $file_name;


/* Get old avatar */
$old_stmt = $conn->prepare(
    "SELECT avatar
     FROM users
     WHERE id = ?
     LIMIT 1"
);

$old_stmt->bind_param("i", $user_id);
$old_stmt->execute();

$old_result = $old_stmt->get_result();
$old_user = $old_result->fetch_assoc();

$old_avatar = $old_user["avatar"] ?? null;


/* Save new avatar */
$stmt = $conn->prepare(
    "UPDATE users
     SET avatar = ?
     WHERE id = ?"
);

$stmt->bind_param("si", $avatar_path, $user_id);

if (!$stmt->execute()) {

    if (file_exists($destination)) {
        unlink($destination);
    }

    echo json_encode([
        "success" => false,
        "message" => "Failed to update avatar"
    ]);

    exit;
}


/* Delete old uploaded avatar */
if (
    $old_avatar &&
    str_starts_with($old_avatar, "uploads/avatars/")
) {
    $old_file = "../" . $old_avatar;

    if (file_exists($old_file)) {
        unlink($old_file);
    }
}


echo json_encode([
    "success" => true,
    "message" => "Profile image updated successfully",
    "avatar" => $avatar_path
]);

$stmt->close();
$old_stmt->close();
$conn->close();

?>