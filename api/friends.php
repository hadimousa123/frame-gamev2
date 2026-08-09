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


/* =========================
   HELPER: USER INFORMATION
   ========================= */

function userInfo($conn, $id)
{
    $stmt = $conn->prepare(
        "SELECT
            u.id,
            u.full_name,
            u.username,
            u.avatar,
            u.bio,

            (
                SELECT GROUP_CONCAT(
                    g.genre
                    ORDER BY g.genre
                    SEPARATOR ', '
                )
                FROM user_favorite_genres g
                WHERE g.user_id = u.id
            ) AS interests

         FROM users u

         WHERE u.id = ?
         LIMIT 1"
    );

    $stmt->bind_param("i", $id);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        $stmt->close();
        return null;
    }

    $user = $result->fetch_assoc();

    $stmt->close();

    return [
        "id" => (int)$user["id"],
        "full_name" => $user["full_name"],
        "username" => $user["username"],
        "avatar" => $user["avatar"],
        "bio" => $user["bio"],
        "interests" => $user["interests"]
    ];
}


/* =========================
   HELPER: RELATIONSHIP
   ========================= */

function findRelationship($conn, $user1, $user2)
{
    $stmt = $conn->prepare(
        "SELECT
            id,
            sender_id,
            receiver_id,
            status

         FROM friends

         WHERE
            (sender_id = ? AND receiver_id = ?)
            OR
            (sender_id = ? AND receiver_id = ?)

         LIMIT 1"
    );

    $stmt->bind_param(
        "iiii",
        $user1,
        $user2,
        $user2,
        $user1
    );

    $stmt->execute();

    $result = $stmt->get_result();

    $relationship = null;

    if ($result->num_rows > 0) {
        $relationship = $result->fetch_assoc();
    }

    $stmt->close();

    return $relationship;
}


