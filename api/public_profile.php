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


if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

    exit;
}


$viewer_id = (int)$_SESSION["user_id"];
$profile_id = (int)($_GET["id"] ?? 0);


if ($profile_id <= 0) {
    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "User id is required"
    ]);

    exit;
}


/* =========================
   GET USER
   ========================= */

$stmt = $conn->prepare(
    "SELECT
        id,
        full_name,
        username,
        avatar,
        bio,
        profile_visibility

     FROM users

     WHERE id = ?

     LIMIT 1"
);

$stmt->bind_param(
    "i",
    $profile_id
);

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


$is_self = ($viewer_id === $profile_id);
$is_friend = false;


/* =========================
   CHECK FRIENDSHIP
   ========================= */

if (!$is_self) {

    $friend_stmt = $conn->prepare(
        "SELECT id
         FROM friends

         WHERE status = 'accepted'

         AND (
             (sender_id = ? AND receiver_id = ?)
             OR
             (sender_id = ? AND receiver_id = ?)
         )

         LIMIT 1"
    );

    $friend_stmt->bind_param(
        "iiii",
        $viewer_id,
        $profile_id,
        $profile_id,
        $viewer_id
    );

    $friend_stmt->execute();

    $friend_result =
        $friend_stmt->get_result();

    $is_friend =
        $friend_result->num_rows > 0;

    $friend_stmt->close();
}


/* =========================
   PROFILE PRIVACY
   ========================= */

$visibility = $user["profile_visibility"];


if (
    !$is_self &&
    $visibility === "private"
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" => "This profile is private"
    ]);

    $conn->close();

    exit;
}


if (
    !$is_self &&
    $visibility === "friends" &&
    !$is_friend
) {
    http_response_code(403);

    echo json_encode([
        "success" => false,
        "message" =>
            "This profile is visible to friends only"
    ]);

    $conn->close();

    exit;
}


/* =========================
   FAVORITE GENRES
   ========================= */

$genre_stmt = $conn->prepare(
    "SELECT genre

     FROM user_favorite_genres

     WHERE user_id = ?

     ORDER BY genre"
);

$genre_stmt->bind_param(
    "i",
    $profile_id
);

$genre_stmt->execute();

$genre_result =
    $genre_stmt->get_result();

$genres = [];

while ($row = $genre_result->fetch_assoc()) {
    $genres[] = $row["genre"];
}

$genre_stmt->close();


/* =========================
   PROFILE STATS
   ========================= */

$stats_stmt = $conn->prepare(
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

$stats_stmt->bind_param(
    "iiiiii",
    $profile_id,
    $profile_id,
    $profile_id,
    $profile_id,
    $profile_id,
    $profile_id
);

$stats_stmt->execute();

$stats =
    $stats_stmt
        ->get_result()
        ->fetch_assoc();

$stats_stmt->close();


/* =========================
   FAVORITE MOVIES
   ========================= */

$movie_stmt = $conn->prepare(
    "SELECT
        m.frontend_id AS id,
        m.type,
        m.title,
        m.release_year,
        m.genre,
        m.community_rating AS rating,
        m.image_path AS image

     FROM likes l

     JOIN media_items m
        ON l.media_id = m.id

     WHERE l.user_id = ?
     AND m.type = 'movie'

     ORDER BY l.liked_at DESC

     LIMIT 6"
);

$movie_stmt->bind_param(
    "i",
    $profile_id
);

$movie_stmt->execute();

$movie_result =
    $movie_stmt->get_result();

$favorite_movies = [];

while ($row = $movie_result->fetch_assoc()) {

    $favorite_movies[] = [
        "id" => $row["id"],
        "type" => $row["type"],
        "title" => $row["title"],
        "release_year" =>
            (int)$row["release_year"],
        "genre" => $row["genre"],
        "rating" =>
            $row["rating"] !== null
                ? (float)$row["rating"]
                : null,
        "image" => $row["image"]
    ];
}

$movie_stmt->close();


/* =========================
   FAVORITE GAMES
   ========================= */

$game_stmt = $conn->prepare(
    "SELECT
        m.frontend_id AS id,
        m.type,
        m.title,
        m.release_year,
        m.genre,
        m.community_rating AS rating,
        m.image_path AS image

     FROM likes l

     JOIN media_items m
        ON l.media_id = m.id

     WHERE l.user_id = ?
     AND m.type = 'game'

     ORDER BY l.liked_at DESC

     LIMIT 6"
);

$game_stmt->bind_param(
    "i",
    $profile_id
);

$game_stmt->execute();

$game_result =
    $game_stmt->get_result();

$favorite_games = [];

while ($row = $game_result->fetch_assoc()) {

    $favorite_games[] = [
        "id" => $row["id"],
        "type" => $row["type"],
        "title" => $row["title"],
        "release_year" =>
            (int)$row["release_year"],
        "genre" => $row["genre"],
        "rating" =>
            $row["rating"] !== null
                ? (float)$row["rating"]
                : null,
        "image" => $row["image"]
    ];
}

$game_stmt->close();


/* =========================
   RESPONSE
   ========================= */

echo json_encode([
    "success" => true,

    "user" => [
        "id" => (int)$user["id"],
        "full_name" => $user["full_name"],
        "username" => $user["username"],
        "avatar" => $user["avatar"],
        "bio" => $user["bio"],
        "favorite_genres" => $genres,
        "is_friend" => $is_friend
    ],

    "stats" => [
        "films" => (int)$stats["films"],
        "games" => (int)$stats["games"],
        "friends" => (int)$stats["friends"],
        "reviews" => (int)$stats["reviews"],
        "lists" => (int)$stats["lists"]
    ],

    "favorite_movies" => $favorite_movies,

    "favorite_games" => $favorite_games
]);

$conn->close();