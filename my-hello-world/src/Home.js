import React from 'react';
import human1 from './images/human1.png';
import db from './db.json'; // 一旦 db として読み込む
import { useNavigate } from "react-router-dom";


function Home() {
  // db の中の配列（例: customers や users など）を指定して find する
  const customer = db.userTable.find((c) => c.id === "1");
  const navigate = useNavigate();
  return (
    <div>
      <img src={human1} alt="ユーザーアイコン" width="100" height="100" />
      <div>
        <p>口座番号：{customer.kozaBango}</p>
        <p>ユーザー名：{customer.name}</p>
        <p>預金残高：{customer.zandaka.toLocaleString()}円</p>
      </div>
	  <button onClick={() => navigate("/SentList")} type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
        送金する
      </button>
      <button onClick={() => navigate("/Request")} type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
        請求する
      </button>
      <button onClick={() => navigate("/Log")} type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
        履歴
      </button>
    </div>
  );
}

export default Home;