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

$user_id = $_SESSION["user_id"];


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


/* GET LIKE STATE */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    if (isset($_GET["id"])) {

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

        $stmt = $conn->prepare(
            "SELECT id
             FROM likes
             WHERE user_id = ?
             AND media_id = ?
             LIMIT 1"
        );

        $stmt->bind_param("ii", $user_id, $media_id);

        $stmt->execute();

        $result = $stmt->get_result();

        echo json_encode([
            "success" => true,
            "liked" => $result->num_rows > 0
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    /* GET ALL LIKES */

    $stmt = $conn->prepare(
        "SELECT
            media_items.frontend_id,
            media_items.type,
            media_items.title,
            media_items.release_year,
            media_items.genre,
            media_items.community_rating,
            media_items.image_path,
            likes.liked_at

         FROM likes

         JOIN media_items
            ON likes.media_id = media_items.id

         WHERE likes.user_id = ?

         ORDER BY likes.liked_at DESC"
    );

    $stmt->bind_param("i", $user_id);

    $stmt->execute();

    $result = $stmt->get_result();

    $items = [];

    while ($row = $result->fetch_assoc()) {

        $items[] = [
            "id" => $row["frontend_id"],
            "type" => $row["type"],
            "title" => $row["title"],
            "release_year" => (int)$row["release_year"],
            "genre" => $row["genre"],
            "rating" => (float)$row["community_rating"],
            "image" => $row["image_path"],
            "liked_at" => $row["liked_at"]
        ];
    }

    echo json_encode([
        "success" => true,
        "items" => $items
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* ADD LIKE */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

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


    $check = $conn->prepare(
        "SELECT id
         FROM likes
         WHERE user_id = ?
         AND media_id = ?
         LIMIT 1"
    );

    $check->bind_param("ii", $user_id, $media_id);

    $check->execute();

    $result = $check->get_result();

    if ($result->num_rows > 0) {

        echo json_encode([
            "success" => true,
            "message" => "Already liked",
            "liked" => true
        ]);

        $check->close();
        $conn->close();

        exit;
    }


    $stmt = $conn->prepare(
        "INSERT INTO likes (user_id, media_id)
         VALUES (?, ?)"
    );

    $stmt->bind_param("ii", $user_id, $media_id);

    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" => "Liked successfully",
        "liked" => true
    ]);

    $stmt->close();
    $check->close();
    $conn->close();

    exit;
}


/* REMOVE LIKE */

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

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


    $stmt = $conn->prepare(
        "DELETE FROM likes
         WHERE user_id = ?
         AND media_id = ?"
    );

    $stmt->bind_param("ii", $user_id, $media_id);

    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" => "Like removed",
        "liked" => false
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