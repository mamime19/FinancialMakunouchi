import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./RequestDetail.css";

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
    <div className="request-detail-container">

        <div className="request-detail-card">

            <h1 className="request-detail-title">
                請求内容
            </h1>

            <div className="request-detail-info">
                <p>請求ID：{request.id}</p>
                <p>請求者ID：{request.userId}</p>
            </div>

            <div className="request-detail-amount">
                <h2>請求金額</h2>
                <p>{request.amount.toLocaleString()}円</p>
            </div>

            <div className="request-detail-message">
                <h3>メッセージ</h3>
                <p>{request.comment || "メッセージなし"}</p>
            </div>

            <div className="request-detail-status">

                <span>支払い状況</span>

                <span
                    className={
                        request.status === "pending"
                            ? "request-detail-pending"
                            : "request-detail-paid"
                    }
                >
                    {request.status === "pending"
                        ? "未払い"
                        : "支払い済み"}
                </span>

            </div>

            {request.status === "pending" ? (

                <button
                    className="request-detail-send-button"
                    onClick={() => navigate("/SentComplete")}
                >
                    送金する
                </button>

            ) : (

                <p className="request-detail-paid-message">
                    この請求はすでに支払い済みです。
                </p>

            )}

        </div>

    </div>
);}
export default RequestDetail;