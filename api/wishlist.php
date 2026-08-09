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


/* ================================
   GET WISHLIST
   ================================ */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    /* Check one item */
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
             FROM wishlist
             WHERE user_id = ?
             AND media_id = ?
             LIMIT 1"
        );

        $stmt->bind_param("ii", $user_id, $media_id);
        $stmt->execute();

        $result = $stmt->get_result();

        echo json_encode([
            "success" => true,
            "saved" => $result->num_rows > 0
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    /* Get all wishlist items */
    $stmt = $conn->prepare(
        "SELECT
            media_items.frontend_id,
            media_items.type,
            media_items.title,
            media_items.release_year,
            media_items.genre,
            media_items.community_rating,
            media_items.image_path,
            wishlist.added_at

         FROM wishlist

         JOIN media_items
            ON wishlist.media_id = media_items.id

         WHERE wishlist.user_id = ?

         ORDER BY wishlist.added_at DESC"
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
            "added_at" => $row["added_at"]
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


/* ================================
   ADD TO WISHLIST
   ================================ */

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


    /* Already saved? */

    $check = $conn->prepare(
        "SELECT id
         FROM wishlist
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
            "message" => "Already saved",
            "saved" => true
        ]);

        $check->close();
        $conn->close();

        exit;
    }


    $stmt = $conn->prepare(
        "INSERT INTO wishlist (user_id, media_id)
         VALUES (?, ?)"
    );

    $stmt->bind_param("ii", $user_id, $media_id);
    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" => "Added to wishlist",
        "saved" => true
    ]);

    $stmt->close();
    $check->close();
    $conn->close();

    exit;
}


/* ================================
   REMOVE FROM WISHLIST
   ================================ */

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
        "DELETE FROM wishlist
         WHERE user_id = ?
         AND media_id = ?"
    );

    $stmt->bind_param("ii", $user_id, $media_id);
    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" => "Removed from wishlist",
        "saved" => false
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