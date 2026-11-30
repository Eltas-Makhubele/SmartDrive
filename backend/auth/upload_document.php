<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once '../config/database.php';

// Create a log file to catch hidden errors
$logFile = __DIR__ . '/upload_debug.log';
file_put_contents($logFile, "--- New Upload Attempt: " . date('Y-m-d H:i:s') . " ---\n", FILE_APPEND);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = isset($_POST['user_id']) ? $_POST['user_id'] : null;
    $doc_type = isset($_POST['doc_type']) ? $_POST['doc_type'] : null;

    if (!$user_id || !$doc_type) {
        file_put_contents($logFile, "Missing user_id or doc_type\n", FILE_APPEND);
        echo json_encode(["status" => "error", "message" => "Missing data."]);
        exit;
    }

    if (isset($_FILES['document']) && $_FILES['document']['error'] === UPLOAD_ERR_OK) {
        $fileTmpPath = $_FILES['document']['tmp_name'];
        $fileName = $_FILES['document']['name'];
        $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

        $allowedfileExtensions = array('jpg', 'jpeg', 'png', 'pdf');

        if (in_array($fileExtension, $allowedfileExtensions)) {
            $newFileName = 'doc_' . $user_id . '_' . time() . '.' . $fileExtension;

            // The absolute safest path
            $uploadFileDir = realpath(__DIR__ . '/../') . '/uploads/documents/';

            file_put_contents($logFile, "Target Directory: $uploadFileDir\n", FILE_APPEND);

            if (!is_dir($uploadFileDir)) {
                file_put_contents($logFile, "Directory does not exist. Attempting to create...\n", FILE_APPEND);
                if (!mkdir($uploadFileDir, 0777, true)) {
                    file_put_contents($logFile, "FAILED to create directory.\n", FILE_APPEND);
                }
            }

            $dest_path = $uploadFileDir . $newFileName;

            if(move_uploaded_file($fileTmpPath, $dest_path)) {
                file_put_contents($logFile, "File moved successfully to: $dest_path\n", FILE_APPEND);
                try {
                    /** @var PDO $pdo */
                    $query = "INSERT INTO learner_documents (user_id, doc_type, file_name) VALUES (:user_id, :doc_type, :file_name)";
                    $stmt = $pdo->prepare($query);
                    $stmt->bindParam(':user_id', $user_id);
                    $stmt->bindParam(':doc_type', $doc_type);
                    $stmt->bindParam(':file_name', $newFileName);

                    if ($stmt->execute()) {
                        file_put_contents($logFile, "Database insert successful.\n", FILE_APPEND);
                        echo json_encode(["status" => "success", "message" => "Document uploaded successfully!"]);
                    } else {
                        file_put_contents($logFile, "Database execute failed.\n", FILE_APPEND);
                        echo json_encode(["status" => "error", "message" => "Database error."]);
                    }
                } catch (PDOException $e) {
                    file_put_contents($logFile, "PDO Exception: " . $e->getMessage() . "\n", FILE_APPEND);
                    echo json_encode(["status" => "error", "message" => "Database exception."]);
                }
            } else {
                file_put_contents($logFile, "FAILED move_uploaded_file. Check folder permissions.\n", FILE_APPEND);
                echo json_encode(["status" => "error", "message" => "Error moving file. Check permissions."]);
            }
        } else {
            file_put_contents($logFile, "Invalid file type: $fileExtension\n", FILE_APPEND);
            echo json_encode(["status" => "error", "message" => "Invalid file type."]);
        }
    } else {
        $errorMsg = isset($_FILES['document']) ? $_FILES['document']['error'] : 'No file sent';
        file_put_contents($logFile, "Upload Error Code: $errorMsg\n", FILE_APPEND);
        echo json_encode(["status" => "error", "message" => "Upload error code: " . $errorMsg]);
    }
}
?>