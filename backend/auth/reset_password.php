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

if (!empty($data->token) && !empty($data->new_password)) {
    try {
        /** @var PDO $pdo */

        // 1. Find the user by token ONLY (removed the NOW() check)
        $query = "SELECT id, reset_expires FROM users WHERE reset_token = :token LIMIT 1";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':token', $data->token);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch();

            // 2. Check expiration in PHP to avoid timezone mismatch
            if (strtotime($user['reset_expires']) < time()) {
                echo json_encode(["status" => "error", "message" => "This reset link has expired. Please request a new one."]);
                exit;
            }

            // 3. Hash the new password
            $hashed_password = password_hash($data->new_password, PASSWORD_DEFAULT);

            // 4. Update password and CLEAR the token
            $updateQuery = "UPDATE users SET password = :password, reset_token = NULL, reset_expires = NULL WHERE id = :id";
            $updateStmt = $pdo->prepare($updateQuery);
            $updateStmt->bindParam(':password', $hashed_password);
            $updateStmt->bindParam(':id', $user['id']);

            if ($updateStmt->execute()) {
                echo json_encode(["status" => "success", "message" => "Password reset successfully! You can now log in."]);
            } else {
                echo json_encode(["status" => "error", "message" => "Failed to update password."]);
            }

        } else {
            echo json_encode(["status" => "error", "message" => "Invalid reset token. Please request a new link."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing token or new password."]);
}
?>