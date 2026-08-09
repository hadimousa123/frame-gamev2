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
    "SELECT

        (
            SELECT COUNT(*)
            FROM library l
            JOIN media_items m
                ON l.media_id = m.id
            WHERE l.user_id = ?
            AND m.type = 'movie'
        ) AS films,

        (
            SELECT COUNT(*)
            FROM library l
            JOIN media_items m
                ON l.media_id = m.id
            WHERE l.user_id = ?
            AND m.type = 'game'
        ) AS games,

        (
            SELECT COUNT(*)
            FROM friends f
            WHERE f.status = 'accepted'
            AND (
                f.sender_id = ?
                OR f.receiver_id = ?
            )
        ) AS friends,

        (
            SELECT COUNT(*)
            FROM reviews r
            WHERE r.user_id = ?
        ) AS reviews,

        (
            SELECT COUNT(*)
            FROM lists l
            WHERE l.user_id = ?
        ) AS lists"
);

$stmt->bind_param(
    "iiiiii",
    $user_id,
    $user_id,
    $user_id,
    $user_id,
    $user_id,
    $user_id
);

$stmt->execute();

$result = $stmt->get_result();

$stats = $result->fetch_assoc();


echo json_encode([
    "success" => true,

    "stats" => [
        "films" => (int)$stats["films"],
        "games" => (int)$stats["games"],
        "friends" => (int)$stats["friends"],
        "reviews" => (int)$stats["reviews"],
        "lists" => (int)$stats["lists"]
    ]
]);


$stmt->close();
$conn->close();

