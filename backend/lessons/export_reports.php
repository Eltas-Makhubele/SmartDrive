<?php
// We must NOT output any HTML or spaces before the headers for a CSV download
require_once '../config/database.php';

// Set headers to force the browser to download the file
header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename=smartdrive_bookings_' . date('Y-m-d') . '.csv');

// Open the output stream
$output = fopen('php://output', 'w');

// Add the column headers to the CSV
fputcsv($output, ['Booking ID', 'Student Name', 'Instructor Name', 'Date', 'Time', 'Status', 'Price (R)']);

try {
    /** @var PDO $pdo */

    // Fetch all lessons joined with the student's name
    $query = "SELECT l.id, u.name AS student_name, l.instructor_name, l.lesson_date, l.status, l.price
              FROM lessons l
              JOIN users u ON l.user_id = u.id
              ORDER BY l.lesson_date DESC";

    $stmt = $pdo->query($query);

    // Loop through the database results and write them to the CSV
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $date = date('Y-m-d', strtotime($row['lesson_date']));
        $time = date('H:i', strtotime($row['lesson_date']));
        $price = $row['price'] ? $row['price'] : '250.00'; // Fallback if price is null

        fputcsv($output, [
            $row['id'],
            $row['student_name'],
            $row['instructor_name'],
            $date,
            $time,
            $row['status'],
            $price
        ]);
    }
} catch (PDOException $e) {
    // If there's an error, write it to the CSV so you can see it in the file
    fputcsv($output, ['Error', $e->getMessage()]);
}

// Close the output stream
fclose($output);
exit;
?>