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


/* =========================
   GET CURRENT USER RATING
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $frontend_id = trim($_GET["id"] ?? "");

    if ($frontend_id === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Media id is required"
        ]);

        exit;
    }


    /* Find numeric database media ID */
    $media_stmt = $conn->prepare(
        "SELECT id
         FROM media_items
         WHERE frontend_id = ?
         LIMIT 1"
    );

    $media_stmt->bind_param("s", $frontend_id);
    $media_stmt->execute();

    $media_result = $media_stmt->get_result();

    if ($media_result->num_rows === 0) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Media item not found"
        ]);

        exit;
    }

    $media = $media_result->fetch_assoc();
    $media_id = (int)$media["id"];


    $stmt = $conn->prepare(
        "SELECT rating
         FROM ratings
         WHERE user_id = ?
         AND media_id = ?
         LIMIT 1"
    );

    $stmt->bind_param("ii", $user_id, $media_id);
    $stmt->execute();

    $result = $stmt->get_result();

    $rating = null;

    if ($result->num_rows > 0) {
        $row = $result->fetch_assoc();
        $rating = (int)$row["rating"];
    }


    echo json_encode([
        "success" => true,
        "rating" => $rating
    ]);

    $stmt->close();
    $media_stmt->close();
    $conn->close();

    exit;
}


/* =========================
   SAVE / UPDATE / REMOVE
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $frontend_id = trim($data["media_id"] ?? "");
    $rating = $data["rating"] ?? null;


    if ($frontend_id === "" || $rating === null) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Media id and rating are required"
        ]);

        exit;
    }


    if (
        !is_numeric($rating) ||
        (int)$rating < 1 ||
        (int)$rating > 10
    ) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Rating must be between 1 and 10"
        ]);

        exit;
    }

    $rating = (int)$rating;


    /* Find numeric media ID */
    $media_stmt = $conn->prepare(
        "SELECT id
         FROM media_items
         WHERE frontend_id = ?
         LIMIT 1"
    );

    $media_stmt->bind_param("s", $frontend_id);
    $media_stmt->execute();

    $media_result = $media_stmt->get_result();

    if ($media_result->num_rows === 0) {
        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "Media item not found"
        ]);

        exit;
    }

    $media = $media_result->fetch_assoc();
    $media_id = (int)$media["id"];


    /* Check existing rating */
    $check = $conn->prepare(
        "SELECT rating
         FROM ratings
         WHERE user_id = ?
         AND media_id = ?
         LIMIT 1"
    );

    $check->bind_param("ii", $user_id, $media_id);
    $check->execute();

    $existing_result = $check->get_result();


    /* Same rating clicked again -> remove */
    if ($existing_result->num_rows > 0) {

        $existing = $existing_result->fetch_assoc();

        if ((int)$existing["rating"] === $rating) {

            $delete = $conn->prepare(
                "DELETE FROM ratings
                 WHERE user_id = ?
                 AND media_id = ?"
            );

            $delete->bind_param(
                "ii",
                $user_id,
                $media_id
            );

            $delete->execute();

            echo json_encode([
                "success" => true,
                "message" => "Rating removed",
                "rating" => null,
                "action" => "removed"
            ]);

            $delete->close();
            $check->close();
            $media_stmt->close();
            $conn->close();

            exit;
        }


        /* Existing rating but different number */
        $update = $conn->prepare(
            "UPDATE ratings
             SET rating = ?
             WHERE user_id = ?
             AND media_id = ?"
        );

        $update->bind_param(
            "iii",
            $rating,
            $user_id,
            $media_id
        );

        $update->execute();

        echo json_encode([
            "success" => true,
            "message" => "Rating updated",
            "rating" => $rating,
            "action" => "updated"
        ]);

        $update->close();

    } else {

        /* First rating */
        $insert = $conn->prepare(
            "INSERT INTO ratings
             (user_id, media_id, rating)
             VALUES (?, ?, ?)"
        );

        $insert->bind_param(
            "iii",
            $user_id,
            $media_id,
            $rating
        );

        $insert->execute();

        echo json_encode([
            "success" => true,
            "message" => "Rating saved",
            "rating" => $rating,
            "action" => "created"
        ]);

        $insert->close();
    }


    $check->close();
    $media_stmt->close();
    $conn->close();

    exit;
}


http_response_code(405);

echo json_encode([
    "success" => false,
    "message" => "Method not allowed"
]);

?>