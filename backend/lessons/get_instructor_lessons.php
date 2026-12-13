<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

$instructor_name = isset($_GET['instructor_name']) ? $_GET['instructor_name'] : null;

if ($instructor_name) {
    try {
        /** @var PDO $pdo */

        // 1. Fetch Lessons
        $query = "SELECT l.id, l.lesson_date, l.end_time, l.status, l.skills_taught, l.user_id AS student_id,
                  u.name AS student_name, u.avatar AS student_avatar, u.blood_type, u.medical_conditions, u.emergency_contact_name, u.emergency_contact_phone
                  FROM lessons l
                  JOIN users u ON l.user_id = u.id
                  WHERE l.instructor_name = :instructor_name
                  ORDER BY l.lesson_date ASC";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':instructor_name', $instructor_name);
        $stmt->execute();
        $lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // 2. Fetch Ratings
        $ratingQuery = "SELECT AVG(rating) as average_rating, COUNT(id) as total_reviews
                        FROM reviews WHERE instructor_name = :instructor_name";
        $ratingStmt = $pdo->prepare($ratingQuery);
        $ratingStmt->bindParam(':instructor_name', $instructor_name);
        $ratingStmt->execute();
        $ratingData = $ratingStmt->fetch(PDO::FETCH_ASSOC);

        $average_rating = $ratingData['average_rating'] ? round($ratingData['average_rating'], 1) : 0;
        $total_reviews = $ratingData['total_reviews'];

        // 3. Fetch Reviews
        $reviewsQuery = "SELECT r.rating, r.comment, r.created_at, u.name AS student_name
                         FROM reviews r
                         JOIN users u ON r.student_id = u.id
                         WHERE r.instructor_name = :instructor_name
                         ORDER BY r.created_at DESC";
        $reviewsStmt = $pdo->prepare($reviewsQuery);
        $reviewsStmt->bindParam(':instructor_name', $instructor_name);
        $reviewsStmt->execute();
        $reviews = $reviewsStmt->fetchAll(PDO::FETCH_ASSOC);

        // 4. Calculate Total Earnings
        $earningsQuery = "SELECT SUM(price) as total FROM lessons WHERE instructor_name = :instructor_name";
        $earningsStmt = $pdo->prepare($earningsQuery);
        $earningsStmt->bindParam(':instructor_name', $instructor_name);
        $earningsStmt->execute();
        $totalEarnings = $earningsStmt->fetch()['total'] ?: 0;

        // 5. NEW: Fetch Monthly Earnings for Chart
        $chartQuery = "SELECT
                        DATE_FORMAT(lesson_date, '%b %Y') as month_label,
                        DATE_FORMAT(lesson_date, '%Y-%m') as sort_month,
                        SUM(price) as earnings,
                        COUNT(*) as lessons_count
                       FROM lessons
                       WHERE instructor_name = :instructor_name AND status = 'Completed'
                       GROUP BY sort_month, month_label
                       ORDER BY sort_month ASC";
        $chartStmt = $pdo->prepare($chartQuery);
        $chartStmt->bindParam(':instructor_name', $instructor_name);
        $chartStmt->execute();
        $chartData = $chartStmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "status" => "success",
            "lessons" => $lessons,
            "average_rating" => $average_rating,
            "total_reviews" => $total_reviews,
            "reviews" => $reviews,
            "total_earnings" => $totalEarnings,
            "chart_data" => $chartData // <-- Send the chart data to React
        ]);

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Instructor name is required."]);
}
?>