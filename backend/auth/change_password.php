<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->id) && !empty($data->current_password) && !empty($data->new_password)) {
    try {
        /** @var PDO $pdo */
        // 1. Get the current hashed password from the database
        $query = "SELECT password FROM users WHERE id = :id LIMIT 1";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':id', $data->id);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch();

            // 2. Verify the current password matches what's in the database
            if (password_verify($data->current_password, $user['password'])) {

                // 3. Hash the NEW password
                $new_hashed_password = password_hash($data->new_password, PASSWORD_DEFAULT);

                // 4. Update the database with the new password
                $updateQuery = "UPDATE users SET password = :password WHERE id = :id";
                $updateStmt = $pdo->prepare($updateQuery);
                $updateStmt->bindParam(':password', $new_hashed_password);
                $updateStmt->bindParam(':id', $data->id);

                if ($updateStmt->execute()) {
                    echo json_encode(["status" => "success", "message" => "Password changed successfully!"]);
                } else {
                    echo json_encode(["status" => "error", "message" => "Failed to update password."]);
                }

            } else {
                echo json_encode(["status" => "error", "message" => "Incorrect current password."]);
            }
        } else {
            echo json_encode(["status" => "error", "message" => "User not found."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Please fill in all fields."]);
}
?>