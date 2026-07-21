import './App.css'
import { ThemeProvider } from './components/ui/theme-provider'
import {BrowserRouter as Router, Routes, Route} from "react-router-dom"

import ProjectView from './pages/ProjectView'
import Home from './pages/Home'
import { ModeToggle } from './components/ui/mode-toggle'
import { ToastContainer } from "react-toastify";
import Footer from './pages/sub-components/Footer'


function App() {

  return (
    <>

      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <Router>
          <ModeToggle/>
          <Routes>
            <Route path='/' element={<Home/>} />
            <Route path='/project/:id' element={<ProjectView/>} />
          </Routes>
          <Footer/>
          <ToastContainer position="bottom-right" theme="dark" />
        </Router>
      </ThemeProvider>
    </>
  )
}

export default App
