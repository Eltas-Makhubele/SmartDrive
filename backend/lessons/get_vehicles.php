<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");
require_once '../config/database.php';

try {
    /** @var PDO $pdo */
    $query = "SELECT v.*, u.name AS instructor_name
              FROM vehicles v
              LEFT JOIN users u ON v.assigned_instructor_id = u.id
              ORDER BY v.make ASC";
    $stmt = $pdo->query($query);
    $vehicles = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(["status" => "success", "vehicles" => $vehicles]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error."]);
}
?>