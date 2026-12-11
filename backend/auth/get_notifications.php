<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
require_once '../config/database.php';

$user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;

if ($user_id) {
    try {
        /** @var PDO $pdo */
        $query = "SELECT id, message, is_read, created_at FROM notifications WHERE user_id = :user_id ORDER BY created_at DESC LIMIT 10";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // NEW: Force is_read to be an integer (0 or 1)
        foreach ($notifications as &$notif) {
            $notif['is_read'] = (int)$notif['is_read'];
        }

        echo json_encode(["status" => "success", "notifications" => $notifications]);
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error."]);
    }
}
?>