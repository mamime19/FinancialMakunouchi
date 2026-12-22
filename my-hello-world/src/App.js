import logo from './logo.svg';
import React from 'react'
import './App.css';
import Home from './Home';
import Sent2 from './Sent2';
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
    return (
        <div>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/Sent2" element={<Sent2 />} />
            </Routes>
        </div>
    );
}

export default App;
