// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Bidding JavaScript with Ajax and Auto-refresh

let refreshInterval;

document.addEventListener('DOMContentLoaded', function() {
    checkSession();
    loadItems();
    
    // Auto-refresh every 5 seconds
    refreshInterval = setInterval(loadItems, 5000);
    
    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        clearInterval(refreshInterval);
        logout();
    });

    // Bid form handler
    const bidForm = document.getElementById('bidForm');
    bidForm.addEventListener('submit', function(e) {
        e.preventDefault();
        submitBid();
    });
});

function loadItems() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'bidding.php?action=getItems', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (response.success) {
                    displayItems(response.items);
                }
            } catch (e) {
                console.error('Error loading items');
            }
        }
    };
    
    xhr.send();
}

function displayItems(items) {
    const container = document.getElementById('itemsContainer');
    
    if (items.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 40px;">No items available for auction at the moment.</p>';
        return;
    }
    
    container.innerHTML = items.map(item => {
        const timeLeft = calculateTimeLeft(item.startDate, item.startTime, item.duration);
        
        let actionButtons = '';
        if (item.status === 'sold') {
            actionButtons = '<div class="item-status status-sold">✓ SOLD</div>';
        } else if (timeLeft <= 0) {
            actionButtons = `<div class="item-status status-expired">⏰ Time Expired</div>`;
        } else {
            actionButtons = `
                <div class="item-time">⏰ Time Left: ${formatTimeLeft(timeLeft)}</div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="openBidModal('${item.itemNumber}', ${item.currentBid})">
                        Place Bid
                    </button>
                    <button class="btn btn-success" onclick="buyItNow('${item.itemNumber}')">
                        Buy Now
                    </button>
                </div>
            `;
        }
        
        return `
            <div class="item-card">
                <div class="item-header">
                    <span class="item-number">#${item.itemNumber}</span>
                    <span class="item-category">${item.category}</span>
                </div>
                <h3 class="item-title">${item.itemName}</h3>
                <p class="item-description">${truncateText(item.description, 30)}</p>
                
                <div class="item-price">
                    <div>
                        <div class="price-label">Current Bid</div>
                        <div class="price-value">${parseFloat(item.currentBid).toFixed(2)}</div>
                    </div>
                    <div>
                        <div class="price-label">Buy Now</div>
                        <div class="price-value">${parseFloat(item.buyNowPrice).toFixed(2)}</div>
                    </div>
                </div>
                
                ${actionButtons}
            </div>
        `;
    }).join('');
}

function calculateTimeLeft(startDate, startTime, duration) {
    const start = new Date(startDate + ' ' + startTime);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);
    const now = new Date();
    return Math.floor((end - now) / 1000 / 60); // minutes
}

function formatTimeLeft(minutes) {
    if (minutes < 60) {
        return minutes + ' minutes';
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours + 'h ' + mins + 'm';
}

function truncateText(text, length) {
    return text.length > length ? text.substring(0, length) + '...' : text;
}

function openBidModal(itemNumber, currentBid) {
    document.getElementById('bidItemNumber').value = itemNumber;
    document.getElementById('bidAmount').value = '';
    document.getElementById('currentBidInfo').textContent = 
        'Current bid:  '+ parseFloat(currentBid).toFixed(2) + ' - Your bid must be higher';
    document.getElementById('bidMessage').innerHTML = '';
    document.getElementById('bidModal').classList.add('show');
}

function closeBidModal() {
    document.getElementById('bidModal').classList.remove('show');
}

function submitBid() {
    const itemNumber = document.getElementById('bidItemNumber').value;
    const bidAmount = parseFloat(document.getElementById('bidAmount').value);
    const btnText = document.getElementById('bidBtnText');
    const messageDiv = document.getElementById('bidMessage');
    
    btnText.innerHTML = '<span class="loading"></span> Placing...';
    messageDiv.innerHTML = '';

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'bidding.php', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            btnText.textContent = 'Place Bid';
            
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    console.log(response)
                    if (response.success) {
                        messageDiv.innerHTML = '<div class="message message-success">' + response.message + '</div>';
                        setTimeout(() => {
                            closeBidModal();
                            loadItems();
                        }, 1500);
                    } else {
                        messageDiv.innerHTML = '<div class="message message-error">' + response.message + '</div>';
                    }
                } catch (e) {
                    messageDiv.innerHTML = '<div class="message message-error">Error processing response</div>';
                }
            }
        }
    };
    
    xhr.send('action=placeBid&itemNumber=' + encodeURIComponent(itemNumber) + '&bidAmount=' + bidAmount);
}

function buyItNow(itemNumber) {
    if (!confirm('Are you sure you want to buy this item now?')) {
        return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'bidding.php', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                alert(response.message);
                if (response.success) {
                    loadItems();
                }
            } catch (e) {
                alert('Error processing request');
            }
        }
    };
    
    xhr.send('action=buyNow&itemNumber=' + encodeURIComponent(itemNumber));
}

function checkSession() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'bidding.php?action=checkSession', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (!response.loggedIn) {
                    clearInterval(refreshInterval);
                    window.location.href = 'login.htm';
                } else {
                    document.getElementById('userInfo').innerHTML = 
                        '<strong>Welcome, ' + response.firstName + '!</strong> (Customer ID: ' + response.customerId + ')';
                }
            } catch (e) {
                window.location.href = 'login.htm';
            }
        }
    };
    
    xhr.send();
}

function logout() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'login.php?action=logout', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            window.location.href = 'login.htm';
        }
    };
    
    xhr.send();
}