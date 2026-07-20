const loginForm = document.getElementById('login-form');
const signinForm = document.getElementById('signin-form');


if(loginForm){
    loginForm.addEventListener('submit',function(event){
        event.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        if(!username || !password){
            alert('Please enter both username and password.');
            return;
        }

        const savedUser = localStorage.getItem('registeredUser');
        const savedPass = localStorage.getItem('registeredPass');

        if(!savedUser){
            alert('No account found. Please register first');
            return;
        }

        if(username !== savedUser || password !== savedPass){
            alert('Incorrect username or password.');
        }

        localStorage.setItem('loggedIn','true');
        localStorage.setItem('currentUser',username);

        window.location.href = 'index.html';


    });
}



if(signinForm){
    signinForm.addEventListener('submit',function(event){
        event.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if(!username||!password){
            alert('Please choose a username and password');
            return;
        }

        localStorage.setItem('registeredUser',username);
        localStorage.setItem('registeredPass',password);

        alert('Account created! Please log in.');
        window.location.href = 'login.html';
    });
}



function requireLogin() {
    if(localStorage.getItem('loggedIn')!=='true'){
        window.location.href = 'login.html';
    }
}


function logout(){
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}