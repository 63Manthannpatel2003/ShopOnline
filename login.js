// Student Name: Manthan Patel
// Student ID: s105974663
// File Desription: Login JavaScript with Ajax

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const messageDiv = document.getElementById('message');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btnText = document.getElementById('loginBtnText');
        
        btnText.innerHTML = '<span class="loading"></span> Logging in...';
        messageDiv.innerHTML = '';

        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'login.php', true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                btnText.textContent = 'Login';
                
                if (xhr.status === 200) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            messageDiv.innerHTML = '<div class="message message-success">' + response.message + '</div>';
                            setTimeout(() => {
                                window.location.href = './bidding.htm';
                            }, 1000);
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
        
        xhr.send('email=' + encodeURIComponent(email) + '&password=' + encodeURIComponent(password));
    });
});