import React from 'react';
import human1 from './images/human1.png';
import human2 from './images/human2.png';
import human3 from './images/human3.png';
import human4 from './images/human4.png';
import human5 from './images/human5.png';
import human6 from './images/human6.png';
import db from './db.json'; // 一旦 db として読み込む
import { useNavigate} from "react-router-dom";
import './Home.css';
import { useEffect, useState } from "react";

function Home() {
  const homeuser = "1";
  // db の中の配列（例: customers や users など）を指定して find する
  const customer = db.userTable.find((c) => c.id === homeuser);
  const navigate = useNavigate();
  const [unpaidRequests, setUnpaidRequests] = useState([]);
  const humans = [human1, human2, human3, human4, human5, human6]
  const customerId = 1; // テスト用ログインユーザーID

useEffect(() => {
 async function checkUnpaidRequests() {
        try {
            const response = await fetch(
                `http://127.0.0.1:3001/requests/unpaid/${customerId}`
            );

            const data = await response.json();

            if (response.ok) {
                setUnpaidRequests(data.requests);
            }
        } catch (error) {
            console.error(error);
        }
    }

    checkUnpaidRequests();
}, []);
const [showPopup, setShowPopup] = useState(true); 
  return (
     <div className="home-container">
            <div className="home-card">
        
{unpaidRequests.length > 0 && showPopup && (
    <div className="popup-overlay">
        <div className="popup-box">

            {/* ⭐追加：右上の閉じるボタン */}
            <button
                className="popup-close"
                onClick={() => setShowPopup(false)}
            >
                ×
            </button>

            {/* ⭐変更：未払い通知の内容 */}
            <div className="unpaid-notification">
                <h2>未払いの請求があります</h2>
                <p>
                    未払い件数：{unpaidRequests.length}件
                </p>
            </div>

            {/* ⭐追加：確認ボタン */}
            <button
                className="popup-confirm"
                onClick={() => {
        // ⭐追加：遷移先URLを確認
        const requestId = unpaidRequests[0].id;
        console.log("遷移する請求ID:", requestId);

        // ⭐変更：請求ID付きで遷移
        navigate(`/RequestDetail/${requestId}`);}}
            >
                確認
            </button>

        </div>
    </div>)} 
                {/* ⭐追加：ホームタイトルより上に未払い通知を表示 */}
            {unpaidRequests.length > 0 && (
                <button
                    className="header-unpaid-notification"
                    onClick={() => setShowPopup(true)}
                >
                    <span>未払いの請求があります</span>
                    <span>未払い件数：{unpaidRequests.length}件</span>
                </button>
            )}

                            <h1 className="home-title">ホーム</h1>

      <img src={humans[Number(customer.id) - 1]} alt="ユーザーアイコン" width="100" height="100" className="user-icon"/>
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