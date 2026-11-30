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

if (!empty($data->lesson_id) && !empty($data->student_id) && !empty($data->instructor_name) && !empty($data->rating)) {
    try {
        /** @var PDO $pdo */

        // Check if a review already exists for this lesson
        $checkQuery = "SELECT id FROM reviews WHERE lesson_id = :lesson_id LIMIT 1";
        $stmt = $pdo->prepare($checkQuery);
        $stmt->bindParam(':lesson_id', $data->lesson_id);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "error", "message" => "You have already reviewed this lesson."]);
            exit;
        }

        $query = "INSERT INTO reviews (lesson_id, student_id, instructor_name, rating, comment) VALUES (:lesson_id, :student_id, :instructor_name, :rating, :comment)";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':lesson_id', $data->lesson_id);
        $stmt->bindParam(':student_id', $data->student_id);
        $stmt->bindParam(':instructor_name', $data->instructor_name);
        $stmt->bindParam(':rating', $data->rating);

        $comment = isset($data->comment) ? $data->comment : '';
        $stmt->bindParam(':comment', $comment);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Review submitted successfully!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to submit review."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing required fields."]);
}
?>