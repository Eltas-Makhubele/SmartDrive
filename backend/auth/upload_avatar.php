<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $user_id = isset($_POST['user_id']) ? $_POST['user_id'] : null;

    if (!$user_id) {
        echo json_encode(["status" => "error", "message" => "User ID is required."]);
        exit;
    }

    if (isset($_FILES['avatar']) && $_FILES['avatar']['error'] === UPLOAD_ERR_OK) {
        $fileTmpPath = $_FILES['avatar']['tmp_name'];
        $fileName = $_FILES['avatar']['name'];
        $fileSize = $_FILES['avatar']['size'];
        $fileType = $_FILES['avatar']['type'];

        $fileNameCmps = explode(".", $fileName);
        $fileExtension = strtolower(end($fileNameCmps));

        // Allowed file types
        $allowedfileExtensions = array('jpg', 'gif', 'png', 'jpeg');

        if (in_array($fileExtension, $allowedfileExtensions)) {
            // Generate a unique file name to prevent overwriting
            $newFileName = 'avatar_' . $user_id . '_' . time() . '.' . $fileExtension;
            $uploadFileDir = '../uploads/';
            $dest_path = $uploadFileDir . $newFileName;

            if(move_uploaded_file($fileTmpPath, $dest_path)) {
                try {
                    /** @var PDO $pdo */
                    // Save the file name to the database
                    $query = "UPDATE users SET avatar = :avatar WHERE id = :id";
                    $stmt = $pdo->prepare($query);
                    $stmt->bindParam(':avatar', $newFileName);
                    $stmt->bindParam(':id', $user_id);

                    if ($stmt->execute()) {
                        echo json_encode([
                            "status" => "success",
                            "message" => "Avatar uploaded successfully!",
                            "avatar_url" => "http://localhost/smartdrive/backend/uploads/" . $newFileName
                        ]);
                    } else {
                        echo json_encode(["status" => "error", "message" => "Failed to save avatar to database."]);
                    }
                } catch (PDOException $e) {
                    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
                }
            } else {
                echo json_encode(["status" => "error", "message" => "There was an error moving the uploaded file."]);
            }
        } else {
            echo json_encode(["status" => "error", "message" => "Upload failed. Allowed file types: jpg, jpeg, png, gif."]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "No file uploaded or there was an upload error."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Invalid request method."]);
}
?>