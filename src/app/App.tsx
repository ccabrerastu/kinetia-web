import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppLayout } from '@/components/layout/AppLayout'
import AgendaPage from '@/features/agenda/pages/AgendaPage'
import AgendarCitaPage from '@/features/citas/pages/AgendarCitaPage'
import { AuthProvider } from '@/features/auth/context/AuthProvider'
import LoginPage from '@/features/auth/pages/LoginPage'
import RegistrarPacientePage from '@/features/pacientes/pages/RegistrarPacientePage'
import PagosPage from '@/features/ventas/pages/PagosPage'
import RegistrarPagoPage from '@/features/ventas/pages/RegistrarPagoPage'
import InicioPage from '@/pages/InicioPage'
import { RutaPrivada, RutaPublica } from './guards'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<RutaPublica />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<RutaPrivada />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<InicioPage />} />
              <Route path="/paciente/nuevo" element={<RegistrarPacientePage />} />
              <Route path="/agenda" element={<AgendaPage />} />
              <Route path="/cita/nueva" element={<AgendarCitaPage />} />
              <Route path="/pago" element={<PagosPage />} />
              <Route path="/pago/nuevo" element={<RegistrarPagoPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster richColors position="top-center" />
      </AuthProvider>
    </BrowserRouter>
  )
}
