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

if (empty($data->lesson_id) || empty($data->new_lesson_date)) {
    echo json_encode(["status" => "error", "message" => "Lesson ID and new date are required."]);
    exit;
}

try {
    /** @var PDO $pdo */

    // 1. Get the existing lesson details
    $stmt = $pdo->prepare("SELECT user_id, instructor_name FROM lessons WHERE id = :id LIMIT 1");
    $stmt->execute([':id' => $data->lesson_id]);
    $lesson = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$lesson) {
        echo json_encode(["status" => "error", "message" => "Lesson not found."]);
        exit;
    }

    $user_id = $lesson['user_id'];
    $instructor_name = $lesson['instructor_name'];

    // 2. Validate the new date/time
    $timestamp = strtotime($data->new_lesson_date);
    if ($timestamp < time()) {
        echo json_encode(["status" => "error", "message" => "You cannot reschedule to a date in the past."]);
        exit;
    }

    $dayOfWeek = (int) date('N', $timestamp);
    if ($dayOfWeek >= 6) {
        echo json_encode(["status" => "error", "message" => "Lessons are only available Monday to Friday."]);
        exit;
    }

    // 3. NEW: Check if it's a public holiday
    $lessonDateOnly = date('Y-m-d', $timestamp);
    $checkHoliday = "SELECT id FROM public_holidays WHERE holiday_date = :holiday_date LIMIT 1";
    $stmt = $pdo->prepare($checkHoliday);
    $stmt->execute([':holiday_date' => $lessonDateOnly]);

    if ($stmt->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(["status" => "error", "message" => "Lessons cannot be rescheduled to public holidays."]);
        exit;
    }

    $hour = (int) date('H', $timestamp);
    if ($hour < 8 || $hour >= 18) {
        echo json_encode(["status" => "error", "message" => "Lessons can only start between 08:00 and 17:45."]);
        exit;
    }

    $minute = (int) date('i', $timestamp);
    if (!in_array($minute, [0, 15, 30, 45])) {
        echo json_encode(["status" => "error", "message" => "Lessons must start on a 15-minute interval."]);
        exit;
    }

    $formatted_date = date('Y-m-d H:i:s', $timestamp);
    $formatted_end_time = date('Y-m-d H:i:s', $timestamp + (15 * 60));

    // 4. Check if instructor is on time off
    $stmt = $pdo->prepare("SELECT id FROM instructor_time_off WHERE instructor_name = :name AND blocked_date = :date LIMIT 1");
    $stmt->execute([':name' => $instructor_name, ':date' => $lessonDateOnly]);
    if ($stmt->fetch()) {
        echo json_encode(["status" => "error", "message" => "This instructor is on time off on the selected date."]);
        exit;
    }

    // 5. Check instructor availability (EXCLUDING the current lesson we are rescheduling)
    $checkInstructor = "
        SELECT id FROM lessons
        WHERE instructor_name = :instructor_name
        AND status = 'Scheduled'
        AND id != :lesson_id
        AND lesson_date < :new_end
        AND COALESCE(end_time, DATE_ADD(lesson_date, INTERVAL 15 MINUTE)) > :new_start
        LIMIT 1";
    $stmt = $pdo->prepare($checkInstructor);
    $stmt->execute([':instructor_name' => $instructor_name, ':lesson_id' => $data->lesson_id, ':new_end' => $formatted_end_time, ':new_start' => $formatted_date]);
    if ($stmt->fetch()) {
        echo json_encode(["status" => "error", "message" => "This instructor is already booked during this time."]);
        exit;
    }

    // 6. Check student availability (EXCLUDING the current lesson)
    $checkStudent = "
        SELECT id FROM lessons
        WHERE user_id = :user_id
        AND status = 'Scheduled'
        AND id != :lesson_id
        AND lesson_date < :new_end
        AND COALESCE(end_time, DATE_ADD(lesson_date, INTERVAL 15 MINUTE)) > :new_start
        LIMIT 1";
    $stmt = $pdo->prepare($checkStudent);
    $stmt->execute([':user_id' => $user_id, ':lesson_id' => $data->lesson_id, ':new_end' => $formatted_end_time, ':new_start' => $formatted_date]);
    if ($stmt->fetch()) {
        echo json_encode(["status" => "error", "message" => "You already have another lesson booked during this time."]);
        exit;
    }

    // 7. Update the lesson!
    $updateQuery = "UPDATE lessons SET lesson_date = :new_date, end_time = :new_end WHERE id = :id";
    $updateStmt = $pdo->prepare($updateQuery);
    $success = $updateStmt->execute([
        ':new_date' => $formatted_date,
        ':new_end' => $formatted_end_time,
        ':id' => $data->lesson_id
    ]);

    if ($success) {
        echo json_encode([
            "status" => "success",
            "message" => "Lesson rescheduled successfully!",
            "new_date" => $formatted_date,
            "new_end" => $formatted_end_time
        ]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to update the lesson."]);
    }

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>