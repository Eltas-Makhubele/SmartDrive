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

if (!empty($data->vehicle_id) && !empty($data->status)) {
    try {
        /** @var PDO $pdo */

        // 1. Get the vehicle and instructor details
        $query = "SELECT v.make, v.model, v.registration, v.assigned_instructor_id
                  FROM vehicles v WHERE v.id = :id LIMIT 1";
        $stmt = $pdo->prepare($query);
        $stmt->execute([':id' => $data->vehicle_id]);
        $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$vehicle) {
            echo json_encode(["status" => "error", "message" => "Vehicle not found."]);
            exit;
        }

        // 2. Update the status
        $updateQuery = "UPDATE vehicles SET status = :status WHERE id = :id";
        $updateStmt = $pdo->prepare($updateQuery);
        $updateStmt->bindParam(':status', $data->status);
        $updateStmt->bindParam(':id', $data->vehicle_id);

        if ($updateStmt->execute()) {

            // 3. If an instructor is assigned, send them a notification
            if (!empty($vehicle['assigned_instructor_id'])) {
                $vehicleName = $vehicle['make'] . ' ' . $vehicle['model'] . ' (' . $vehicle['registration'] . ')';

                if ($data->status === 'Out of Order') {
                    $message = "⚠️ VEHICLE ALERT: Your assigned vehicle, the " . $vehicleName . ", has been reported as OUT OF ORDER. Please contact the admin.";
                } else {
                    $message = "✅ VEHICLE FIXED: Your assigned vehicle, the " . $vehicleName . ", has been repaired and is now AVAILABLE.";
                }

                $notifQuery = "INSERT INTO notifications (user_id, message) VALUES (:user_id, :message)";
                $notifStmt = $pdo->prepare($notifQuery);
                $notifStmt->execute([
                    ':user_id' => $vehicle['assigned_instructor_id'],
                    ':message' => $message
                ]);
            }

            echo json_encode(["status" => "success", "message" => "Vehicle status updated!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to update vehicle status."]);
        }

    } catch (PDOException $e) {
        echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Missing vehicle ID or status."]);
}
?>