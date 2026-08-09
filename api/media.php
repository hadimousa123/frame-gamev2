<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}

$type = trim($_GET["type"] ?? "");
$frontend_id = trim($_GET["id"] ?? "");


/* GET ONE MOVIE OR GAME */
if ($frontend_id !== "") {

    $stmt = $conn->prepare(
        "SELECT *
         FROM media_items
         WHERE frontend_id = ?
         LIMIT 1"
    );

    $stmt->bind_param("s", $frontend_id);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Media item not found"
        ]);

        exit;
    }

    $item = $result->fetch_assoc();

    echo json_encode([
        "success" => true,
        "media" => formatMedia($item)
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* GET ONLY MOVIES OR ONLY GAMES */
if ($type !== "") {

    if ($type !== "movie" && $type !== "game") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid media type"
        ]);

        exit;
    }

    $stmt = $conn->prepare(
        "SELECT *
         FROM media_items
         WHERE type = ?
         ORDER BY id"
    );

    $stmt->bind_param("s", $type);
    $stmt->execute();

    $result = $stmt->get_result();

} else {

    /* GET ALL MEDIA */
    $result = $conn->query(
        "SELECT *
         FROM media_items
         ORDER BY id"
    );
}


$media = [];

while ($row = $result->fetch_assoc()) {
    $media[] = formatMedia($row);
}


echo json_encode([
    "success" => true,
    "count" => count($media),
    "media" => $media
]);


if (isset($stmt)) {
    $stmt->close();
}

$conn->close();


function formatMedia($item)
{
    $platforms = [];

    if (!empty($item["platforms"])) {

        $parts = explode(",", $item["platforms"]);

        foreach ($parts as $platform) {
            $platform = trim($platform);

            if ($platform !== "") {
                $platforms[] = $platform;
            }
        }
    }

    return [
        "db_id" => (int)$item["id"],
        "id" => $item["frontend_id"],
        "type" => $item["type"],
        "title" => $item["title"],
        "release_year" => (int)$item["release_year"],
        "genre" => $item["genre"],
        "rating" => (float)$item["community_rating"],
        "description" => $item["description"],
        "image" => $item["image_path"],
        "language" => $item["language"],
        "runtime_minutes" =>
            $item["runtime_minutes"] !== null
                ? (int)$item["runtime_minutes"]
                : null,
        "director" => $item["director"],
        "platforms" => $platforms,
        "game_mode" => $item["game_mode"],
        "developer" => $item["developer"]
    ];
}

?>