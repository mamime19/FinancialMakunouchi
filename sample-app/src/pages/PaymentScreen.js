import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@mui/material";
import { initialUserNumber,paymentUserNumber } from "../constants";
import db from "../db.json";
import Payment from "../templates/Payment";

const PaymentScreen = () => {
    const navigate = useNavigate();
    const [data, setData] = useState(null);

    // クエリ情報を取得するカスタムフック useQuery を定義する
    const useQuery = () => {
        const { search } = useLocation();
        return new URLSearchParams(search);
    };

    const query = useQuery(); 

    // モックデータをセットする
    useEffect(() => {
        setData(db);
    }, []);

    const fetchData = useCallback(async () => {
        try {
            if (!data) {
                throw new Error("Data is not yet available");
            }
            
            // クエリから必要な情報を取得
            const iso = query.get("time");
            const selfKozaBango = db.userTable[paymentUserNumber].kozaBango;
            console.log (selfKozaBango)
            const id = iso + selfKozaBango;
            const kingaku = parseInt(query.get("kingaku"), 10);
            const destinationKozaBango = query.get("kozaBango");
            const message = query.get("message");
            const type = "shiharai";
            const now = new Date();
            const time = now.toISOString();

            // 請求された金額を、支払元の口座から減算するリクエスト
            const response1 = await fetch(`http://localhost:3011/userTable/${data.userTable[paymentUserNumber].id}?kozaBango=${selfKozaBango}&kingaku=-${kingaku}`, {
                method: "PATCH",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    zandaka: data.userTable[paymentUserNumber].zandaka - kingaku
                })
            });

            // 請求された金額を、支払先の口座に加算するリクエスト
            const response2 = await fetch(`http://localhost:3011/userTable/${data.userTable[initialUserNumber].id}?kozaBango=${destinationKozaBango}&kingaku=${kingaku}`, {
                method: "PATCH",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    zandaka: data.userTable[initialUserNumber].zandaka + kingaku
                })
            });

            // 支払い履歴を記録するリクエスト
            const response3 = await fetch(`http://localhost:3011/historyTable/?id=${id}&kozaBango=${destinationKozaBango}&kingaku=${kingaku}&message=${message}&type=${type}&selfKozaBango=${selfKozaBango}&time=${time}`,{
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    kozaBango: destinationKozaBango,
                    id: time,
                    selfKozaBango: selfKozaBango,
                    time: time,
                    type: type,
                    kingaku: String(kingaku),
                    message: message 
                })
            });

            navigate('/success'); // 支払い成功後に画面遷移する
        } catch (error) {
            console.log("Error Payment Failed :", error);
        }
    }, [data, query, navigate]);

    // ボタンのクリックイベントを処理する関数
    const handleButtonClick = useCallback(() => {
        fetchData();
    }, [fetchData]); // fetchData に依存するので、依存配列に指定する

    if (!data) {
        return null; // データがない場合は何も表示しない
    }

    return (
        <div>
            <Payment
                name={data.userTable[initialUserNumber].name} // 送金先の名前をpropsとして渡す
                kingaku={parseInt(query.get("kingaku"), 10)} // 送金金額をpropsとして渡す
                message={query.get("message")} // メッセージをpropsとして渡す
                onPayment={handleButtonClick} // 支払いボタンクリック時の処理をpropsとして渡す
            />
        </div>
    );
};

export default PaymentScreen;
