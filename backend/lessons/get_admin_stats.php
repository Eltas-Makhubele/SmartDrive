<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

try {
    /** @var PDO $pdo */

    // 1. Get general stats
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM users WHERE role = 'student'");
    $totalStudents = $stmt->fetch()['total'];

    $stmt = $pdo->query("SELECT COUNT(*) as total FROM users WHERE role = 'instructor'");
    $totalInstructors = $stmt->fetch()['total'];

    $stmt = $pdo->query("SELECT COUNT(*) as total FROM lessons");
    $totalLessons = $stmt->fetch()['total'];

    // 2. Get total revenue
    $revenueStmt = $pdo->query("SELECT SUM(price) as total FROM lessons");
    $totalRevenue = $revenueStmt->fetch()['total'] ?: 0;

    // 3. Get recent bookings
    $query = "SELECT l.id, l.lesson_date, l.status, u.name AS student_name, l.instructor_name
              FROM lessons l
              JOIN users u ON l.user_id = u.id
              ORDER BY l.lesson_date DESC LIMIT 10";
    $stmt = $pdo->query($query);
    $recentBookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // 4. Get chart data (lessons per instructor)
    $chartQuery = "SELECT instructor_name, COUNT(*) as bookings FROM lessons GROUP BY instructor_name";
    $stmt = $pdo->query($chartQuery);
    $chartData = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "success",
        "stats" => [
            "students" => $totalStudents,
            "instructors" => $totalInstructors,
            "lessons" => $totalLessons,
            "revenue" => $totalRevenue
        ],
        "recentBookings" => $recentBookings,
        "chartData" => $chartData
    ]);

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>