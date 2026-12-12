<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
require_once '../config/database.php';

$user1 = isset($_GET['user1']) ? $_GET['user1'] : null;
$user2 = isset($_GET['user2']) ? $_GET['user2'] : null;

if ($user1 && $user2) {
    try {
        /** @var PDO $pdo */
        // Mark messages sent by user2 to user1 as read
        $updateRead = "UPDATE messages SET is_read = 1 WHERE sender_id = :user2 AND receiver_id = :user1";
        $uStmt = $pdo->prepare($updateRead);
        $uStmt->execute([':user1' => $user1, ':user2' => $user2]);

        // Fetch the conversation
        $query = "SELECT * FROM messages
                  WHERE (sender_id = :user1 AND receiver_id = :user2)
                     OR (sender_id = :user2 AND receiver_id = :user1)
                  ORDER BY created_at ASC";
        $stmt = $pdo->prepare($query);
        $stmt->execute([':user1' => $user1, ':user2' => $user2]);
        $messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(["status" => "success", "messages" => $messages]);
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error."]);
    }
}
?>