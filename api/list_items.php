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


/* Find media database ID */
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


/* Check that this List belongs to the logged-in user */
function ownsList($conn, $list_id, $user_id)
{
    $stmt = $conn->prepare(
        "SELECT id
         FROM lists
         WHERE id = ?
         AND user_id = ?
         LIMIT 1"
    );

    $stmt->bind_param("ii", $list_id, $user_id);
    $stmt->execute();

    $result = $stmt->get_result();

    $exists = $result->num_rows > 0;

    $stmt->close();

    return $exists;
}


/* =====================================
   GET ITEMS INSIDE ONE LIST
   ===================================== */

if (
    $_SERVER["REQUEST_METHOD"] === "GET" &&
    isset($_GET["list_id"])
) {

    $list_id = (int)$_GET["list_id"];

    if ($list_id <= 0 || !ownsList($conn, $list_id, $user_id)) {

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "List not found"
        ]);

        exit;
    }

    $stmt = $conn->prepare(
        "SELECT
            media_items.frontend_id,
            media_items.type,
            media_items.title,
            media_items.release_year,
            media_items.genre,
            media_items.community_rating,
            media_items.image_path,
            list_items.added_at

         FROM list_items

         JOIN media_items
            ON list_items.media_id = media_items.id

         WHERE list_items.list_id = ?

         ORDER BY list_items.added_at DESC"
    );

    $stmt->bind_param("i", $list_id);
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
        "list_id" => $list_id,
        "items" => $items
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =====================================
   GET LISTS + WHETHER MEDIA IS IN EACH
   ===================================== */

if (
    $_SERVER["REQUEST_METHOD"] === "GET" &&
    isset($_GET["media_id"])
) {

    $frontend_id = trim($_GET["media_id"]);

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
        "SELECT
            lists.id,
            lists.name,
            lists.description,

            CASE
                WHEN list_items.id IS NULL THEN 0
                ELSE 1
            END AS contains_media

         FROM lists

         LEFT JOIN list_items
            ON list_items.list_id = lists.id
            AND list_items.media_id = ?

         WHERE lists.user_id = ?

         ORDER BY lists.updated_at DESC"
    );

    $stmt->bind_param("ii", $media_id, $user_id);
    $stmt->execute();

    $result = $stmt->get_result();

    $lists = [];

    while ($row = $result->fetch_assoc()) {

        $lists[] = [
            "id" => (int)$row["id"],
            "name" => $row["name"],
            "description" => $row["description"],
            "contains_media" => (bool)$row["contains_media"]
        ];
    }

    echo json_encode([
        "success" => true,
        "lists" => $lists
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =====================================
   ADD MEDIA TO LIST
   ===================================== */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $list_id = (int)($data["list_id"] ?? 0);
    $frontend_id = trim($data["media_id"] ?? "");

    if ($list_id <= 0 || $frontend_id === "") {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "List id and media id are required"
        ]);

        exit;
    }

    if (!ownsList($conn, $list_id, $user_id)) {

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "List not found"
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
         FROM list_items
         WHERE list_id = ?
         AND media_id = ?
         LIMIT 1"
    );

    $check->bind_param("ii", $list_id, $media_id);
    $check->execute();

    if ($check->get_result()->num_rows > 0) {

        echo json_encode([
            "success" => true,
            "message" => "Already in list",
            "added" => true
        ]);

        $check->close();
        $conn->close();

        exit;
    }

    $stmt = $conn->prepare(
        "INSERT INTO list_items
            (list_id, media_id)

         VALUES
            (?, ?)"
    );

    $stmt->bind_param("ii", $list_id, $media_id);
    $stmt->execute();

    echo json_encode([
        "success" => true,
        "message" => "Added to list successfully",
        "added" => true
    ]);

    $stmt->close();
    $check->close();
    $conn->close();

    exit;
}


/* =====================================
   REMOVE MEDIA FROM LIST
   ===================================== */

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $list_id = (int)($data["list_id"] ?? 0);
    $frontend_id = trim($data["media_id"] ?? "");

    if ($list_id <= 0 || $frontend_id === "") {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "List id and media id are required"
        ]);

        exit;
    }

    if (!ownsList($conn, $list_id, $user_id)) {

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "List not found"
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
        "DELETE FROM list_items
         WHERE list_id = ?
         AND media_id = ?"
    );

    $stmt->bind_param("ii", $list_id, $media_id);
    $stmt->execute();

    echo json_encode([
        "success" => true,
        "message" => "Removed from list",
        "added" => false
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