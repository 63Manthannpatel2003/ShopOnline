<?php
// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Process Expired Auctions

session_start();
header('Content-Type: application/json');
date_default_timezone_set('Australia/Melbourne');
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'process') {
    $xmlFile = '../../data/auction.xml';
    
    if (!file_exists($xmlFile)) {
        echo json_encode(['success' => false, 'message' => 'No items to process!']);
        exit;
    }
    
    $xml = simplexml_load_file($xmlFile);
    $processedCount = 0;
    
    foreach ($xml->item as $item) {
        if ((string)$item->status === 'in_progress') {
            // Calculate time left
            $startDateTime = strtotime((string)$item->startDate . ' ' . (string)$item->startTime);
            $duration = intval($item->duration);
            $endDateTime = $startDateTime + ($duration * 3600); // Convert hours to seconds
            $currentDateTime = time();
            
            $timeLeft = $endDateTime - $currentDateTime;
            
            // If time expired, update status
            if ($timeLeft <= 0) {
                $currentBid = floatval($item->currentBid->amount);
                $reservePrice = floatval($item->reservePrice);
                
                if ($currentBid >= $reservePrice) {
                    $item->status = 'sold';
                } else {
                    $item->status = 'failed';
                }
                
                $processedCount++;
            }
        }
    }
    
    // Save XML
    $dom = new DOMDocument('1.0');
    $dom->preserveWhiteSpace = false;
    $dom->formatOutput = true;
    $dom->loadXML($xml->asXML());
    $dom->save($xmlFile);
    
    echo json_encode([
        'success' => true,
        'message' => "Processing complete! $processedCount item(s) processed."
    ]);
}
?>