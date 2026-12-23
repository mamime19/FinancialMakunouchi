import logo from './logo.svg';
import React from 'react'
import './App.css';
import Home from './Home';
import SentList from './SentList';
import SentInput from './SentInput';
import SentComplete from './SentComplete'
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
    return (
        <div className="App-container">
            <Routes>
                <Route path="/" element={<Home/>} />
                <Route path="/SentList" element={<SentList />} />
                <Route path="/SentInput/:id" element={<SentInput />} /> 
                <Route path="/SentComplete" element={<SentComplete />} />
            </Routes>
        </div>
    );
}

export default App;