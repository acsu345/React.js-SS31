
import { Route, Routes } from 'react-router'
import './App.css'
import ManagerPost from './components/MangerPost'

function App() {


  return (
    <>
    <Routes>
      <Route path="/list-post" element={<ManagerPost/>} />
    </Routes>
    </>
  )
}

export default App
