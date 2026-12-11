<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
require_once '../config/database.php';

try {
    /** @var PDO $pdo */

    // Fetch instructors and their assigned vehicle
    $query = "SELECT u.id, u.name, u.working_days, u.bio, u.car_model, u.experience_years,
              v.make, v.model, v.registration, v.transmission
              FROM users u
              LEFT JOIN vehicles v ON v.assigned_instructor_id = u.id
              WHERE u.role = 'instructor'
              ORDER BY u.name ASC";
    $stmt = $pdo->query($query);
    $instructors = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Attach blocked dates
    $timeOffStmt = $pdo->query("SELECT instructor_name, blocked_date FROM instructor_time_off");
    $timeOffData = $timeOffStmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($instructors as &$inst) {
        $inst['blocked_dates'] = [];
        foreach ($timeOffData as $off) {
            if ($off['instructor_name'] === $inst['name']) {
                $inst['blocked_dates'][] = $off['blocked_date'];
            }
        }
    }

    echo json_encode(["status" => "success", "instructors" => $instructors]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>