<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

$user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;

if ($user_id) {
    try {
        /** @var PDO $pdo */

        // We use a LEFT JOIN here.
        // If a review exists, r.rating will have a number (1-5).
        // If no review exists, r.rating will be NULL.
        $query = "SELECT l.id, l.instructor_name, l.lesson_date, l.end_time, l.status, r.rating 
                  FROM lessons l 
                  LEFT JOIN reviews r ON l.id = r.lesson_id 
                  WHERE l.user_id = :user_id 
                  ORDER BY l.lesson_date ASC";

        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();

        $lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(["status" => "success", "lessons" => $lessons]);
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "User ID is required."]);
}
?>