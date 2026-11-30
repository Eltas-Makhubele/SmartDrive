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

if (!empty($data->id) && !empty($data->name) && !empty($data->email)) {
    try {
        /** @var PDO $pdo */
        $checkQuery = "SELECT id FROM users WHERE email = :email AND id != :id LIMIT 1";
        $stmt = $pdo->prepare($checkQuery);
        $stmt->bindParam(':email', $data->email);
        $stmt->bindParam(':id', $data->id);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "error", "message" => "Email is already in use by another account."]);
            exit;
        }

        // If working_days is provided, update it. Otherwise, keep existing.
        if (isset($data->working_days)) {
            $query = "UPDATE users SET name = :name, email = :email, working_days = :working_days WHERE id = :id";
            $stmt = $pdo->prepare($query);
            $stmt->bindParam(':working_days', $data->working_days);
        } else {
            $query = "UPDATE users SET name = :name, email = :email WHERE id = :id";
            $stmt = $pdo->prepare($query);
        }

        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':email', $data->email);
        $stmt->bindParam(':id', $data->id);

        if ($stmt->execute()) {
            // Fetch the updated user data to send back to React
            $userQuery = "SELECT id, name, email, role, avatar, working_days FROM users WHERE id = :id";
            $userStmt = $pdo->prepare($userQuery);
            $userStmt->bindParam(':id', $data->id);
            $userStmt->execute();
            $updatedUser = $userStmt->fetch(PDO::FETCH_ASSOC);

            echo json_encode([
                "status" => "success",
                "message" => "Profile updated successfully!",
                "user" => $updatedUser
            ]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to update profile."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Please fill in all fields."]);
}
?>