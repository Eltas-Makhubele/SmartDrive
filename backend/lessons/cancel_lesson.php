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

        // 1. Fetch the lesson details BEFORE we delete it
        $stmt = $pdo->prepare("SELECT user_id, instructor_name, lesson_date FROM lessons WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $data->lesson_id]);
        $lesson = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$lesson) {
            echo json_encode(["status" => "error", "message" => "Lesson not found."]);
            exit;
        }

        // 2. Get the student's name (so the instructor knows who cancelled)
        $userStmt = $pdo->prepare("SELECT name FROM users WHERE id = :id");
        $userStmt->execute([':id' => $lesson['user_id']]);
        $student = $userStmt->fetch(PDO::FETCH_ASSOC);
        $studentName = $student ? $student['name'] : 'A student';

        // 3. Delete the lesson
        $deleteStmt = $pdo->prepare("DELETE FROM lessons WHERE id = :id");
        $deleteSuccess = $deleteStmt->execute([':id' => $data->lesson_id]);

        // 4. If deleted successfully, send a notification to the instructor
        if ($deleteSuccess) {

            // Find the instructor's user_id
            $instStmt = $pdo->prepare("SELECT id FROM users WHERE name = :name AND role = 'instructor' LIMIT 1");
            $instStmt->execute([':name' => $lesson['instructor_name']]);
            $instructor = $instStmt->fetch(PDO::FETCH_ASSOC);

            if ($instructor) {
                $formattedDate = date('M d, Y', strtotime($lesson['lesson_date']));
                $message = "Cancellation Alert: " . $studentName . " has cancelled their lesson scheduled for " . $formattedDate . ".";

                $notifQuery = "INSERT INTO notifications (user_id, message) VALUES (:user_id, :message)";
                $notifStmt = $pdo->prepare($notifQuery);
                $notifStmt->execute([
                    ':user_id' => $instructor['id'],
                    ':message' => $message
                ]);
            }

            echo json_encode(["status" => "success", "message" => "Lesson cancelled successfully."]);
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