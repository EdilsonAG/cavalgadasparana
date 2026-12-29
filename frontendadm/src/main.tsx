import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { keycloak } from './autenticacao'
import './estilos.css'

const raiz = createRoot(document.getElementById('root')!)

// Só mostra o app depois do login.
keycloak
  .init({ onLoad: 'login-required', pkceMethod: 'S256', checkLoginIframe: false })
  .then(() => raiz.render(<StrictMode><App /></StrictMode>))
  .catch(() => raiz.render(<p>Não foi possível conectar ao login. Recarregue a página.</p>))
