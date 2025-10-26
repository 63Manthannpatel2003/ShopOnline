<?php
// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Registration Processing with XML Management

session_start();
header('Content-Type: application/json');
date_default_timezone_set('Australia/Melbourne');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $firstName = isset($_POST['firstName']) ? trim($_POST['firstName']) : '';
    $surname = isset($_POST['surname']) ? trim($_POST['surname']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $password = isset($_POST['password']) ? $_POST['password'] : '';
    $confirmPassword = isset($_POST['confirmPassword']) ? $_POST['confirmPassword'] : '';
    
    // Validation
    if (empty($firstName) || empty($surname) || empty($email) || empty($password) || empty($confirmPassword)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required!']);
        exit;
    }
    
    if ($password !== $confirmPassword) {
        echo json_encode(['success' => false, 'message' => 'Passwords do not match!']);
        exit;
    }
    
    // Email validation
    $emailRegex = '/^[a-zA-Z0-9!#$%&\'*+\-\/=?^_`{|}~.]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/';
    if (!preg_match($emailRegex, $email)) {
        echo json_encode(['success' => false, 'message' => 'Invalid email address format!']);
        exit;
    }
    
    $xmlFile = '../../data/customer.xml';
    
    // Check if directory exists, create if not
    $directory = dirname($xmlFile);
    if (!file_exists($directory)) {
        mkdir($directory, 0777, true);
    }
    
    // Check if XML exists and load it
    if (file_exists($xmlFile)) {
        $xml = simplexml_load_file($xmlFile);
        
        // Check for unique email
        foreach ($xml->customer as $customer) {
            if ((string)$customer->email === $email) {
                echo json_encode(['success' => false, 'message' => 'Email address already registered!']);
                exit;
            }
        }
        
        // Generate customer ID
        $lastCustomer = $xml->customer[count($xml->customer) - 1];
        $lastId = (string)$lastCustomer->customerId;
        $numericPart = intval(substr($lastId, 1)) + 1;
        $customerId = 'C' . str_pad($numericPart, 3, '0', STR_PAD_LEFT);
    } else {
        // Create new XML structure
        $xml = new SimpleXMLElement('<?xml version="1.0" encoding="UTF-8"?><customers></customers>');
        $customerId = 'C001';
    }
    
    // Add new customer
    $customer = $xml->addChild('customer');
    $customer->addChild('customerId', $customerId);
    $customer->addChild('firstName', htmlspecialchars($firstName));
    $customer->addChild('surname', htmlspecialchars($surname));
    $customer->addChild('email', htmlspecialchars($email));
    $customer->addChild('password', $password);
    
    // Save XML
    $dom = new DOMDocument('1.0');
    $dom->preserveWhiteSpace = false;
    $dom->formatOutput = true;
    $dom->loadXML($xml->asXML());
    
    if (!$dom->save($xmlFile)) {
        echo json_encode(['success' => false, 'message' => 'Failed to save registration data!']);
        exit;
    }
    
    // Send welcome email
    $to = $email;
    $subject = "Welcome to ShopOnline!";
$to = $email;
$subject = "Welcome to ShopOnline!";
$message = "Dear $firstName,\n\nWelcome to ShopOnline! Your customer ID is $customerId and your password is $password.\n\nThank you for registering!\n\nBest regards,\nShopOnline Team";

$headers = "From: registration@shoponline.com.au\r\n";
$headers .= "Reply-To: registration@shoponline.com.au\r\n";
$headers .= "X-Mailer: PHP/" . phpversion() . "\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    
    mail($to, $subject, $message, $headers);
    
    // Set session
    $_SESSION['customerId'] = $customerId;
    $_SESSION['firstName'] = $firstName;
    $_SESSION['email'] = $email;
    
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful! Welcome email sent to ' . $email
    ]);
}
?>