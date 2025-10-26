<?php
// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Item Listing Processing

session_start();
header('Content-Type: application/json');
date_default_timezone_set('Australia/Melbourne');

// Check session
if (isset($_GET['action']) && $_GET['action'] === 'checkSession') {
    if (!isset($_SESSION['customerId'])) {
        echo json_encode(['loggedIn' => false]);
    } else {
        echo json_encode([
            'loggedIn' => true,
            'customerId' => $_SESSION['customerId'],
            'firstName' => $_SESSION['firstName']
        ]);
    }
    exit;
}

// Get categories
if (isset($_GET['action']) && $_GET['action'] === 'getCategories') {
    $xmlFile = '../../data/auction.xml';
    $categories = [];
    
    if (file_exists($xmlFile)) {
        $xml = simplexml_load_file($xmlFile);
        foreach ($xml->item as $item) {
            $category = (string)$item->category;
            if (!in_array($category, $categories)) {
                $categories[] = $category;
            }
        }
    }
    
    echo json_encode(['success' => true, 'categories' => $categories]);
    exit;
}

// Handle listing
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['customerId'])) {
        echo json_encode(['success' => false, 'message' => 'Please login first!']);
        exit;
    }
    
    $itemName = isset($_POST['itemName']) ? trim($_POST['itemName']) : '';
    $category = isset($_POST['category']) ? trim($_POST['category']) : '';
    $description = isset($_POST['description']) ? trim($_POST['description']) : '';
    $startPrice = isset($_POST['startPrice']) ? floatval($_POST['startPrice']) : 0;
    $reservePrice = isset($_POST['reservePrice']) ? floatval($_POST['reservePrice']) : 0;
    $buyNowPrice = isset($_POST['buyNowPrice']) ? floatval($_POST['buyNowPrice']) : 0;
    $duration = isset($_POST['duration']) ? intval($_POST['duration']) : 0;
    // Validation
    if (empty($itemName) || empty($category) || empty($description)) {
        echo json_encode(['success' => false, 'message' => 'All fields are required!']);
        exit;
    }
    
    if ($startPrice > $reservePrice) {
        echo json_encode(['success' => false, 'message' => 'Start price must not be more than reserve price!']);
        exit;
    }
    
    if ($reservePrice >= $buyNowPrice) {
        echo json_encode(['success' => false, 'message' => 'Reserve price must be less than buy-it-now price!']);
        exit;
    }
    
    $xmlFile = '../../data/auction.xml';
    
    // Load or create XML
    if (file_exists($xmlFile)) {
        $xml = simplexml_load_file($xmlFile);
        
        // Generate item number
        $lastItem = $xml->item[count($xml->item) - 1];
        $lastId = (string)$lastItem->itemNumber;
        $numericPart = intval(substr($lastId, 1)) + 1;
        $itemNumber = 'I' . str_pad($numericPart, 4, '0', STR_PAD_LEFT);
    } else {
        $xml = new SimpleXMLElement('<?xml version="1.0" encoding="UTF-8"?><auction></auction>');
        $itemNumber = 'I0001';
    }
    
    // Get current date and time
    $startDate = date('Y-m-d');
    $startTime = date('H:i:s');
    
    // Add new item
    $item = $xml->addChild('item');
    $item->addChild('itemNumber', $itemNumber);
    $item->addChild('sellerId', $_SESSION['customerId']);
    $item->addChild('itemName', htmlspecialchars($itemName));
    $item->addChild('category', htmlspecialchars($category));
    $item->addChild('description', htmlspecialchars($description));
    $item->addChild('startPrice', $startPrice);
    $item->addChild('reservePrice', $reservePrice);
    $item->addChild('buyNowPrice', $buyNowPrice);
    $item->addChild('duration', $duration);
    $item->addChild('startDate', $startDate);
    $item->addChild('startTime', $startTime);
    $item->addChild('status', 'in_progress');
    
    $currentBid = $item->addChild('currentBid');
    $currentBid->addChild('bidderId', '');
    $currentBid->addChild('amount', $startPrice);
    
    // Save XML
    $dom = new DOMDocument('1.0');
    $dom->preserveWhiteSpace = false;
    $dom->formatOutput = true;
    $dom->loadXML($xml->asXML());
    $dom->save($xmlFile);
    
    echo json_encode([
        'success' => true,
        'message' => "Thank you! Your item has been listed in ShopOnline. The item number is $itemNumber, and the bidding starts now: $startTime on $startDate."
    ]);
}
?>