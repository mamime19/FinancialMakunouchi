import React from 'react';
import db from './db.json';
import { useParams } from "react-router-dom";
import { useState } from "react"
import { useNavigate } from "react-router-dom";
import './Request.css';



function SentInput() {

    // URLからユーザーIDを取得
    const { id } = useParams();
    const [amount, setAmount] = React.useState("");
    const [isSending, setIsSending] = useState(false);
    const [comment, setComment] = useState("");
    // ユーザーのID
    const userId = "1";
    
    const user = db.userTable.find(
        user => user.id === userId
    );
    
    const navigate = useNavigate();
    
        amount !== "" &&
        Number(amount) > 0 &&
        Number.isFinite(Number(amount));

    const isValidAmount =
        Number.isInteger(Number(amount)) &&
        Number(amount) > 0 

    // ⭐ 請求リンク作成
            
    const handleCreateLink = async () => {

        if (!isValidAmount || isSending) return;

        setIsSending(true);

        try {

            // ⭐ Expressに請求情報を送る
            const response = await fetch(
                "http://127.0.0.1:3001/requests",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        amount: Number(amount),
                        comment: comment,
                        userId: userId
                        
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }
    // ⭐ 完了画面にリンクを渡す
            navigate("/RequestComplete", {
                state: {
                    requestUrl: data.requestUrl
                }
            });

        } catch (error) {

            alert(error.message || "エラーが発生しました");

        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="request-container">
            <div className="request-card">
            <h2 className="request-title">請求金額入力</h2>
            <div className="form-group">
                <label>請求金額</label>
                <div className="amount-input">
                <input type="number"
                    placeholder="金額を入力してください"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
            />

            <span className="yen">円</span>
                </div>

            </div>

            <div className="form-group">
                        <label>コメント（任意）</label>
                <input type="text"
                    placeholder="コメントを入力してください"
                    value={comment}
                    className="comment-input"
                    onChange={(e) => setComment(e.target.value)}
                />
                
            </div>
                <button
                onClick={handleCreateLink}
                disabled={!isValidAmount || isSending}
                type="button"
                className="create-button"
                >
                {isSending ? "作成中..." : "リンクを作成"}
                </button>
                <button
                    onClick={() => navigate("/")}
                    type="button"
                    className="home-button"
                >
                    ホーム画面に戻る
                </button>
            </div>
        </div>
    );
}
export default SentInput;