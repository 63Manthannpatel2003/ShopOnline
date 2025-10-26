<?php
// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Login Processing with Session Management

session_start();
header('Content-Type: application/json');
date_default_timezone_set('Australia/Melbourne');
// Handle logout
if (isset($_GET['action']) && $_GET['action'] === 'logout') {
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

// Handle login
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $password = isset($_POST['password']) ? $_POST['password'] : '';
    
    if (empty($email) || empty($password)) {
        echo json_encode(['success' => false, 'message' => 'Email and password are required!']);
        exit;
    }
    
    $xmlFile = '../../data/customer.xml';
    
    if (!file_exists($xmlFile)) {
        echo json_encode(['success' => false, 'message' => 'No customers registered yet!']);
        exit;
    }
    
    $xml = simplexml_load_file($xmlFile);
    
    foreach ($xml->customer as $customer) {
        if ((string)$customer->email === $email && (string)$customer->password === $password) {
            $_SESSION['customerId'] = (string)$customer->customerId;
            $_SESSION['firstName'] = (string)$customer->firstName;
            $_SESSION['email'] = (string)$customer->email;
            
            echo json_encode([
                'success' => true,
                'message' => 'Login successful! Redirecting...'
            ]);
            exit;
        }
    }
    
    echo json_encode(['success' => false, 'message' => 'Invalid email or password!']);
}
?>