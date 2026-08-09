<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/database.php";


function getMediaId($conn, $frontend_id)
{
    $stmt = $conn->prepare(
        "SELECT id
         FROM media_items
         WHERE frontend_id = ?
         LIMIT 1"
    );

    $stmt->bind_param("s", $frontend_id);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        $stmt->close();
        return null;
    }

    $row = $result->fetch_assoc();
    $stmt->close();

    return (int)$row["id"];
}


/* =====================================
   GET REVIEWS FOR ONE MOVIE / GAME
   ===================================== */

if ($_SERVER["REQUEST_METHOD"] === "GET" && isset($_GET["id"])) {

    $frontend_id = trim($_GET["id"]);

    $media_id = getMediaId($conn, $frontend_id);

    if ($media_id === null) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Media item not found"
        ]);

        exit;
    }

    $current_user_id = $_SESSION["user_id"] ?? 0;

    $stmt = $conn->prepare(
        "SELECT
            reviews.id,
            reviews.user_id,
            reviews.review_text,
            reviews.created_at,
            reviews.updated_at,

            users.full_name,
            users.username,
            users.avatar,

            ratings.rating

         FROM reviews

         JOIN users
            ON reviews.user_id = users.id

         LEFT JOIN ratings
            ON ratings.user_id = reviews.user_id
            AND ratings.media_id = reviews.media_id

         WHERE reviews.media_id = ?

         ORDER BY reviews.created_at DESC"
    );

    $stmt->bind_param("i", $media_id);
    $stmt->execute();

    $result = $stmt->get_result();

    $reviews = [];

    while ($row = $result->fetch_assoc()) {

        $reviews[] = [
            "id" => (int)$row["id"],
            "user_id" => (int)$row["user_id"],
            "full_name" => $row["full_name"],
            "username" => $row["username"],
            "avatar" => $row["avatar"],
            "review_text" => $row["review_text"],

            "rating" =>
                $row["rating"] !== null
                    ? (int)$row["rating"]
                    : null,

            "created_at" => $row["created_at"],
            "updated_at" => $row["updated_at"],

            "is_mine" =>
                $current_user_id !== 0 &&
                (int)$row["user_id"] === (int)$current_user_id
        ];
    }

    echo json_encode([
        "success" => true,
        "reviews" => $reviews
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =====================================
   GET CURRENT USER'S ALL REVIEWS
   ===================================== */

if (
    $_SERVER["REQUEST_METHOD"] === "GET" &&
    isset($_GET["mine"])
) {

    if (!isset($_SESSION["user_id"])) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Unauthorized"
        ]);

        exit;
    }

    $user_id = $_SESSION["user_id"];

    $stmt = $conn->prepare(
        "SELECT
            reviews.id,
            reviews.review_text,
            reviews.created_at,
            reviews.updated_at,

            media_items.frontend_id,
            media_items.title,
            media_items.type,
            media_items.release_year,
            media_items.image_path,

            ratings.rating

         FROM reviews

         JOIN media_items
            ON reviews.media_id = media_items.id

         LEFT JOIN ratings
            ON ratings.user_id = reviews.user_id
            AND ratings.media_id = reviews.media_id

         WHERE reviews.user_id = ?

         ORDER BY reviews.created_at DESC"
    );

    $stmt->bind_param("i", $user_id);
    $stmt->execute();

    $result = $stmt->get_result();

    $reviews = [];

    while ($row = $result->fetch_assoc()) {

        $reviews[] = [
            "id" => (int)$row["id"],
            "media_id" => $row["frontend_id"],
            "title" => $row["title"],
            "type" => $row["type"],
            "release_year" => (int)$row["release_year"],
            "image" => $row["image_path"],

            "rating" =>
                $row["rating"] !== null
                    ? (int)$row["rating"]
                    : null,

            "review_text" => $row["review_text"],
            "created_at" => $row["created_at"],
            "updated_at" => $row["updated_at"]
        ];
    }

    echo json_encode([
        "success" => true,
        "reviews" => $reviews
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =====================================
   CREATE OR UPDATE REVIEW
   ===================================== */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    if (!isset($_SESSION["user_id"])) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Unauthorized"
        ]);

        exit;
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $frontend_id = trim($data["media_id"] ?? "");
    $review_text = trim($data["review_text"] ?? "");

    if ($frontend_id === "" || $review_text === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Review cannot be empty"
        ]);

        exit;
    }

    if (strlen($review_text) > 2000) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Review must not exceed 2000 characters"
        ]);

        exit;
    }

    $media_id = getMediaId($conn, $frontend_id);

    if ($media_id === null) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Media item not found"
        ]);

        exit;
    }

    $user_id = $_SESSION["user_id"];


    /* Check existing review */

    $check = $conn->prepare(
        "SELECT id
         FROM reviews
         WHERE user_id = ?
         AND media_id = ?
         LIMIT 1"
    );

    $check->bind_param("ii", $user_id, $media_id);
    $check->execute();

    $result = $check->get_result();


    if ($result->num_rows > 0) {

        /* Update existing review */

        $stmt = $conn->prepare(
            "UPDATE reviews
             SET review_text = ?
             WHERE user_id = ?
             AND media_id = ?"
        );

        $stmt->bind_param(
            "sii",
            $review_text,
            $user_id,
            $media_id
        );

        $stmt->execute();

        $action = "updated";
        $message = "Review updated successfully";

    } else {

        /* Create new review */

        $stmt = $conn->prepare(
            "INSERT INTO reviews
             (user_id, media_id, review_text)
             VALUES (?, ?, ?)"
        );

        $stmt->bind_param(
            "iis",
            $user_id,
            $media_id,
            $review_text
        );

        $stmt->execute();

        $action = "created";
        $message = "Review added successfully";
    }


    echo json_encode([
        "success" => true,
        "message" => $message,
        "action" => $action,
        "review_text" => $review_text
    ]);

    $stmt->close();
    $check->close();
    $conn->close();

    exit;
}


/* =====================================
   DELETE REVIEW
   ===================================== */

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    if (!isset($_SESSION["user_id"])) {
        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Unauthorized"
        ]);

        exit;
    }

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $frontend_id = trim($data["media_id"] ?? "");

    if ($frontend_id === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Media id is required"
        ]);

        exit;
    }

    $media_id = getMediaId($conn, $frontend_id);

    if ($media_id === null) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Media item not found"
        ]);

        exit;
    }

    $user_id = $_SESSION["user_id"];

    $stmt = $conn->prepare(
        "DELETE FROM reviews
         WHERE user_id = ?
         AND media_id = ?"
    );

    $stmt->bind_param("ii", $user_id, $media_id);
    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" => "Review deleted successfully"
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


http_response_code(405);

echo json_encode([
    "success" => false,
    "message" => "Method not allowed"
]);

?>