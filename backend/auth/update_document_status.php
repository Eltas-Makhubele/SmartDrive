<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once '../config/database.php';

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->document_id) && !empty($data->status)) {
    try {
        /** @var PDO $pdo */
        $query = "UPDATE learner_documents SET status = :status WHERE id = :id";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':status', $data->status);
        $stmt->bindParam(':id', $data->document_id);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Document status updated to " . $data->status]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to update document status."]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing document ID or status."]);
}
?>