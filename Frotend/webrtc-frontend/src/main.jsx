import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { createBrowserRouter, createRoutesFromElements, Route, Routes } from 'react-router'
import { RouterProvider } from 'react-router-dom'
import Stream from './pages/Stream.jsx'
import Watch from './pages/Watch.jsx'
import StreamingPage from './pages/StreamingPage.jsx'
import { PeerProvider } from './context/Peer.jsx'
import { MediaProvider } from './context/Media.jsx'
import { SocketProvider } from './context/Socket.jsx'

const router = createBrowserRouter(
  createRoutesFromElements(
    [
      <Route path='' element={<App />} />,
      <Route path='stream' element={<Stream />} />,
      <Route path='watch' element={<Watch />} />,
      <Route path='streaming' element={
        <MediaProvider>
          <SocketProvider>
            <PeerProvider>
              <StreamingPage />
            </PeerProvider>
          </SocketProvider>
        </MediaProvider>
      } />,
      <Route path='streaming/:roomId' element={
        <MediaProvider>
          <SocketProvider>
            <PeerProvider>
              <StreamingPage />
            </PeerProvider>
          </SocketProvider>
        </MediaProvider>
      } />
    ]
  )
)


createRoot(document.getElementById('root')).render(
  // <StrictMode>
  <RouterProvider router={router} />
  // </StrictMode>
)
