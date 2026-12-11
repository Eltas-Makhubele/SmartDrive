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
            echo json_encode(["status" => "error", "message" => "Email is already in use."]);
            exit;
        }

        // Build the dynamic update query
        $query = "UPDATE users SET name = :name, email = :email";
        if (isset($data->working_days)) $query .= ", working_days = :working_days";
        if (isset($data->bio)) $query .= ", bio = :bio";
        if (isset($data->car_model)) $query .= ", car_model = :car_model";
        if (isset($data->experience_years)) $query .= ", experience_years = :experience_years";
        $query .= " WHERE id = :id";

        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':name', $data->name);
        $stmt->bindParam(':email', $data->email);
        $stmt->bindParam(':id', $data->id);

        if (isset($data->working_days)) $stmt->bindParam(':working_days', $data->working_days);
        if (isset($data->bio)) $stmt->bindParam(':bio', $data->bio);
        if (isset($data->car_model)) $stmt->bindParam(':car_model', $data->car_model);
        if (isset($data->experience_years)) $stmt->bindParam(':experience_years', $data->experience_years);

        if ($stmt->execute()) {
            $userQuery = "SELECT id, name, email, role, avatar, working_days, bio, car_model, experience_years FROM users WHERE id = :id";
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
    echo json_encode(["status" => "error", "message" => "Please fill in all required fields."]);
}
?>