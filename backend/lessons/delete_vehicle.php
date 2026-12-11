<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }
require_once '../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->id)) {
    try {
        /** @var PDO $pdo */
        $stmt = $pdo->prepare("DELETE FROM vehicles WHERE id = :id");
        $stmt->bindParam(':id', $data->id);
        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Vehicle removed."]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error."]);
    }
}
?>