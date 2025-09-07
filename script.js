document.addEventListener("DOMContentLoaded", () => {
  // --- Lógica para el desplazamiento suave (smooth scroll) ---
  const links = document.querySelectorAll("nav a");
  links.forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // --- Lógica para alternar entre Login y Registro ---
  const bootcampSection = document.getElementById('bootcamp');
  const registerSection = document.getElementById('register-section');
  const showRegisterLink = document.getElementById('show-register');
  const showLoginLink = document.getElementById('show-login');

  showRegisterLink.addEventListener('click', (e) => {
    e.preventDefault();
    bootcampSection.style.display = 'none';
    registerSection.style.display = 'block';
  });

  showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    registerSection.style.display = 'none';
    bootcampSection.style.display = 'block';
  });

  // --- Lógica para el formulario de Login ---
  const loginForm = document.querySelector('.login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault(); // Evita que la página se recargue

      // Obtener los valores del formulario
      const username = document.getElementById('username').value;
      const password = document.getElementById('password').value;
      const captchaInput = loginForm.querySelector('input[name="captcha"]').value;

      // Validar el captcha simple
      if (captchaInput !== 'VZLA2025') {
        alert('Captcha incorrecto. Por favor, inténtalo de nuevo.');
        return;
      }

      try {
        // Enviar la petición al backend (ahora con ruta relativa)
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Guardamos el token en el almacenamiento local del navegador
          localStorage.setItem('token', data.token);
          // Redirigimos al usuario a su nuevo panel de control
          window.location.href = '/dashboard.html';
        } else {
          alert(`Error: ${data.message || 'No se pudo iniciar sesión.'}`);
        }
      } catch (error) {
        console.error('Error al conectar con el servidor:', error);
        alert('Hubo un problema al intentar iniciar sesión. Revisa la consola para más detalles.');
      }
    });
  }

  // --- Lógica para el formulario de Registro ---
  const registerForm = document.querySelector('.register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = document.getElementById('register-username').value;
      const password = document.getElementById('register-password').value;
      const email = document.getElementById('register-email').value;
      const cedula = document.getElementById('register-cedula').value;
      const age = document.getElementById('register-age').value;
      const gender = document.getElementById('register-gender').value;
      const educationLevel = document.getElementById('register-education').value;
      const currentCareer = document.getElementById('register-career').value;
      const phone = document.getElementById('register-phone').value;
      const country = document.getElementById('register-country').value;
      const careerToStudy = document.getElementById('register-careerToStudy').value;

      if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres.');
        return;
      }

      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            username, 
            password,
            email,
            cedula,
            age,
            gender,
            educationLevel,
            currentCareer,
            phone,
            country,
            careerToStudy
          }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          alert('¡Usuario registrado exitosamente! Ahora puedes iniciar sesión.');
          showLoginLink.click(); // Simula un clic para volver al login
        } else {
          alert(`Error: ${data.message || 'No se pudo registrar el usuario.'}`);
        }
      } catch (error) {
        console.error('Error al conectar con el servidor:', error);
        alert('Hubo un problema al intentar registrar el usuario.');
      }
    });
  }
});
