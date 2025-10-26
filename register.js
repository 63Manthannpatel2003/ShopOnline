// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Registration JavaScript with Ajax

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    const messageDiv = document.getElementById('message');

    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('firstName').value.trim();
        const surname = document.getElementById('surname').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const btnText = document.getElementById('registerBtnText');
        
        messageDiv.innerHTML = '';

        // Client-side validation
        if (!firstName || !surname || !email || !password || !confirmPassword) {
            messageDiv.innerHTML = '<div class="message message-error">All fields are required!</div>';
            return;
        }

        if (password !== confirmPassword) {
            messageDiv.innerHTML = '<div class="message message-error">Passwords do not match!</div>';
            return;
        }

        // Email validation using regex
        const emailRegex = /^[a-zA-Z0-9!#$%&'*+\-/=?^_`{|}~.]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(email)) {
            messageDiv.innerHTML = '<div class="message message-error">Invalid email address format!</div>';
            return;
        }

        btnText.innerHTML = '<span class="loading"></span> Registering...';

        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'register.php', true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                btnText.textContent = 'Register';
                
                if (xhr.status === 200) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            messageDiv.innerHTML = '<div class="message message-success">' + response.message + '</div>';
                            setTimeout(() => {
                                window.location.href = 'bidding.htm';
                            }, 2000);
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
        
        const data = 'firstName=' + encodeURIComponent(firstName) +
                    '&surname=' + encodeURIComponent(surname) +
                    '&email=' + encodeURIComponent(email) +
                    '&password=' + encodeURIComponent(password) +
                    '&confirmPassword=' + encodeURIComponent(confirmPassword);
        
        xhr.send(data);
    });
});