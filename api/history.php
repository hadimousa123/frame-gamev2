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
   GET HISTORY
   ================================ */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $stmt = $conn->prepare(
        "SELECT
            media_items.frontend_id,
            media_items.title,
            media_items.type,
            media_items.release_year,
            media_items.image_path,

            history.logged_at,

            ratings.rating

         FROM history

         JOIN media_items
            ON history.media_id = media_items.id

         LEFT JOIN ratings
            ON ratings.user_id = history.user_id
            AND ratings.media_id = history.media_id

         WHERE history.user_id = ?

         ORDER BY history.logged_at DESC"
    );

    $stmt->bind_param("i", $user_id);

    $stmt->execute();

    $result = $stmt->get_result();

    $items = [];

    while ($row = $result->fetch_assoc()) {

        $items[] = [
            "id" => $row["frontend_id"],
            "title" => $row["title"],
            "type" => $row["type"],
            "release_year" => (int)$row["release_year"],
            "image" => $row["image_path"],

            "rating" =>
                $row["rating"] !== null
                    ? (int)$row["rating"]
                    : null,

            "logged_at" => $row["logged_at"]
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
   ADD / UPDATE HISTORY ENTRY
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


    /*
       history has UNIQUE(user_id, media_id).

       First log:
       -> INSERT

       Logging the same item again:
       -> update logged_at
    */

    $stmt = $conn->prepare(
        "INSERT INTO history
            (user_id, media_id, logged_at)

         VALUES
            (?, ?, CURRENT_TIMESTAMP)

         ON DUPLICATE KEY UPDATE
            logged_at = CURRENT_TIMESTAMP"
    );

    $stmt->bind_param(
        "ii",
        $user_id,
        $media_id
    );

    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" => "Added to history"
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* ================================
   REMOVE / CLEAR HISTORY
   ================================ */

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    $data = json_decode(file_get_contents("php://input"), true);
    $frontend_id = trim($data["media_id"] ?? "");

    if ($frontend_id !== "") {
        $media_id = getMediaId($conn, $frontend_id);

        if ($media_id === null) {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Media item not found"]);
            exit;
        }

        $stmt = $conn->prepare("DELETE FROM history WHERE user_id = ? AND media_id = ?");
        $stmt->bind_param("ii", $user_id, $media_id);
    } else {
        $stmt = $conn->prepare("DELETE FROM history WHERE user_id = ?");
        $stmt->bind_param("i", $user_id);
    }

    $stmt->execute();
    echo json_encode(["success" => true, "message" => $frontend_id !== "" ? "History entry removed" : "History cleared"]);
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
