<?php
// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Bidding and Buy Now Processing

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

// Get items
if (isset($_GET['action']) && $_GET['action'] === 'getItems') {
    $xmlFile = '../../data/auction.xml';
    $items = [];
    
    if (file_exists($xmlFile)) {
        $xml = simplexml_load_file($xmlFile);
        
        foreach ($xml->item as $item) {
            $items[] = [
                'itemNumber' => (string)$item->itemNumber,
                'itemName' => (string)$item->itemName,
                'category' => (string)$item->category,
                'description' => (string)$item->description,
                'buyNowPrice' => (string)$item->buyNowPrice,
                'currentBid' => (string)$item->currentBid->amount,
                'status' => (string)$item->status,
                'startDate' => (string)$item->startDate,
                'startTime' => (string)$item->startTime,
                'duration' => (string)$item->duration
            ];
        }
    }
    
    echo json_encode(['success' => true, 'items' => $items]);
    exit;
}

// Place bid
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'placeBid') {
    if (!isset($_SESSION['customerId'])) {
        echo json_encode(['success' => false, 'message' => 'Please login first!']);
        exit;
    }
    
    $itemNumber = isset($_POST['itemNumber']) ? trim($_POST['itemNumber']) : '';
    $bidAmount = isset($_POST['itemNumber']) ? floatval($_POST['bidAmount']) : 0;
    $bidderId = $_SESSION['customerId'];
    
    $xmlFile = '../../data/auction.xml';
    
    if (!file_exists($xmlFile)) {
        echo json_encode(['success' => false, 'message' => 'No items available!']);
        exit;
    }
    
    $xml = simplexml_load_file($xmlFile);
    $found = false;
    
    foreach ($xml->item as $item) {
        if ((string)$item->itemNumber === $itemNumber) {
            $found = true;
            
            // Check if item is sold
            if ((string)$item->status === 'sold') {
                echo json_encode(['success' => false, 'message' => 'Sorry, this item has already been sold!']);
                exit;
            }
            
            // Check if bid is higher than current bid
            $currentBid = floatval($item->currentBid->amount);
            if ($bidAmount <= $currentBid) {
                $message = 'Sorry, your bid must be higher than the current bid of  ' . (number_format($currentBid, 2));
                echo json_encode(['success' => false, 'message' => $message]);
                exit;
            }
            
            // Update bid
            $item->currentBid->bidderId = $bidderId;
            $item->currentBid->amount = $bidAmount;
            
            // Save XML
            $dom = new DOMDocument('1.0');
            $dom->preserveWhiteSpace = false;
            $dom->formatOutput = true;
            $dom->loadXML($xml->asXML());
            $dom->save($xmlFile);
            
            echo json_encode(['success' => true, 'message' => 'Thank you! Your bid is recorded in ShopOnline.']);
            exit;
        }
    }
    
    if (!$found) {
        echo json_encode(['success' => false, 'message' => 'Item not found!']);
    }
    exit;
}

// Buy it now
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'buyNow') {
    if (!isset($_SESSION['customerId'])) {
        echo json_encode(['success' => false, 'message' => 'Please login first!']);
        exit;
    }
    
    $itemNumber = isset($_POST['itemNumber']) ? trim($_POST['itemNumber']) : '';;
    $buyerId = $_SESSION['customerId'];
    
    $xmlFile = '../../data/auction.xml';
    
    if (!file_exists($xmlFile)) {
        echo json_encode(['success' => false, 'message' => 'No items available!']);
        exit;
    }
    
    $xml = simplexml_load_file($xmlFile);
    $found = false;
    
    foreach ($xml->item as $item) {
        if ((string)$item->itemNumber === $itemNumber) {
            $found = true;
            
            // Check if item is already sold
            if ((string)$item->status === 'sold') {
                echo json_encode(['success' => false, 'message' => 'Sorry, this item has already been sold!']);
                exit;
            }
            
            // Update item
            $item->currentBid->bidderId = $buyerId;
            $item->currentBid->amount = (string)$item->buyNowPrice;
            $item->status = 'sold';
            
            // Save XML
            $dom = new DOMDocument('1.0');
            $dom->preserveWhiteSpace = false;
            $dom->formatOutput = true;
            $dom->loadXML($xml->asXML());
            $dom->save($xmlFile);
            
            echo json_encode(['success' => true, 'message' => 'Thank you for purchasing this item!']);
            exit;
        }
    }
    
    if (!$found) {
        echo json_encode(['success' => false, 'message' => 'Item not found!']);
    }
    exit;
}
?>