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

if ($_SERVER["REQUEST_METHOD"] !== "DELETE") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}

$data = json_decode(
    file_get_contents("php://input"),
    true
);

$password = $data["password"] ?? "";

if ($password === "") {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Password is required"
    ]);

    exit;
}

$user_id = (int)$_SESSION["user_id"];


/* Get current user */

$stmt = $conn->prepare(
    "SELECT password_hash, avatar
     FROM users
     WHERE id = ?
     LIMIT 1"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);

    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);

    $stmt->close();
    $conn->close();

    exit;
}

$user = $result->fetch_assoc();

$stmt->close();


/* Verify password */

if (!password_verify($password, $user["password_hash"])) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Incorrect password"
    ]);

    $conn->close();

    exit;
}


/* Delete account */

$conn->begin_transaction();

try {

    $delete_stmt = $conn->prepare(
        "DELETE FROM users
         WHERE id = ?"
    );

    $delete_stmt->bind_param(
        "i",
        $user_id
    );

    if (!$delete_stmt->execute()) {
        throw new Exception(
            "Failed to delete account"
        );
    }

    $delete_stmt->close();

    $conn->commit();


    /* Delete uploaded avatar file */

    $avatar = $user["avatar"];

    if (
        $avatar &&
        str_starts_with(
            $avatar,
            "uploads/avatars/"
        )
    ) {
        $avatar_path =
            dirname(__DIR__) . "/" . $avatar;

        if (is_file($avatar_path)) {
            unlink($avatar_path);
        }
    }


    /* Destroy PHP session */

    $_SESSION = [];

    if (ini_get("session.use_cookies")) {

        $params =
            session_get_cookie_params();

        setcookie(
            session_name(),
            "",
            time() - 42000,
            $params["path"],
            $params["domain"],
            $params["secure"],
            $params["httponly"]
        );
    }

    session_destroy();


    echo json_encode([
        "success" => true,
        "message" =>
            "Account deleted successfully"
    ]);

} catch (Throwable $e) {

    $conn->rollback();

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" =>
            "Unable to delete account"
    ]);
}

$conn->close();