/* =========================
   GET
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $mode = $_GET["mode"] ?? "friends";


    /* -------------------------
       ALL FRIENDS
       ------------------------- */

    if ($mode === "friends") {

        $stmt = $conn->prepare(
            "SELECT
                f.id AS friendship_id,

                u.id,
                u.full_name,
                u.username,
                u.avatar,
                u.bio,

                (
                    SELECT GROUP_CONCAT(
                        g.genre
                        ORDER BY g.genre
                        SEPARATOR ', '
                    )
                    FROM user_favorite_genres g
                    WHERE g.user_id = u.id
                ) AS interests

             FROM friends f

             JOIN users u
                ON u.id =
                    CASE
                        WHEN f.sender_id = ?
                            THEN f.receiver_id
                        ELSE f.sender_id
                    END

             WHERE f.status = 'accepted'

             AND (
                 f.sender_id = ?
                 OR f.receiver_id = ?
             )

             ORDER BY u.full_name"
        );

        $stmt->bind_param(
            "iii",
            $user_id,
            $user_id,
            $user_id
        );

        $stmt->execute();

        $result = $stmt->get_result();

        $friends = [];

        while ($row = $result->fetch_assoc()) {

            $friends[] = [
                "friendship_id" =>
                    (int)$row["friendship_id"],

                "id" =>
                    (int)$row["id"],

                "full_name" =>
                    $row["full_name"],

                "username" =>
                    $row["username"],

                "avatar" =>
                    $row["avatar"],

                "bio" =>
                    $row["bio"],

                "interests" =>
                    $row["interests"]
            ];
        }

        echo json_encode([
            "success" => true,
            "friends" => $friends
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    /* -------------------------
       FRIEND REQUESTS
       ------------------------- */

    if ($mode === "requests") {

        /* Incoming */

        $incoming_stmt = $conn->prepare(
            "SELECT
                f.id AS request_id,

                u.id,
                u.full_name,
                u.username,
                u.avatar,
                u.bio

             FROM friends f

             JOIN users u
                ON f.sender_id = u.id

             WHERE f.receiver_id = ?
             AND f.status = 'pending'

             ORDER BY f.created_at DESC"
        );

        $incoming_stmt->bind_param("i", $user_id);

        $incoming_stmt->execute();

        $incoming_result =
            $incoming_stmt->get_result();

        $incoming = [];

        while ($row = $incoming_result->fetch_assoc()) {

            $incoming[] = [
                "request_id" =>
                    (int)$row["request_id"],

                "id" =>
                    (int)$row["id"],

                "full_name" =>
                    $row["full_name"],

                "username" =>
                    $row["username"],

                "avatar" =>
                    $row["avatar"],

                "bio" =>
                    $row["bio"]
            ];
        }


        /* Outgoing */

        $outgoing_stmt = $conn->prepare(
            "SELECT
                f.id AS request_id,

                u.id,
                u.full_name,
                u.username,
                u.avatar,
                u.bio

             FROM friends f

             JOIN users u
                ON f.receiver_id = u.id

             WHERE f.sender_id = ?
             AND f.status = 'pending'

             ORDER BY f.created_at DESC"
        );

        $outgoing_stmt->bind_param("i", $user_id);

        $outgoing_stmt->execute();

        $outgoing_result =
            $outgoing_stmt->get_result();

        $outgoing = [];

        while ($row = $outgoing_result->fetch_assoc()) {

            $outgoing[] = [
                "request_id" =>
                    (int)$row["request_id"],

                "id" =>
                    (int)$row["id"],

                "full_name" =>
                    $row["full_name"],

                "username" =>
                    $row["username"],

                "avatar" =>
                    $row["avatar"],

                "bio" =>
                    $row["bio"]
            ];
        }


        echo json_encode([
            "success" => true,
            "incoming" => $incoming,
            "outgoing" => $outgoing
        ]);

        $incoming_stmt->close();
        $outgoing_stmt->close();
        $conn->close();

        exit;
    }


    /* -------------------------
       DISCOVER PEOPLE
       ------------------------- */

    if ($mode === "discover") {

        $search = trim($_GET["search"] ?? "");

        $pattern = "%" . $search . "%";

        $stmt = $conn->prepare(
            "SELECT
                u.id,
                u.full_name,
                u.username,
                u.avatar,
                u.bio,
                outgoing.id IS NOT NULL AS request_sent,
                outgoing.id AS request_id,

                (
                    SELECT GROUP_CONCAT(
                        g.genre
                        ORDER BY g.genre
                        SEPARATOR ', '
                    )
                    FROM user_favorite_genres g
                    WHERE g.user_id = u.id
                ) AS interests

             FROM users u

             LEFT JOIN friends outgoing
                ON outgoing.sender_id = ?
                AND outgoing.receiver_id = u.id
                AND outgoing.status = 'pending'

             WHERE u.id <> ?

             AND (
                 u.full_name LIKE ?
                 OR u.username LIKE ?
             )

             AND NOT EXISTS (
                 SELECT 1
                 FROM friends f

                 WHERE f.status = 'accepted'
                 AND (
                    (
                        f.sender_id = ?
                        AND f.receiver_id = u.id
                    )
                    OR
                    (
                        f.sender_id = u.id
                        AND f.receiver_id = ?
                    )
                 )
             )

             AND NOT EXISTS (
                 SELECT 1
                 FROM friends f

                 WHERE f.sender_id = u.id
                 AND f.receiver_id = ?
                 AND f.status = 'pending'
             )

             ORDER BY u.full_name

             LIMIT 50"
        );

        $stmt->bind_param(
            "iissiii",
            $user_id,
            $user_id,
            $pattern,
            $pattern,
            $user_id,
            $user_id,
            $user_id
        );

        $stmt->execute();

        $result = $stmt->get_result();

        $people = [];

        while ($row = $result->fetch_assoc()) {

            $people[] = [
                "id" => (int)$row["id"],
                "full_name" => $row["full_name"],
                "username" => $row["username"],
                "avatar" => $row["avatar"],
                "bio" => $row["bio"],
                "interests" => $row["interests"],
                "request_sent" => (bool)$row["request_sent"],
                "request_id" =>
                    $row["request_id"] === null
                        ? null
                        : (int)$row["request_id"]
            ];
        }

        echo json_encode([
            "success" => true,
            "people" => $people
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => "Invalid mode"
    ]);

    exit;
}


/* =========================
   SEND FRIEND REQUEST
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $receiver_id =
        (int)($data["receiver_id"] ?? 0);


    if ($receiver_id <= 0) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Receiver id is required"
        ]);

        exit;
    }


    if ($receiver_id === $user_id) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "You cannot send a friend request to yourself"
        ]);

        exit;
    }


    $receiver = userInfo(
        $conn,
        $receiver_id
    );

    if ($receiver === null) {

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" => "User not found"
        ]);

        exit;
    }


    $relationship =
        findRelationship(
            $conn,
            $user_id,
            $receiver_id
        );


    if ($relationship !== null) {

        if ($relationship["status"] === "accepted") {

            echo json_encode([
                "success" => false,
                "message" =>
                    "You are already friends"
            ]);

            exit;
        }


        if (
            (int)$relationship["sender_id"]
            === $user_id
        ) {

            echo json_encode([
                "success" => false,
                "message" =>
                    "Friend request already sent"
            ]);

            exit;
        }


        echo json_encode([
            "success" => false,
            "message" =>
                "This user already sent you a friend request"
        ]);

        exit;
    }


    /* Check receiver privacy */

    $privacy_stmt = $conn->prepare(
        "SELECT friend_request_permission
         FROM users
         WHERE id = ?
         LIMIT 1"
    );

    $privacy_stmt->bind_param(
        "i",
        $receiver_id
    );

    $privacy_stmt->execute();

    $privacy =
        $privacy_stmt
            ->get_result()
            ->fetch_assoc();


    if (
        $privacy &&
        $privacy["friend_request_permission"]
        === "none"
    ) {

        echo json_encode([
            "success" => false,
            "message" =>
                "This user is not accepting friend requests"
        ]);

        $privacy_stmt->close();
        $conn->close();

        exit;
    }


    if (
        $privacy &&
        $privacy["friend_request_permission"]
        === "friends_of_friends"
    ) {

        $mutual_stmt = $conn->prepare(
            "SELECT 1
             FROM (
                SELECT receiver_id AS friend_id
                FROM friends
                WHERE sender_id = ? AND status = 'accepted'

                UNION

                SELECT sender_id AS friend_id
                FROM friends
                WHERE receiver_id = ? AND status = 'accepted'
             ) sender_friends

             INNER JOIN (
                SELECT receiver_id AS friend_id
                FROM friends
                WHERE sender_id = ? AND status = 'accepted'

                UNION

                SELECT sender_id AS friend_id
                FROM friends
                WHERE receiver_id = ? AND status = 'accepted'
             ) receiver_friends
                ON receiver_friends.friend_id = sender_friends.friend_id

             WHERE sender_friends.friend_id NOT IN (?, ?)
             LIMIT 1"
        );

        $mutual_stmt->bind_param(
            "iiiiii",
            $user_id,
            $user_id,
            $receiver_id,
            $receiver_id,
            $user_id,
            $receiver_id
        );

        $mutual_stmt->execute();

        $has_mutual_friend =
            $mutual_stmt
                ->get_result()
                ->num_rows > 0;

        $mutual_stmt->close();

        if (!$has_mutual_friend) {

            http_response_code(403);

            echo json_encode([
                "success" => false,
                "message" =>
                    "Only friends of friends can send this user a friend request"
            ]);

            $privacy_stmt->close();
            $conn->close();

            exit;
        }
    }


    $stmt = $conn->prepare(
        "INSERT INTO friends
            (sender_id, receiver_id, status)

         VALUES
            (?, ?, 'pending')"
    );

    $stmt->bind_param(
        "ii",
        $user_id,
        $receiver_id
    );

    $stmt->execute();


    echo json_encode([
        "success" => true,
        "message" =>
            "Friend request sent successfully"
    ]);

    $stmt->close();
    $privacy_stmt->close();
    $conn->close();

    exit;
}


/* =========================
   ACCEPT REQUEST
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "PUT") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $request_id =
        (int)($data["request_id"] ?? 0);


    if ($request_id <= 0) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" =>
                "Request id is required"
        ]);

        exit;
    }


    $stmt = $conn->prepare(
        "UPDATE friends

         SET status = 'accepted'

         WHERE id = ?
         AND receiver_id = ?
         AND status = 'pending'"
    );

    $stmt->bind_param(
        "ii",
        $request_id,
        $user_id
    );

    $stmt->execute();


    if ($stmt->affected_rows === 0) {

        http_response_code(404);

        echo json_encode([
            "success" => false,
            "message" =>
                "Friend request not found"
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    echo json_encode([
        "success" => true,
        "message" =>
            "Friend request accepted"
    ]);

    $stmt->close();
    $conn->close();

    exit;
}


/* =========================
   REJECT / CANCEL / REMOVE
   ========================= */

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    $action =
        $data["action"] ?? "";

    $request_id =
        (int)($data["request_id"] ?? 0);

    $friend_id =
        (int)($data["friend_id"] ?? 0);


    /* Reject incoming request */

    if (
        $action === "reject" &&
        $request_id > 0
    ) {

        $stmt = $conn->prepare(
            "DELETE FROM friends

             WHERE id = ?
             AND receiver_id = ?
             AND status = 'pending'"
        );

        $stmt->bind_param(
            "ii",
            $request_id,
            $user_id
        );

        $stmt->execute();


        echo json_encode([
            "success" => true,
            "message" =>
                "Friend request rejected"
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    /* Cancel outgoing request */

    if (
        $action === "cancel" &&
        $request_id > 0
    ) {

        $stmt = $conn->prepare(
            "DELETE FROM friends

             WHERE id = ?
             AND sender_id = ?
             AND status = 'pending'"
        );

        $stmt->bind_param(
            "ii",
            $request_id,
            $user_id
        );

        $stmt->execute();


        echo json_encode([
            "success" => true,
            "message" =>
                "Friend request cancelled"
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    /* Remove accepted friend */

    if (
        $action === "remove" &&
        $friend_id > 0
    ) {

        $stmt = $conn->prepare(
            "DELETE FROM friends

             WHERE status = 'accepted'

             AND (
                (
                    sender_id = ?
                    AND receiver_id = ?
                )
                OR
                (
                    sender_id = ?
                    AND receiver_id = ?
                )
             )"
        );

        $stmt->bind_param(
            "iiii",
            $user_id,
            $friend_id,
            $friend_id,
            $user_id
        );

        $stmt->execute();


        echo json_encode([
            "success" => true,
            "message" =>
                "Friend removed"
        ]);

        $stmt->close();
        $conn->close();

        exit;
    }


    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" =>
            "Invalid friend action"
    ]);

    exit;
}


http_response_code(405);

echo json_encode([
    "success" => false,
    "message" => "Method not allowed"
]);

?>
