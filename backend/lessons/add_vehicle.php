<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }
require_once '../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->make) && !empty($data->model) && !empty($data->registration)) {
    try {
        /** @var PDO $pdo */
        $query = "INSERT INTO vehicles (make, model, registration, transmission) VALUES (:make, :model, :reg, :trans)";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':make', $data->make);
        $stmt->bindParam(':model', $data->model);
        $stmt->bindParam(':reg', $data->registration);
        $trans = isset($data->transmission) ? $data->transmission : 'Manual';
        $stmt->bindParam(':trans', $trans);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Vehicle added!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to add vehicle."]);
        }
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            echo json_encode(["status" => "error", "message" => "Registration number already exists."]);
        } else {
            echo json_encode(["status" => "error", "message" => "Database error."]);
        }
    }
}
?>