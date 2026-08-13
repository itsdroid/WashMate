import './App.css'
import Navbar from './components/Navbar';
import HomePage from './components/Home';
function App() {
  return (
    <main className='min-h-screen bg-zinc-900 tracking-tighter text-white'>
    
      <HomePage />
    </main>
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Orders from "./pages/Orders";
import User from "./pages/User";
import Notification from "./pages/Notification";


function App() {
  return (
    // <main className='min-h-screen bg-zinc-900 tracking-tighter text-white'>
    //   <Navbar />
    // </main>
    <BrowserRouter>
      <main className='min-h-screen bg-[#10171b] tracking-tighter text-white'>
        <Routes>
          <Route path='/' element={<Home />}> </Route>
          <Route path='/orders' element={<Orders />}> </Route>
          <Route path='/notifications' element={<Notification />}> </Route>
          <Route path='/user' element={<User />}> </Route>
        </Routes>

        <Navbar />
      </main>
    </BrowserRouter>
  )
}

export default App;
