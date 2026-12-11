<?php

// Local XAMPP Credentials
$host = "127.0.0.1"; // or "localhost"
$port = 3306;
$dbname = "smartdrive";
$username = "root";
$password = ""; // Blank for XAMPP

try {
    /** @var PDO $pdo */
    $pdo = new PDO(
        "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4",
        $username,
        $password
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

} catch (PDOException $e) {
    die("Database connection failed: " . $e->getMessage());
}
?>