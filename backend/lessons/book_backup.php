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

if (!empty($data->user_id) && !empty($data->instructor_name) && !empty($data->lesson_date)) {
    try {
        /** @var PDO $pdo */

        $timestamp = strtotime($data->lesson_date);

        // 1. Check if the requested date is in the past
        if ($timestamp < time()) {
            echo json_encode(["status" => "error", "message" => "You cannot book a lesson in the past."]);
            exit;
        }

        // 2. Check if it's a weekend
        $dayOfWeek = date('N', $timestamp);
        if ($dayOfWeek >= 6) {
            echo json_encode(["status" => "error", "message" => "Lessons are only available Monday to Friday."]);
            exit;
        }

        // 3. Check if it's outside operating hours
        $hour = (int)date('H', $timestamp);
        if ($hour < 8 || $hour >= 18) {
            echo json_encode(["status" => "error", "message" => "Lessons can only be booked between 08:00 and 18:00."]);
            exit;
        }

        // 4. Ensure time is in 15-minute increments (00, 15, 30, 45)
        $minute = (int)date('i', $timestamp);
        if (!in_array($minute, [0, 15, 30, 45])) {
            echo json_encode(["status" => "error", "message" => "Lessons must start on a 15-minute interval (e.g., 10:00, 10:15)."]);
            exit;
        }

        $formatted_date = date('Y-m-d H:i:s', $timestamp);

        // 5. CHECK IF INSTRUCTOR IS ALREADY BOOKED
        $checkInstructor = "SELECT id FROM lessons WHERE instructor_name = :instructor_name AND lesson_date = :lesson_date AND status = 'Scheduled' LIMIT 1";
        $stmt = $pdo->prepare($checkInstructor);
        $stmt->bindParam(':instructor_name', $data->instructor_name);
        $stmt->bindParam(':lesson_date', $formatted_date);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "error", "message" => "This instructor is already booked at this exact time. Please choose another time or instructor."]);
            exit;
        }

        // 6. CHECK IF STUDENT IS ALREADY BOOKED
        $checkStudent = "SELECT id FROM lessons WHERE user_id = :user_id AND lesson_date = :lesson_date AND status = 'Scheduled' LIMIT 1";
        $stmt = $pdo->prepare($checkStudent);
        $stmt->bindParam(':user_id', $data->user_id);
        $stmt->bindParam(':lesson_date', $formatted_date);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => "error", "message" => "You already have a lesson booked at this exact time."]);
            exit;
        }

        // 7. IF ALL CHECKS PASS, INSERT THE BOOKING
        $query = "INSERT INTO lessons (user_id, instructor_name, lesson_date, status) VALUES (:user_id, :instructor_name, :lesson_date, 'Scheduled')";

        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':user_id', $data->user_id);
        $stmt->bindParam(':instructor_name', $data->instructor_name);
        $stmt->bindParam(':lesson_date', $formatted_date);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Lesson booked successfully!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to book lesson."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Please fill in all fields."]);
}
?>