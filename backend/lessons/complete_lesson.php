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

if (!empty($data->lesson_id)) {
    try {
        /** @var PDO $pdo */

        // 1. Get the lesson details before we update it
        $stmt = $pdo->prepare("SELECT user_id, instructor_name, lesson_date FROM lessons WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $data->lesson_id]);
        $lesson = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$lesson) {
            echo json_encode(["status" => "error", "message" => "Lesson not found."]);
            exit;
        }

        // 2. Update the lesson to Completed (and save skills if provided)
        if (isset($data->skills)) {
            $query = "UPDATE lessons SET status = 'Completed', skills_taught = :skills WHERE id = :lesson_id";
            $stmt = $pdo->prepare($query);
            $stmt->bindParam(':skills', $data->skills);
        } else {
            $query = "UPDATE lessons SET status = 'Completed' WHERE id = :lesson_id";
            $stmt = $pdo->prepare($query);
        }
        $stmt->bindParam(':lesson_id', $data->lesson_id);
        $stmt->execute();

        // 3. NEW: Send a notification to the student
        $formattedDate = date('M d, Y', strtotime($lesson['lesson_date']));
        $notifQuery = "INSERT INTO notifications (user_id, message) VALUES (:user_id, :message)";
        $notifStmt = $pdo->prepare($notifQuery);
        $notifStmt->execute([
            ':user_id' => $lesson['user_id'],
            ':message' => "Your lesson with " . $lesson['instructor_name'] . " on " . $formattedDate . " has been completed. Don't forget to leave a review!"
        ]);

        echo json_encode(["status" => "success", "message" => "Lesson marked as completed!"]);

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Lesson ID is required."]);
}
?>