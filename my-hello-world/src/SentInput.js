import React from 'react';
import db from './db.json';
import human1 from './images/human1.png';
import human2 from './images/human2.png';
import human3 from './images/human3.png';
import human4 from './images/human4.png';
import human5 from './images/human5.png';
import human6 from './images/human6.png';
import { useParams } from "react-router-dom";
import { useState } from "react"
import { useNavigate } from "react-router-dom";
import './SentInput.css';

function SentInput() {
    // 画像一覧
    const images = {
        human1: human1,
        human2: human2,
        human3: human3,
        human4: human4,
        human5: human5,
        human6: human6
    };
	// URLからユーザーIDを取得
	const { id } = useParams();
    const [amount, setAmount] = React.useState("");
	// ユーザーのID
	const userId = "1";
    const user = db.userTable.find(
        user => user.id === userId
    );
	// IDからユーザー情報を検索
    const recipient = db.userTable.find(
        user => user.id === id
    );
	const maxAmount = user.zandaka;
    const isOverBalance = Number(amount) > maxAmount;
    const isValidAmount =
        Number.isInteger(Number(amount)) &&
        Number(amount) > 0 &&
        !isOverBalance;

	const [input, setInput] = useState("");
	const navigate = useNavigate();

	const [isSending, setIsSending] = React.useState(false);

    const [msginput, msgsetInput] = React.useState("");

	async function handleTransfer() {

    	if (!isValidAmount || isSending) {
        	return;
    	}

    	setIsSending(true);

    try {
        	const response = await fetch(
            	"http://127.0.0.1:3001/transfer",
            	{
                	method: "POST",
                	headers: {
                    	"Content-Type": "application/json"
                	},
                	body: JSON.stringify({
						senderId: userId,
						recipientId: id,
						amount: Number(amount),
						message: input
					})
            	}
        	);

        	const result = await response.json();

        	if (!response.ok) {
            	alert(result.message);
            	return;
        	}

        	navigate("/SentComplete", { replace: true });

    	} catch (error) {
        	alert("送金結果を確認できませんでした");
			alert(`エラーが発生しました: ${error.message}`);
    	} finally {
        	setIsSending(false);
    	}
	}

    // 該当ユーザーがいない場合
    if (!user || !recipient || recipient.id === userId) {
        return <p>口座情報が見つかりません</p>;
    }

   


    return (
        <div>
            
            <div className="recipient-info">
            <h4>送金先：{recipient.name}</h4>
			<img
                src={images[recipient.image]}
                alt={recipient.name}
                width="100"
                height="100"

        	/>
            <p>口座番号：{recipient.kozaBango}</p>
            </div>
            <div className="sent-form">
            <p>
                送金可能上限金額：
                {maxAmount.toLocaleString()}円
            </p>

			<h4>送金金額入力</h4>
				<input
					type="text"
					inputMode="numeric"
					placeholder="金額を入力してください"
					value={amount}
					onChange={(e) => {
						const value = e.target.value.replace(/[^0-9]/g, "");
						setAmount(value);
					}}
				/>
			<h4>メッセージ</h4>
			<div className="amount-input">
				<input
					type="text"
					placeholder="メッセージを入力してください"
					value={input}
					onChange={(e) => setInput(e.target.value)}
				/>
				<span>円</span>
			</div>

			<button
  					disabled={!isValidAmount || isSending}
  					onClick={handleTransfer}
  					type="button"
  					className="sent-button"
			>
				{isSending ? "送金中..." : "送金する"}
			</button>

            {isOverBalance && (
                <p style={{ color: "red" }}>
                    送金可能な上限金額を超えています
                </p>
            )}

           <button onClick={() => navigate("/")} type="button" className="home-button">
            ホーム画面に戻る
            </button>
            </div>
        </div>
    );
}
export default SentInput;