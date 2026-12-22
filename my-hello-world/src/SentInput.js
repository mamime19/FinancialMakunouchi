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


    // 該当ユーザーがいない場合
    if (!user || !recipient || recipient.id === userId) {
        return <p>口座情報が見つかりません</p>;
    }

   


    return (
        <div>
            

            <p>送金先：{recipient.name}</p>
			<img
                src={images[recipient.image]}
                alt={recipient.name}
                width="100"
                height="100"
        	/>
            <p>口座番号：{recipient.kozaBango}</p>

            <p>
                送金可能上限金額：
                {maxAmount.toLocaleString()}円
            </p>

			<h1>送金金額入力</h1>
				<input type="number"
					placeholder="金額を入力してください"
					min="0"
					value={amount}
					onChange={(e) => setAmount(e.target.value)}
			/>

			<span className="yen">円</span>

			<button
  					disabled={!isValidAmount}
  					onClick={() => navigate("/SentComplete")}
  					type="button"
  					className="bg-blue-600 text-white px-6 py-3 rounded-lg"
			>
				送信
			</button>

            

            {isOverBalance && (
                <p style={{ color: "red" }}>
                    送金可能な上限金額を超えています
                </p>
            )}

           


        </div>
    );
}
export default SentInput;