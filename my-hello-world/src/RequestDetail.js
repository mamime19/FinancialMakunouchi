import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";


function RequestDetail() {

 // URLから請求IDを取得
    const { id } = useParams();

    // 請求情報を管理
    const [request, setRequest] = useState(null);
    const [error, setError] = useState("");
	const navigate = useNavigate();

    // 請求情報を取得する
    useEffect(() => {

        async function getRequest() {

            setRequest(null);
            setError("");

            try {

                const response = await fetch(
                    `http://127.0.0.1:3001/requests/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message);
                    return;
                }

                setRequest(data);

            } catch (error) {

                setError("請求情報の取得に失敗しました");

            }
        }

        getRequest();

    }, [id]);

    // エラーが発生した場合
    if (error) {
        return <p>{error}</p>;
    }

    // データ取得前
    if (!request) {
        return <p>読み込み中...</p>;
    }

    return (
        <div>
            <h1>請求内容</h1>

            <p>請求ID：{request.id}</p>

            <p>請求者ID：{request.userId}</p>

            <h2>請求金額</h2>

            <p>{request.amount.toLocaleString()}円</p>

            <h3>メッセージ</h3>

            <p>{request.comment}</p>

            <p>
                請求日時：
                {new Date(request.createdAt).toLocaleString("ja-JP")}
            </p>

            <p>
                支払い状況：
                {request.status === "pending" ? "未払い" : "支払い済み"}
            </p>

			<button onClick={()=>navigate("/SentComplete")}>送金</button>
        </div>
    );
}

export default RequestDetail;