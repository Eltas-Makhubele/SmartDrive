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
        $query = "SELECT * FROM instructor_time_off WHERE instructor_name = :name ORDER BY blocked_date ASC";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':name', $instructor_name);
        $stmt->execute();
        $timeOff = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => "success", "time_off" => $timeOff]);
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error."]);
    }
}
?>