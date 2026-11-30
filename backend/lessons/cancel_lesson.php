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

if (!empty($data->lesson_id)) {
    try {
        /** @var PDO $pdo */
        $query = "DELETE FROM lessons WHERE id = :lesson_id";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':lesson_id', $data->lesson_id);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Lesson cancelled."]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to cancel lesson."]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Lesson ID is required."]);
}
?>