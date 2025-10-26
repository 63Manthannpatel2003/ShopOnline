// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Item Listing JavaScript with Ajax

document.addEventListener('DOMContentLoaded', function() {
    checkSession();
    loadCategories();
    
    const listingForm = document.getElementById('listingForm');
    const categorySelect = document.getElementById('category');
    const newCategoryGroup = document.getElementById('newCategoryGroup');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Show/hide new category input
    categorySelect.addEventListener('change', function() {
        if (this.value === 'other') {
            newCategoryGroup.style.display = 'block';
            document.getElementById('newCategory').required = true;
        } else {
            newCategoryGroup.style.display = 'none';
            document.getElementById('newCategory').required = false;
        }
    });

    // Logout handler
    logoutBtn.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
    });

    listingForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const itemName = document.getElementById('itemName').value.trim();
        const category = document.getElementById('category').value;
        const newCategory = document.getElementById('newCategory').value.trim();
        const description = document.getElementById('description').value.trim();
        const startPrice = parseFloat(document.getElementById('startPrice').value) || 0;
        const reservePrice = parseFloat(document.getElementById('reservePrice').value);
        const buyNowPrice = parseFloat(document.getElementById('buyNowPrice').value);
        const duration = parseInt(document.getElementById('duration').value);
        const btnText = document.getElementById('listingBtnText');
        const messageDiv = document.getElementById('message');
        
        messageDiv.innerHTML = '';

        // Validation
        if (category === '') {
            messageDiv.innerHTML = '<div class="message message-error">Please select a category!</div>';
            return;
        }

        if (category === 'other') {
            if (!newCategory) {
                messageDiv.innerHTML = '<div class="message message-error">Please enter a new category name!</div>';
                return;
            }
            if (newCategory.length < 2) {
                messageDiv.innerHTML = '<div class="message message-error">Category name must be at least 2 characters!</div>';
                return;
            }
            if (!/^[a-zA-Z0-9\s\-&]+$/.test(newCategory)) {
                messageDiv.innerHTML = '<div class="message message-error">Category name can only contain letters, numbers, spaces, hyphens and ampersands!</div>';
                return;
            }
        }

        if (startPrice > reservePrice) {
            messageDiv.innerHTML = '<div class="message message-error">Start price must not be more than reserve price!</div>';
            return;
        }

        if (reservePrice >= buyNowPrice) {
            messageDiv.innerHTML = '<div class="message message-error">Reserve price must be less than buy-it-now price!</div>';
            return;
        }

        btnText.innerHTML = '<span class="loading"></span> Listing...';

        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'listing.php', true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                btnText.textContent = 'List Item';
                
                if (xhr.status === 200) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            messageDiv.innerHTML = '<div class="message message-success">' + response.message + '</div>';
                            listingForm.reset();
                            newCategoryGroup.style.display = 'none';
                            document.getElementById('newCategory').required = false;
                            // Reload categories to show the newly added one
                            loadCategories();
                            // Scroll to top to see success message
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        } else {
                            messageDiv.innerHTML = '<div class="message message-error">' + response.message + '</div>';
                        }
                    } catch (e) {
                        messageDiv.innerHTML = '<div class="message message-error">Error processing response</div>';
                    }
                } else {
                    messageDiv.innerHTML = '<div class="message message-error">Connection error. Please try again.</div>';
                }
            }
        };
        
        const finalCategory = category === 'other' ? newCategory : category;
        const data = 'itemName=' + encodeURIComponent(itemName) +
                    '&category=' + encodeURIComponent(finalCategory) +
                    '&description=' + encodeURIComponent(description) +
                    '&startPrice=' + startPrice +
                    '&reservePrice=' + reservePrice +
                    '&buyNowPrice=' + buyNowPrice +
                    '&duration=' + duration;
        
        xhr.send(data);
    });
});

function loadCategories() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'listing.php?action=getCategories', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (response.success) {
                    const categorySelect = document.getElementById('category');
                    const currentValue = categorySelect.value;
                    
                    // Clear all options except the first one (Select a category) and last one (Other)
                    const firstOption = categorySelect.options[0];
                    const lastOption = categorySelect.options[categorySelect.options.length - 1];
                    
                    // Clear the select
                    categorySelect.innerHTML = '';
                    
                    // Add back the first option
                    categorySelect.appendChild(lastOption);
                    
                    // Add all categories from the response (sorted alphabetically)
                    const sortedCategories = response.categories.sort();
                    sortedCategories.forEach(cat => {
                        const option = document.createElement('option');
                        option.value = cat;
                        option.textContent = cat;
                        categorySelect.appendChild(option);
                    });
                    
                    // Add back the "Other" option
                    categorySelect.appendChild(firstOption);
                    
                }
            } catch (e) {
                console.error('Error loading categories:', e);
            }
        }
    };
    
    xhr.send();
}

function checkSession() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'listing.php?action=checkSession', true);
    
    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (!response.loggedIn) {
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