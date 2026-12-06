import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { LocaleProvider } from './i18n/LocaleProvider'
import { AppRoutes } from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LocaleProvider><AppRoutes /></LocaleProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
