import React from 'react';
import db from './db.json';
<<<<<<< HEAD
import {useParams} from "react-router-dom";

function SentInput() {

	const { id } = useParams();
    const [amount, setAmount] = React.useState("");
	const userId = "1";
    const user = db.userTable.find(
        user => user.id === userId
    );

    const recipient = db.userTable.find(
        user => user.id === id
    );

    if (!user || !recipient || recipient.id === userId) {
        return <p>口座情報が見つかりません</p>;
    }

    const maxAmount = user.zandaka;
    const isOverBalance = Number(amount) > maxAmount;
    const isValidAmount =
        Number.isInteger(Number(amount)) &&
        Number(amount) > 0 &&
        !isOverBalance;

    return (
        <div>
            <h1>送金金額入力</h1>

            <p>送金先：{recipient.name}</p>

            <p>口座番号：{recipient.kozaBango}</p>

            <p>
                送金可能上限金額：
                {maxAmount.toLocaleString()}円
            </p>

            <input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="送金金額を入力"
            />

            {isOverBalance && (
                <p style={{ color: "red" }}>
                    送金可能な上限金額を超えています
                </p>
            )}

            <button disabled={!isValidAmount}>
                送金する
            </button>
        </div>
    );
=======
import human1 from './images/human1.png';
import human2 from './images/human2.png';
import human3 from './images/human3.png';
import human4 from './images/human4.png';
import human5 from './images/human5.png';
import human6 from './images/human6.png';
import { useParams } from "react-router-dom";

function SentInput() {
	// URLからユーザーIDを取得
    const { id } = useParams();

    // 画像一覧
    const images = {
        human1: human1,
        human2: human2,
        human3: human3,
        human4: human4,
        human5: human5,
        human6: human6
    };

    // IDからユーザー情報を検索
    const customer = db.userTable.find(
        user => user.id === id
    );

    // 該当ユーザーがいない場合
    if (!customer) {
        return <h1>ユーザーが見つかりません</h1>;
    }

    return (
        <div>
            <h1>送金画面</h1>

            <div>
                <img
                    src={images[customer.image]}
                    alt={customer.name}
                    width="100"
                    height="100"
                />

                <p>送金先：{customer.name}</p>

                <p>口座番号：{customer.kozaBango}</p>
            </div>
        </div>
    );	
>>>>>>> 2df50012e14010f6763c2611f123bde85039f426
}
export default SentInput;