<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

try {
    /** @var PDO $pdo */
    $query = "SELECT id, name, working_days FROM users WHERE role = 'instructor' ORDER BY name ASC";
    $stmt = $pdo->prepare($query);
    $stmt->execute();

    $instructors = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["status" => "success", "instructors" => $instructors]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>