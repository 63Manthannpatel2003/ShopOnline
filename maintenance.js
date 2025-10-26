// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Maintenance JavaScript with Ajax

document.addEventListener('DOMContentLoaded', function() {
    checkSession();
    
    const processBtn = document.getElementById('processBtn');
    const reportBtn = document.getElementById('reportBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    processBtn.addEventListener('click', processAuctions);
    reportBtn.addEventListener('click', generateReport);
    
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });
});

function processAuctions() {
    const btnText = document.getElementById('processBtnText');
    const messageDiv = document.getElementById('message');
    
    btnText.innerHTML = '<span class="loading"></span> Processing...';
    messageDiv.innerHTML = '';

    const xhr = new XMLHttpRequest();
    xhr.open('POST', 'process_auction.php', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            btnText.textContent = 'Process Auction Items';
            
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        messageDiv.innerHTML = '<div class="message message-success">' + response.message + '</div>';
                    } else {
                        messageDiv.innerHTML = '<div class="message message-error">' + response.message + '</div>';
                    }
                } catch (e) {
                    messageDiv.innerHTML = '<div class="message message-error">Error processing response</div>';
                }
            }
        }
    };
    
    xhr.send('action=process');
}

function generateReport() {
    const btnText = document.getElementById('reportBtnText');
    const messageDiv = document.getElementById('message');
    
    btnText.innerHTML = '<span class="loading"></span> Generating...';
    messageDiv.innerHTML = '';

    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'maintenance.php?action=report', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
            btnText.textContent = 'Generate Report';
            
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    if (response.success) {
                        displayReport(response);
                        messageDiv.innerHTML = '<div class="message message-success">Report generated successfully!</div>';
                    } else {
                        messageDiv.innerHTML = '<div class="message message-info">' + response.message + '</div>';
                    }
                } catch (e) {
                    // Try to display as HTML (XSLT output)
                    document.getElementById('reportContainer').innerHTML = xhr.responseText;
                    document.getElementById('reportContainer').style.display = 'block';
                }
            }
        }
    };
    
    xhr.send();
}

function displayReport(data) {
    const statsContainer = document.getElementById('statsContainer');
    const reportContainer = document.getElementById('reportContainer');
    
    // Display statistics
    statsContainer.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${data.soldCount}</div>
            <div class="stat-label">Sold Items</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${data.failedCount}</div>
            <div class="stat-label">Failed Items</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${parseFloat(data.revenue).toFixed(2)}</div>
            <div class="stat-label">Total Revenue</div>
        </div>
    `;
    statsContainer.style.display = 'grid';
    
    // Display table
    if (data.items && data.items.length > 0) {
        let tableHtml = `
            <div class="table-responsive">
                <table>
                    <thead>
                        <tr>
                            <th>Item #</th>
                            <th>Item Name</th>
                            <th>Category</th>
                            <th>Seller ID</th>
                            <th>Buyer ID</th>
                            <th>Final Price</th>
                            <th>Reserve Price</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        data.items.forEach(item => {
            const badgeClass = item.status === 'sold' ? 'badge-success' : 'badge-failed';
            tableHtml += `
                <tr>
                    <td>${item.itemNumber}</td>
                    <td>${item.itemName}</td>
                    <td>${item.category}</td>
                    <td>${item.sellerId}</td>
                    <td>${item.bidderId || 'N/A'}</td>
                    <td>${parseFloat(item.currentBid).toFixed(2)}</td>
                    <td>${parseFloat(item.reservePrice).toFixed(2)}</td>
                    <td><span class="badge ${badgeClass}">${item.status.toUpperCase()}</span></td>
                </tr>
            `;
        });
        
        tableHtml += `
                    </tbody>
                </table>
            </div>
        `;
        
        reportContainer.innerHTML = tableHtml;
        reportContainer.style.display = 'block';
    } else {
        reportContainer.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 20px;">No sold or failed items to display.</p>';
        reportContainer.style.display = 'block';
    }
}

function checkSession() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'maintenance.php?action=checkSession', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (!response.loggedIn) {
                    window.location.href = 'login.htm';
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