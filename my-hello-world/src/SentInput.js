import React from 'react';
import db from './db.json';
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
}
export default SentInput;