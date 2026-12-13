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

if (
    !isset($data->user_id) ||
    !isset($data->instructor_name) ||
    !isset($data->lesson_date) ||
    empty($data->user_id) ||
    empty($data->instructor_name) ||
    empty($data->lesson_date)
) {
    echo json_encode(["status" => "error", "message" => "Please fill in all fields."]);
    exit;
}

try {
    /** @var PDO $pdo */
    $timestamp = strtotime($data->lesson_date);

    if ($timestamp === false) {
        echo json_encode(["status" => "error", "message" => "Invalid lesson date or time."]);
        exit;
    }

    // 1. Check if the lesson is in the past
    if ($timestamp < time()) {
        echo json_encode(["status" => "error", "message" => "You cannot book a lesson in the past."]);
        exit;
    }

    // 2. Check weekdays
    $dayOfWeek = (int) date('N', $timestamp);
    if ($dayOfWeek >= 6) {
        echo json_encode(["status" => "error", "message" => "Lessons are only available Monday to Friday."]);
        exit;
    }

    // 3. Check public holidays
    $lessonDateOnly = date('Y-m-d', $timestamp);
    $checkHoliday = "SELECT id FROM public_holidays WHERE holiday_date = :holiday_date LIMIT 1";
    $stmt = $pdo->prepare($checkHoliday);
    $stmt->execute([':holiday_date' => $lessonDateOnly]);
    if ($stmt->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(["status" => "error", "message" => "Bookings are not allowed on public holidays."]);
        exit;
    }

    // 4. Check operating hours
    $hour = (int) date('H', $timestamp);
    if ($hour < 8 || $hour >= 18) {
        echo json_encode(["status" => "error", "message" => "Lessons can only start between 08:00 and 17:45."]);
        exit;
    }

    // 5. Check 15-minute intervals
    $minute = (int) date('i', $timestamp);
    if (!in_array($minute, [0, 15, 30, 45])) {
        echo json_encode(["status" => "error", "message" => "Lessons must start on a 15-minute interval."]);
        exit;
    }

    $formatted_date = date('Y-m-d H:i:s', $timestamp);
    $endTimestamp = $timestamp + (15 * 60);
    $formatted_end_time = date('Y-m-d H:i:s', $endTimestamp);

    // 6. Check time off
    $checkTimeOff = "SELECT id FROM instructor_time_off WHERE instructor_name = :instructor_name AND blocked_date = :blocked_date LIMIT 1";
    $stmt = $pdo->prepare($checkTimeOff);
    $stmt->execute([':instructor_name' => $data->instructor_name, ':blocked_date' => $lessonDateOnly]);
    if ($stmt->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(["status" => "error", "message" => "This instructor is on time off on the selected date."]);
        exit;
    }

    // 7. NEW: Check if the instructor's assigned vehicle is out of order
    $checkVehicle = "
        SELECT v.status
        FROM vehicles v
        JOIN users u ON v.assigned_instructor_id = u.id
        WHERE u.name = :instructor_name
        LIMIT 1
    ";
    $stmt = $pdo->prepare($checkVehicle);
    $stmt->execute([':instructor_name' => $data->instructor_name]);
    $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($vehicle && $vehicle['status'] === 'Out of Order') {
        echo json_encode(["status" => "error", "message" => "This instructor's vehicle is currently out of order. They cannot take bookings right now."]);
        exit;
    }

    // 8. Check instructor availability
    $checkInstructor = "SELECT id FROM lessons WHERE instructor_name = :instructor_name AND status = 'Scheduled' AND lesson_date < :new_end AND COALESCE(end_time, DATE_ADD(lesson_date, INTERVAL 15 MINUTE)) > :new_start LIMIT 1";
    $stmt = $pdo->prepare($checkInstructor);
    $stmt->execute([':instructor_name' => $data->instructor_name, ':new_end' => $formatted_end_time, ':new_start' => $formatted_date]);
    if ($stmt->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(["status" => "error", "message" => "This instructor is already booked during this time."]);
        exit;
    }

    // 9. Check student availability
    $checkStudent = "SELECT id FROM lessons WHERE user_id = :user_id AND status = 'Scheduled' AND lesson_date < :new_end AND COALESCE(end_time, DATE_ADD(lesson_date, INTERVAL 15 MINUTE)) > :new_start LIMIT 1";
    $stmt = $pdo->prepare($checkStudent);
    $stmt->execute([':user_id' => $data->user_id, ':new_end' => $formatted_end_time, ':new_start' => $formatted_date]);
    if ($stmt->fetch(PDO::FETCH_ASSOC)) {
        echo json_encode(["status" => "error", "message" => "You already have a lesson booked during this time."]);
        exit;
    }

    // 10. Save the booking (WITH PRICE)
    $query = "
        INSERT INTO lessons
        (user_id, instructor_name, lesson_date, end_time, status, price)
        VALUES
        (:user_id, :instructor_name, :lesson_date, :end_time, 'Scheduled', 250.00)
    ";
    $stmt = $pdo->prepare($query);
    $success = $stmt->execute([
        ':user_id' => $data->user_id,
        ':instructor_name' => $data->instructor_name,
        ':lesson_date' => $formatted_date,
        ':end_time' => $formatted_end_time
    ]);

    if ($success) {
        // Create a notification for the instructor
        $instStmt = $pdo->prepare("SELECT id FROM users WHERE name = :name AND role = 'instructor' LIMIT 1");
        $instStmt->execute([':name' => $data->instructor_name]);
        $instructor = $instStmt->fetch(PDO::FETCH_ASSOC);

        if ($instructor) {
            $notifQuery = "INSERT INTO notifications (user_id, message) VALUES (:user_id, :message)";
            $notifStmt = $pdo->prepare($notifQuery);
            $notifStmt->execute([
                ':user_id' => $instructor['id'],
                ':message' => "New lesson booked for " . date('M d, Y', $timestamp) . " at " . date('H:i', $timestamp)
            ]);
        }

        echo json_encode(["status" => "success", "message" => "Lesson booked successfully!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Failed to book lesson."]);
    }

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>