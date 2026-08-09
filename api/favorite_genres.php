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


/* GET FAVORITE GENRES */
if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $stmt = $conn->prepare(
        "SELECT genre
         FROM user_favorite_genres
         WHERE user_id = ?
         ORDER BY genre"
    );

    $stmt->bind_param("i", $user_id);
    $stmt->execute();

    $result = $stmt->get_result();

    $genres = [];

    while ($row = $result->fetch_assoc()) {
        $genres[] = $row["genre"];
    }

    echo json_encode([
        "success" => true,
        "genres" => $genres
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* UPDATE FAVORITE GENRES */
if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $data = json_decode(file_get_contents("php://input"), true);

    $genres = $data["genres"] ?? [];

    if (!is_array($genres)) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid genres"
        ]);

        exit;
    }

    $clean_genres = [];

    foreach ($genres as $genre) {

        $genre = trim((string)$genre);

        if ($genre === "" || strlen($genre) > 50) {
            continue;
        }

        if (!in_array($genre, $clean_genres, true)) {
            $clean_genres[] = $genre;
        }
    }

    if (count($clean_genres) > 10) {
        echo json_encode([
            "success" => false,
            "message" => "You can select up to 10 favorite genres"
        ]);

        exit;
    }

    $conn->begin_transaction();

    try {

        $delete = $conn->prepare(
            "DELETE FROM user_favorite_genres
             WHERE user_id = ?"
        );

        $delete->bind_param("i", $user_id);
        $delete->execute();
        $delete->close();


        if (count($clean_genres) > 0) {

            $insert = $conn->prepare(
                "INSERT INTO user_favorite_genres (user_id, genre)
                 VALUES (?, ?)"
            );

            foreach ($clean_genres as $genre) {
                $insert->bind_param("is", $user_id, $genre);
                $insert->execute();
            }

            $insert->close();
        }

        $conn->commit();

        echo json_encode([
            "success" => true,
            "message" => "Favorite genres updated successfully",
            "genres" => $clean_genres
        ]);

    } catch (Throwable $e) {

        $conn->rollback();

        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Failed to update favorite genres"
        ]);
    }

    $conn->close();

    exit;
}


http_response_code(405);

echo json_encode([
    "success" => false,
    "message" => "Method not allowed"
]);

?>