import { StoreProvider } from './store'
import Studio from './components/studio/Studio'


export default function App() {
  return (
    <StoreProvider>
      <Studio />
    </StoreProvider>
  )
}
