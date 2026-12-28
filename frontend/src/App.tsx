import { ServerStatus } from './ServerStatus'
import { RegistrationPage } from './features/registration/RegistrationPage'

export function App() {
  return location.hash === '#estado' ? <ServerStatus /> : <RegistrationPage />
}
