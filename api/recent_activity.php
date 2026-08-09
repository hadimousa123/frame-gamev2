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

$user_id = (int)$_SESSION["user_id"];


$stmt = $conn->prepare(
    "
    SELECT *
    FROM
    (
        SELECT
            'review' AS activity_type,
            m.frontend_id AS media_id,
            m.type AS media_type,
            m.title,
            m.release_year,
            m.image_path AS image,
            r.updated_at AS activity_at,
            r.review_text AS details

        FROM reviews r

        JOIN media_items m
            ON r.media_id = m.id

        WHERE r.user_id = ?


        UNION ALL


        SELECT
            'history' AS activity_type,
            m.frontend_id AS media_id,
            m.type AS media_type,
            m.title,
            m.release_year,
            m.image_path AS image,
            h.logged_at AS activity_at,
            NULL AS details

        FROM history h

        JOIN media_items m
            ON h.media_id = m.id

        WHERE h.user_id = ?
    ) AS activities

    ORDER BY activity_at DESC

    LIMIT 10
    "
);

$stmt->bind_param(
    "ii",
    $user_id,
    $user_id
);

$stmt->execute();

$result = $stmt->get_result();

$activities = [];

while ($row = $result->fetch_assoc()) {

    $activities[] = [
        "type" => $row["activity_type"],
        "media_id" => $row["media_id"],
        "media_type" => $row["media_type"],
        "title" => $row["title"],
        "release_year" => (int)$row["release_year"],
        "image" => $row["image"],
        "details" => $row["details"],
        "date" => $row["activity_at"]
    ];
}

echo json_encode([
    "success" => true,
    "activities" => $activities
]);

$stmt->close();
$conn->close();