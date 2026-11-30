<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

$user_id = isset($_GET['user_id']) ? $_GET['user_id'] : null;

try {
    /** @var PDO $pdo */
    if ($user_id) {
        // Get documents for a specific user (Learner view)
        $query = "SELECT * FROM learner_documents WHERE user_id = :user_id ORDER BY uploaded_at DESC";
        $stmt = $pdo->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
    } else {
        // Get all documents (Admin/Instructor view)
        $query = "SELECT d.*, u.name AS student_name, u.email AS student_email 
                  FROM learner_documents d 
                  JOIN users u ON d.user_id = u.id 
                  ORDER BY d.uploaded_at DESC";
        $stmt = $pdo->prepare($query);
    }

    $stmt->execute();
    $documents = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["status" => "success", "documents" => $documents]);
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>