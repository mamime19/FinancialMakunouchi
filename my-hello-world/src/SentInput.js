import React from 'react';
import db from './db.json';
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
}
export default SentInput;