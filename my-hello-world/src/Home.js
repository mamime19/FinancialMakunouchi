import React from 'react';
import human1 from './images/human1.png';
import db from './db.json'; // 一旦 db として読み込む
import { useNavigate } from "react-router-dom";
import './Home.css';


function Home() {
  // db の中の配列（例: customers や users など）を指定して find する
  const customer = db.userTable.find((c) => c.id === "1");
  const navigate = useNavigate();
  return (
     <div className="home-container">
            <div className="home-card">
                <h1 className="home-title">ホーム</h1>

      <img src={human1} alt="ユーザーアイコン" width="100" height="100" className="user-icon"/>
      <div className="user-info">
        <p>口座番号：{customer.kozaBango}</p>
        <p>ユーザー名：{customer.name}</p>
        <p>預金残高：{customer.zandaka.toLocaleString()}円</p>
      </div>
      <div className="home-buttons">
          <button onClick={() => navigate("/SentList")} type="button" className="home-button">
            送金する
          </button>
          <button onClick={() => navigate("/Request")} type="button" className="home-button">
            請求する
          </button>
          <button onClick={() => navigate("/Log")} type="button" className="home-button">
            履歴
          </button>
      </div>
    </div>
    </div>
    
  );
}

export default Home;