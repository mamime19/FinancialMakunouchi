import logo from './logo.svg';
import React from 'react'
import './App.css';
import Home from './Home';
import SentList from './SentList';
import SentInput from './SentInput';
import SentComplete from './SentComplete'
import Request from './Request'
import RequestComplete from './RequestComplete'
import RequestDetail from './RequestDetail';
import Log from './Log'
import { BrowserRouter, Routes, Route } from "react-router-dom";


function App() {
    return (
        <div className="App-container">
            <Routes>
                <Route path="/" element={<Home/>} />
                <Route path="/SentList" element={<SentList />} />
                <Route path="/SentInput/:id" element={<SentInput />} /> 
                <Route path="/SentComplete" element={<SentComplete />} />
                <Route path="/Request" element={<Request />} />
                <Route path="/RequestComplete" element={<RequestComplete />} />
                <Route path="/request/:id" element={<RequestDetail />}/>
                <Route path="/Log" element={<Log />}/>
                <Route path="/RequestDetail/:id" element={<RequestDetail />}/>
            </Routes>
        </div>
    );
}

export default App;