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

if (!empty($data->email)) {
    try {
        /** @var PDO $pdo */

        // Let's trim the email just in case there are hidden spaces
        $email = trim($data->email);

        $query = "SELECT id, name FROM users WHERE email = :email LIMIT 1";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch();

            $token = bin2hex(random_bytes(32));
            $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));

            $updateQuery = "UPDATE users SET reset_token = :token, reset_expires = :expires WHERE id = :id";
            $updateStmt = $pdo->prepare($updateQuery);
            $updateStmt->bindParam(':token', $token);
            $updateStmt->bindParam(':expires', $expires);
            $updateStmt->bindParam(':id', $user['id']);
            $updateStmt->execute();

            $resetLink = "http://localhost:5173/reset-password?token=" . $token;

            echo json_encode([
                "status" => "success",
                "message" => "Password reset link generated.",
                "reset_link" => $resetLink
            ]);
        } else {
            // Changed this to a direct error for testing
            echo json_encode(["status" => "error", "message" => "No account found with that exact email address."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Please enter your email address."]);
}
?>