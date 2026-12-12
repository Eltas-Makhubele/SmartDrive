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

if (!empty($data->sender_id) && !empty($data->receiver_id) && !empty($data->message)) {
    try {
        /** @var PDO $pdo */
        $query = "INSERT INTO messages (sender_id, receiver_id, message) VALUES (:sender, :receiver, :msg)";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':sender', $data->sender_id, PDO::PARAM_INT);
        $stmt->bindParam(':receiver', $data->receiver_id, PDO::PARAM_INT);
        $stmt->bindParam(':msg', $data->message);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to send."]);
        }
    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing fields."]);
}
?>