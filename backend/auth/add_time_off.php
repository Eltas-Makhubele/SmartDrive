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

if (!empty($data->instructor_name) && !empty($data->blocked_date)) {
    try {
        /** @var PDO $pdo */
        $query = "INSERT INTO instructor_time_off (instructor_name, blocked_date, reason) VALUES (:name, :date, :reason)";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':name', $data->instructor_name);
        $stmt->bindParam(':date', $data->blocked_date);
        $reason = isset($data->reason) ? $data->reason : 'Time Off';
        $stmt->bindParam(':reason', $reason);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Time off added successfully!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to add time off."]);
        }
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            echo json_encode(["status" => "error", "message" => "This date is already blocked."]);
        } else {
            echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
        }
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing required fields."]);
}
?>