document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('token');
    const welcomeMessage = document.getElementById('welcome-message');
    const adminPanel = document.getElementById('admin-panel');
    const superAdminPanel = document.getElementById('superadmin-panel');
    const logoutBtn = document.getElementById('logout-btn');

    // 1. Verificar si hay un token
    if (!token) {
        // Si no hay token, no se puede acceder a esta página. Redirigir al login.
        alert('Acceso denegado. Por favor, inicia sesión.');
        window.location.href = '/index.html#bootcamp';
        return;
    }

    // --- FUNCIONES DE RENDERIZADO ---

    // Función para renderizar el panel de Super Admin (Gestionar Roles y Configuración)
    const renderSuperAdminPanel = (users, settings) => {
        superAdminPanel.style.display = 'block';
        const meetLink = settings.find(s => s.key === 'globalMeetLink')?.value || '';
        const userRows = users.filter(u => u.role !== 'superadmin').map(user => `
            <tr>
                <td>${user.username}</td>
                <td>
                    <select class="role-select" data-userid="${user._id}">
                        <option value="user" ${user.role === 'user' ? 'selected' : ''}>Usuario</option>
                        <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                    </select>
                </td>
            </tr>
        `).join('');

        superAdminPanel.innerHTML = `
            <div class="dashboard-header"><h2>Panel de Super-Administrador</h2></div>
            <div class="dashboard-grid">
                <div class="dashboard-card">
                    <h3>Gestión de Roles</h3>
                    <table>
                        <thead><tr><th>Usuario</th><th>Rol</th></tr></thead>
                        <tbody>${userRows}</tbody>
                    </table>
                </div>
                <div class="dashboard-card">
                    <h3>Configuración General</h3>
                    <form id="settings-form">
                        <label for="global-meet-link">Enlace Global de Reunión</label>
                        <input type="text" id="global-meet-link" name="globalMeetLink" value="${meetLink}" placeholder="https://meet.google.com/...">
                        <button type="submit" class="btn">Guardar</button>
                    </form>
                </div>
            </div>
        `;

        document.querySelectorAll('.role-select').forEach(select => {
            select.addEventListener('change', handleRoleChange);
        });

        document.getElementById('settings-form').addEventListener('submit', handleSettingsUpdate);
    };

    // Función para renderizar el panel de admin
    const renderAdminPanel = async (users, settings) => {
        adminPanel.style.display = 'block';
        
        // Fetch modules
        const modulesRes = await fetch('/api/modules', { headers: { 'Authorization': `Bearer ${token}` } });
        const modulesData = await modulesRes.json();
        const modules = modulesData.data || [];

        const moduleListItems = modules.map(m => `<li>${m.title} <button class="delete-btn" data-moduleid="${m._id}">X</button></li>`).join('');

        let adminHTML = `
            <div class="dashboard-header"><h2>Panel de Administración</h2></div>
            <div class="dashboard-grid">
                <!-- Gestión de Módulos -->
                <div class="dashboard-card">
                    <h3>Gestionar Módulos</h3>
                    <ul>${moduleListItems}</ul>
                    <form id="add-module-form">
                        <input type="text" name="title" placeholder="Nuevo módulo" required>
                        <button type="submit" class="btn">Añadir</button>
                    </form>
                </div>
                <!-- Enviar Anuncio General -->
                <div class="dashboard-card">
                    <h3>Enviar Anuncio General</h3>
                    <form id="broadcast-form">
                        <textarea name="content" placeholder="Escribe un anuncio para todos..." required></textarea>
                        <input name="link" type="text" placeholder="Enlace (opcional)">
                        <button type="submit" class="btn">Enviar a Todos</button>
                    </form>
                </div>
            </div>
            <div class="dashboard-header" style="margin-top: 2rem;"><h3>Gestión de Estudiantes</h3></div>
        `;

        // Renderizar lista de usuarios para mensajes privados y gestión
        const userCards = users.map(user => `
            <div class="dashboard-card user-management-card">
                <h4>${user.username} (${user.role})</h4>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>País:</strong> ${user.country || 'N/A'}</p>
                <p><strong>Carrera:</strong> ${user.careerToStudy}</p>
                <div class="progress-bar-container" title="Progreso del Bootcamp">
                    <div class="progress-bar" style="width: ${user.progressPercentage}%;">${user.progressPercentage}%</div>
                </div>
                <form class="send-message-form" data-userid="${user._id}">
                    <textarea name="content" placeholder="Escribe un mensaje privado..." required></textarea>
                    <input name="link" type="text" placeholder="Enlace de reunión (opcional)">
                    <button type="submit" class="btn">Enviar Mensaje</button>
                </form>
            </div>
        `).join('');

        adminPanel.innerHTML = adminHTML + `<div class="dashboard-grid">${userCards}</div>`;

        // Añadir event listeners
        document.getElementById('add-module-form').addEventListener('submit', handleAddModule);
        document.querySelectorAll('.delete-btn').forEach(btn => btn.addEventListener('click', handleDeleteModule));
        document.querySelectorAll('.send-message-form').forEach(form => form.addEventListener('submit', handleSendMessage));
    };
    
    // --- FUNCIONES DE MANEJO (HANDLERS) ---

    const fetchAllUsers = async () => {
        try {
            const res = await fetch('/api/auth/users', { headers: { 'Authorization': `Bearer ${token}` } });
            const userData = await res.json();
            if (!userData.success) throw new Error(userData.message);
            return userData.data;
        } catch (error) {
            console.error('Error al cargar datos de admin:', error);
            return [];
        }
    };

    // Función para manejar el envío de mensajes
    const handleSendMessage = async (e) => {
        e.preventDefault();
        const form = e.target;
        const recipientId = form.dataset.userid;
        const content = form.querySelector('textarea[name="content"]').value;
        const link = form.querySelector('input[name="link"]').value;

        try {
            const res = await fetch('/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ recipientId, content, link })
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.message);
            alert(`Mensaje enviado a ${recipientId}`);
            form.reset();
        } catch (error) {
            alert(`Error al enviar mensaje: ${error.message}`);
        }
    };

    const handleRoleChange = async (e) => {
        const userId = e.target.dataset.userid;
        const newRole = e.target.value;
        if (!confirm(`¿Seguro que quieres cambiar el rol de este usuario a "${newRole}"?`)) {
            e.target.value = e.target.querySelector('option[selected]').value; // Revert
            return;
        }
        try {
            const res = await fetch(`/api/users/${userId}/role`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ role: newRole })
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.message);
            alert('Rol actualizado exitosamente.');
        } catch (error) {
            alert(`Error al cambiar el rol: ${error.message}`);
        }
    };

    const handleAddModule = async (e) => {
        e.preventDefault();
        const title = e.target.querySelector('input[name="title"]').value;
        try {
            const res = await fetch('/api/modules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ title })
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.message);
            alert('Módulo añadido exitosamente.');
            location.reload();
        } catch (error) {
            alert(`Error al añadir módulo: ${error.message}`);
        }
    };

    const handleDeleteModule = async (e) => {
        const moduleId = e.target.dataset.moduleid;
        if (!confirm('¿Seguro que quieres eliminar este módulo?')) return;
        try {
            const res = await fetch(`/api/modules/${moduleId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await res.json();
            if (!result.success) throw new Error(result.message);
            alert('Módulo eliminado exitosamente.');
            location.reload();
        } catch (error) {
            alert(`Error al eliminar módulo: ${error.message}`);
        }
    };

    const handleSettingsUpdate = async (e) => {
        e.preventDefault();
        const link = document.getElementById('global-meet-link').value;
        try {
            await fetch('/api/settings/globalMeetLink', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ value: link })
            });
            alert('Enlace de reunión actualizado.');
        } catch (error) {
            alert('Error al actualizar el enlace.');
        }
    };


    // --- LÓGICA PRINCIPAL DE CARGA ---

    // 2. Usar el token para obtener el perfil del usuario
    try {
        const response = await fetch('/api/auth/profile', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // Si todo está bien, mostrar la información del perfil en la página
            const user = data.data;
            welcomeMessage.textContent = `Bienvenido, ${user.username}`;

            // Actualizar la barra de progreso del usuario
            const userProgressBar = document.querySelector('.progress-card .progress-bar');
            if (userProgressBar) {
                userProgressBar.style.width = `${user.progressPercentage}%`;
                userProgressBar.textContent = `${user.progressPercentage}%`;
            }

            // Cargar enlace de reunión
            const settingsRes = await fetch('/api/settings', { headers: { 'Authorization': `Bearer ${token}` } });
            const settingsData = await settingsRes.json();
            const settings = settingsData.success ? settingsData.data : [];
            const meetLink = settings.find(s => s.key === 'globalMeetLink')?.value;
            if (meetLink) {
                document.getElementById('join-class-btn').href = meetLink;
            }

            // Cargar módulos dinámicamente
            const modulesRes = await fetch('/api/modules', { headers: { 'Authorization': `Bearer ${token}` } });
            const modulesData = await modulesRes.json();
            if (modulesData.success) {
                const modulesList = document.querySelector('#modules-card ul');
                // TODO: Crear la página module.html y enlazar aquí
                modulesList.innerHTML = modulesData.data.map(m => `<li><a href="#" title="Próximamente">${m.title}</a></li>`).join('');
            }

            // Si el usuario es admin o superadmin, cargar la lista de usuarios y mostrar paneles
            if (user.role === 'admin' || user.role === 'superadmin') {
                const allUsers = await fetchAllUsers();
                renderAdminPanel(allUsers);
                // Si es superadmin, mostrar también el panel de gestión de roles
                if (user.role === 'superadmin') {
                    renderSuperAdminPanel(allUsers, settings);
                }
            }

            // Cargar mensajes para el usuario
            const messagesRes = await fetch('/api/messages/my-messages', { headers: { 'Authorization': `Bearer ${token}` } });
            const messagesData = await messagesRes.json();
            if (messagesData.success && messagesData.data.length > 0) {
                const messagesContent = document.getElementById('messages-content');
                messagesContent.innerHTML = messagesData.data.map(msg => `
                    <div class="message-item">
                        <p>${msg.content}</p>
                        ${msg.link ? `<a href="${msg.link}" target="_blank" class="btn">Ir a la reunión</a>` : ''}
                        <small>Recibido: ${new Date(msg.createdAt).toLocaleString()}</small>
                    </div>
                `).join('');
            }

        } else {
            // Si el token es inválido o expiró, el backend devolverá un error
            throw new Error(data.message || 'No se pudo verificar la sesión.');
        }
    } catch (error) {
        console.error('Error de sesión:', error);
        alert('Tu sesión ha expirado o es inválida. Por favor, inicia sesión de nuevo.');
        localStorage.removeItem('token'); // Limpiar el token inválido
        window.location.href = '/index.html#bootcamp';
    }

    // 3. Lógica para el botón de cerrar sesión
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('token');
            alert('Has cerrado sesión exitosamente.');
            window.location.href = '/index.html';
        });
    }
});