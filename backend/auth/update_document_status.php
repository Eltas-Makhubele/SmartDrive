<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once '../config/database.php';

// Create a debug log file
$logFile = __DIR__ . '/status_debug.log';
file_put_contents($logFile, "--- New Request: " . date('Y-m-d H:i:s') . " ---\n", FILE_APPEND);

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->document_id) && !empty($data->status)) {
    try {
        /** @var PDO $pdo */
        file_put_contents($logFile, "Received doc_id: " . $data->document_id . " | status: " . $data->status . "\n", FILE_APPEND);

        // 1. Get the document details
        $stmt = $pdo->prepare("SELECT user_id, doc_type FROM learner_documents WHERE id = :id LIMIT 1");
        $stmt->execute([':id' => $data->document_id]);
        $doc = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$doc) {
            file_put_contents($logFile, "ERROR: Document not found in database.\n", FILE_APPEND);
            echo json_encode(["status" => "error", "message" => "Document not found."]);
            exit;
        }

        file_put_contents($logFile, "Found doc. User ID: " . $doc['user_id'] . " | Type: " . $doc['doc_type'] . "\n", FILE_APPEND);

        // 2. Update the document status
        $query = "UPDATE learner_documents SET status = :status WHERE id = :id";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':status', $data->status);
        $stmt->bindParam(':id', $data->document_id);
        $stmt->execute();

        // 3. Send notification
        $message = "Your uploaded document '" . $doc['doc_type'] . "' has been " . strtolower($data->status) . " by the admin.";
        $notifQuery = "INSERT INTO notifications (user_id, message) VALUES (:user_id, :message)";
        $notifStmt = $pdo->prepare($notifQuery);

        $userId = (int)$doc['user_id'];
        $notifStmt->bindParam(':user_id', $userId, PDO::PARAM_INT);
        $notifStmt->bindParam(':message', $message);

        if ($notifStmt->execute()) {
            file_put_contents($logFile, "SUCCESS: Notification inserted for user_id $userId.\n", FILE_APPEND);
            echo json_encode(["status" => "success", "message" => "Document status updated and notification sent."]);
        } else {
            file_put_contents($logFile, "ERROR: Failed to insert notification.\n", FILE_APPEND);
            echo json_encode(["status" => "error", "message" => "Failed to send notification."]);
        }

    } catch (PDOException $e) {
        file_put_contents($logFile, "PDO EXCEPTION: " . $e->getMessage() . "\n", FILE_APPEND);
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    file_put_contents($logFile, "ERROR: Missing document_id or status.\n", FILE_APPEND);
    echo json_encode(["status" => "error", "message" => "Missing document ID or status."]);
}
?>