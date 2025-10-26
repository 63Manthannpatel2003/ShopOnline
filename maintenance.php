<?php
// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Maintenance and Reporting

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

// Generate report
if (isset($_GET['action']) && $_GET['action'] === 'report') {
    $xmlFile = '../../data/auction.xml';
    
    if (!file_exists($xmlFile)) {
        echo json_encode(['success' => false, 'message' => 'No items to report!']);
        exit;
    }
    
    $xml = simplexml_load_file($xmlFile);
    $soldItems = [];
    $failedItems = [];
    $soldCount = 0;
    $failedCount = 0;
    $revenue = 0;
    
    // Collect sold and failed items
    foreach ($xml->item as $item) {
        if ((string)$item->status === 'sold') {
            $soldPrice = floatval($item->currentBid->amount);
            $revenue += $soldPrice * 0.04; // 4% commission
            $soldCount++;
            
            $soldItems[] = [
                'itemNumber' => (string)$item->itemNumber,
                'itemName' => (string)$item->itemName,
                'category' => (string)$item->category,
                'sellerId' => (string)$item->sellerId,
                'bidderId' => (string)$item->currentBid->bidderId,
                'currentBid' => $soldPrice,
                'reservePrice' => floatval($item->reservePrice),
                'status' => 'sold'
            ];
        } elseif ((string)$item->status === 'failed') {
            $reservePrice = floatval($item->reservePrice);
            $revenue += $reservePrice * 0.01; // 1% penalty
            $failedCount++;
            
            $failedItems[] = [
                'itemNumber' => (string)$item->itemNumber,
                'itemName' => (string)$item->itemName,
                'category' => (string)$item->category,
                'sellerId' => (string)$item->sellerId,
                'bidderId' => (string)$item->currentBid->bidderId ?: 'N/A',
                'currentBid' => floatval($item->currentBid->amount),
                'reservePrice' => $reservePrice,
                'status' => 'failed'
            ];
        }
    }
    
    // Remove sold and failed items
    $newXml = new SimpleXMLElement('<?xml version="1.0" encoding="UTF-8"?><auction></auction>');
    foreach ($xml->item as $item) {
        if ((string)$item->status === 'in_progress') {
            $newItem = $newXml->addChild('item');
            foreach ($item as $key => $value) {
                if ($key === 'currentBid') {
                    $currentBid = $newItem->addChild('currentBid');
                    $currentBid->addChild('bidderId', (string)$value->bidderId);
                    $currentBid->addChild('amount', (string)$value->amount);
                } else {
                    $newItem->addChild($key, (string)$value);
                }
            }
        }
    }
    
    // Save updated XML
    $dom = new DOMDocument('1.0');
    $dom->preserveWhiteSpace = false;
    $dom->formatOutput = true;
    $dom->loadXML($newXml->asXML());
    $dom->save($xmlFile);
    
    $allItems = array_merge($soldItems, $failedItems);
    
    echo json_encode([
        'success' => true,
        'soldCount' => $soldCount,
        'failedCount' => $failedCount,
        'revenue' => $revenue,
        'items' => $allItems
    ]);
}
?>