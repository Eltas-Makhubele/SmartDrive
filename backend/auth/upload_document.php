<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = isset($_POST['user_id']) ? $_POST['user_id'] : null;
    $doc_type = isset($_POST['doc_type']) ? $_POST['doc_type'] : null;

    if (!$user_id || !$doc_type) {
        echo json_encode(["status" => "error", "message" => "User ID and Document Type are required."]);
        exit;
    }

    if (isset($_FILES['document']) && $_FILES['document']['error'] === UPLOAD_ERR_OK) {
        $fileTmpPath = $_FILES['document']['tmp_name'];
        $fileName = $_FILES['document']['name'];
        $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

        $allowedfileExtensions = array('jpg', 'jpeg', 'png', 'pdf');

        if (in_array($fileExtension, $allowedfileExtensions)) {
            $newFileName = 'doc_' . $user_id . '_' . time() . '.' . $fileExtension;

            $uploadFileDir = __DIR__ . '/../uploads/documents/';

            if (!is_dir($uploadFileDir)) {
                mkdir($uploadFileDir, 0777, true);
            }

            $dest_path = $uploadFileDir . $newFileName;

            if(move_uploaded_file($fileTmpPath, $dest_path)) {
                try {
                    /** @var PDO $pdo */

                    // 1. Insert the document into the database
                    $query = "INSERT INTO learner_documents (user_id, doc_type, file_name) VALUES (:user_id, :doc_type, :file_name)";
                    $stmt = $pdo->prepare($query);
                    $stmt->bindParam(':user_id', $user_id);
                    $stmt->bindParam(':doc_type', $doc_type);
                    $stmt->bindParam(':file_name', $newFileName);

                    if ($stmt->execute()) {

                        // 2. NEW: Fetch the student's name to put in the notification
                        $userStmt = $pdo->prepare("SELECT name FROM users WHERE id = :id");
                        $userStmt->execute([':id' => $user_id]);
                        $student = $userStmt->fetch(PDO::FETCH_ASSOC);
                        $studentName = $student ? $student['name'] : 'A student';

                        // 3. NEW: Find all Admins to notify them
                        $adminStmt = $pdo->query("SELECT id FROM users WHERE role = 'admin'");
                        $admins = $adminStmt->fetchAll(PDO::FETCH_ASSOC);

                        // 4. NEW: Send a notification to each Admin
                        if (count($admins) > 0) {
                            $notifQuery = "INSERT INTO notifications (user_id, message) VALUES (:admin_id, :message)";
                            $notifStmt = $pdo->prepare($notifQuery);

                            $message = "New document uploaded: " . $studentName . " uploaded their " . $doc_type . " for review.";

                            foreach ($admins as $admin) {
                                $notifStmt->execute([
                                    ':admin_id' => $admin['id'],
                                    ':message' => $message
                                ]);
                            }
                        }

                        echo json_encode(["status" => "success", "message" => "Document uploaded successfully!"]);
                    } else {
                        echo json_encode(["status" => "error", "message" => "Failed to save document to database."]);
                    }
                } catch (PDOException $e) {
                    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
                }
            } else {
                echo json_encode(["status" => "error", "message" => "Error moving uploaded file. Check folder permissions."]);
            }
        } else {
            echo json_encode(["status" => "error", "message" => "Invalid file type. Only JPG, PNG, and PDF are allowed."]);
        }
    } else {
        $errorMsg = isset($_FILES['document']) ? $_FILES['document']['error'] : 'No file sent';
        echo json_encode(["status" => "error", "message" => "Upload error code: " . $errorMsg]);
    }
}
?>