// AUTH BYPASS - No email confirmation needed
// Add this AFTER app.js in index.html

(function() {
  // Override the submitAuth function to bypass email confirmation
  const originalSubmit = window.submitAuth;
  
  window.submitAuthBypass = async function(event) {
    event.preventDefault();
    const form = event.target;
    const button = document.querySelector("#authSubmit");
    const msg = document.querySelector("#authMsg");
    const email = form.email.value.trim();
    const password = form.password.value;
    
    button.disabled = true;
    msg.textContent = "";
    
    try {
      const isRegister = form.full_name && form.full_name.offsetParent !== null;
      
      if (isRegister) {
        const full_name = form.full_name.value.trim();
        if (!full_name) throw new Error("Enter your full name.");
        
        // Register
        const { data: signUpData, error: signUpError } = await window.db.auth.signUp({ 
          email, 
          password, 
          options: { data: { full_name } } 
        });
        
        if (signUpError) throw signUpError;
        
        // If no session (email confirmation required), try auto-login
        if (!signUpData.session) {
          msg.textContent = "Account created! Logging you in...";
          msg.classList.add("ok");
          msg.classList.remove("error");
          
          // Wait a bit for Supabase to process
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Try to login
          const { data: loginData, error: loginError } = await window.db.auth.signInWithPassword({ 
            email, 
            password 
          });
          
          if (loginError) {
            // Login failed, but account exists - user can try manual login
            msg.textContent = "Account created! You can now log in.";
            msg.classList.add("ok");
            // Switch to login mode
            document.querySelector("#authSwitch").click();
          }
        }
      } else {
        // Login
        const { data, error } = await window.db.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      
      form.password.value = "";
    } catch (e) {
      msg.textContent = e.message;
      msg.classList.remove("ok");
      msg.classList.add("error");
    }
    
    button.disabled = false;
  };
  
  // Override form submit
  document.addEventListener("DOMContentLoaded", () => {
    const authForm = document.querySelector("#authForm");
    if (authForm) {
      authForm.removeEventListener("submit", originalSubmit);
      authForm.addEventListener("submit", window.submitAuthBypass);
    }
  });
})();
