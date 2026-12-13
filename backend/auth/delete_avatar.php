<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once '../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->user_id)) {
    try {
        /** @var PDO $pdo */

        // 1. Get current avatar name
        $stmt = $pdo->prepare("SELECT avatar FROM users WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $data->user_id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && !empty($user['avatar'])) {
            // 2. Delete the physical file
            $filePath = __DIR__ . '/../uploads/' . $user['avatar'];
            if (file_exists($filePath)) {
                unlink($filePath);
            }

            // 3. Set the database column to NULL
            $updateStmt = $pdo->prepare("UPDATE users SET avatar = NULL WHERE id = :id");
            $updateStmt->execute([':id' => $data->user_id]);

            echo json_encode(["status" => "success", "message" => "Avatar removed successfully!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "No avatar found to remove."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "User ID is required."]);
}
?>