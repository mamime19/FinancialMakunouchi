import logo from './logo.svg';
import React from 'react'
import './App.css';
import Home from './Home';
import SentList from './SentList';
import SentInput from './SentInput';
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
    return (
        <div>
            <Routes>
                <Route path="/" element={<SentInput/>} />
                <Route path="/SentList" element={<SentList />} />
                <Route path="/SentInput/:id" element={<SentInput />} /> 
            </Routes>
        </div>
    );
}

export default App;