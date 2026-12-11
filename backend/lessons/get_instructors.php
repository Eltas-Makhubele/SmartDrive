<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

try {
    /** @var PDO $pdo */

    // 1. Get all instructors with their new profile fields
    $query = "SELECT id, name, working_days, bio, car_model, experience_years
              FROM users
              WHERE role = 'instructor'
              ORDER BY name ASC";
    $stmt = $pdo->query($query);
    $instructors = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 2. Get all blocked dates
    $timeOffQuery = "SELECT instructor_name, blocked_date FROM instructor_time_off";
    $timeOffStmt = $pdo->query($timeOffQuery);
    $timeOffData = $timeOffStmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Attach blocked dates to each instructor
    foreach ($instructors as &$inst) {
        $inst['blocked_dates'] = [];
        foreach ($timeOffData as $off) {
            if ($off['instructor_name'] === $inst['name']) {
                $inst['blocked_dates'][] = $off['blocked_date']; // Format: YYYY-MM-DD
            }
        }
    }

    echo json_encode(["status" => "success", "instructors" => $instructors]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>