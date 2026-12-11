<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }
require_once '../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->vehicle_id)) {
    try {
        /** @var PDO $pdo */
        $instId = !empty($data->instructor_id) ? $data->instructor_id : null;

        // If we're assigning to an instructor, unassign any other vehicle they may have
        if ($instId) {
            $unassign = "UPDATE vehicles SET assigned_instructor_id = NULL WHERE assigned_instructor_id = :inst_id";
            $uStmt = $pdo->prepare($unassign);
            $uStmt->execute([':inst_id' => $instId]);
        }

        $query = "UPDATE vehicles SET assigned_instructor_id = :inst_id WHERE id = :v_id";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':inst_id', $instId);
        $stmt->bindParam(':v_id', $data->vehicle_id);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Vehicle assigned!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to assign."]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error."]);
    }
}
?>