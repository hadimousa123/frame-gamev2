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
   GET ALL USER LISTS
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $stmt = $conn->prepare(
        "SELECT
            lists.id,
            lists.name,
            lists.description,
            lists.created_at,
            lists.updated_at,
            COUNT(list_items.id) AS item_count

         FROM lists

         LEFT JOIN list_items
            ON list_items.list_id = lists.id

         WHERE lists.user_id = ?

         GROUP BY lists.id

         ORDER BY lists.updated_at DESC"
    );

    $stmt->bind_param("i", $user_id);

    $stmt->execute();

    $result = $stmt->get_result();

    $lists = [];

    while ($row = $result->fetch_assoc()) {

        $lists[] = [
            "id" => (int)$row["id"],
            "name" => $row["name"],
            "description" => $row["description"],
            "item_count" => (int)$row["item_count"],
            "created_at" => $row["created_at"],
            "updated_at" => $row["updated_at"]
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


/* =========================
   CREATE LIST
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $name = trim($data["name"] ?? "");
    $description = trim($data["description"] ?? "");

    if ($name === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "List name is required"
        ]);

        exit;
    }

    if (strlen($name) > 100) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "List name must not exceed 100 characters"
        ]);

        exit;
    }

    $stmt = $conn->prepare(
        "INSERT INTO lists
            (user_id, name, description)

         VALUES
            (?, ?, ?)"
    );

    $stmt->bind_param(
        "iss",
        $user_id,
        $name,
        $description
    );

    $stmt->execute();

    $list_id = $stmt->insert_id;

    echo json_encode([
        "success" => true,
        "message" => "List created successfully",
        "list" => [
            "id" => $list_id,
            "name" => $name,
            "description" => $description,
            "item_count" => 0
        ]
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =========================
   UPDATE LIST
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "PUT") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $list_id = (int)($data["list_id"] ?? 0);
    $name = trim($data["name"] ?? "");
    $description = trim($data["description"] ?? "");

    if ($list_id <= 0 || $name === "") {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "List id and name are required"
        ]);

        exit;
    }

    $stmt = $conn->prepare(
        "UPDATE lists
         SET name = ?, description = ?
         WHERE id = ?
         AND user_id = ?"
    );

    $stmt->bind_param(
        "ssii",
        $name,
        $description,
        $list_id,
        $user_id
    );

    $stmt->execute();

    if ($stmt->affected_rows === 0) {

        $check = $conn->prepare(
            "SELECT id
             FROM lists
             WHERE id = ?
             AND user_id = ?
             LIMIT 1"
        );

        $check->bind_param("ii", $list_id, $user_id);
        $check->execute();

        if ($check->get_result()->num_rows === 0) {
            http_response_code(404);

            echo json_encode([
                "success" => false,
                "message" => "List not found"
            ]);

            $check->close();
            $stmt->close();
            $conn->close();

            exit;
        }

        $check->close();
    }

    echo json_encode([
        "success" => true,
        "message" => "List updated successfully"
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =========================
   DELETE LIST
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $list_id = (int)($data["list_id"] ?? 0);

    if ($list_id <= 0) {
        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "List id is required"
        ]);

        exit;
    }

    $stmt = $conn->prepare(
        "DELETE FROM lists
         WHERE id = ?
         AND user_id = ?"
    );

    $stmt->bind_param(
        "ii",
        $list_id,
        $user_id
    );

    $stmt->execute();

    echo json_encode([
        "success" => true,
        "message" => "List deleted successfully"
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