
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./RequestDetail.css";

function RequestDetail() {

    // URLから請求IDを取得
    const { id } = useParams();

    // 請求情報を管理
    const [request, setRequest] = useState(null);

    // エラー情報を管理
    const [error, setError] = useState("");

    // 支払い処理中かどうか
    const [paying, setPaying] = useState(false);

    const navigate = useNavigate();

    // ログイン中のユーザーID（動作確認用）
    // 実際にはログイン中のユーザーIDに置き換える
    const senderId = 2;

    // ① 請求情報を取得する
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

				setRequest(data.request);

			} catch (error) {
				setError("請求情報の取得に失敗しました");
			}
		}
			async function registerPayer() {
		try {
		const response = await fetch(
			`http://127.0.0.1:3001/requests/${id}/payer`,
			{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ payerId: senderId }),
			}
		);

		const data = await response.json();

		if (!response.ok) {
			console.error("サーバーエラー:", data.message);
			return;
		}

		console.log("登録成功:", data);
		} catch (error) {
		console.error("支払者IDの登録に失敗しました", error);
		}
		}
		registerPayer();
         getRequest();
        }, [id]);
    // ② 支払い処理
    const handlePayment = async () => {

        if (paying) return;

        if (request.status !== "pending") {
            alert("この請求は既に支払い済みです");
            return;
        }

        const confirmPayment = window.confirm(
            `${Number(request.amount).toLocaleString()}円を支払いますか？`
        );

        if (!confirmPayment) return;

        setPaying(true);
        setError("");

        try {

            const response = await fetch(
                `http://127.0.0.1:3001/payments/${id}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        senderId: senderId
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            // 支払い完了
            alert(data.message);

            // 支払い完了画面へ移動
            navigate("/SentComplete", {
                replace: true,
                state: {
                    payment: data.payment
                }
            });

        } catch (error) {

            console.error("支払いエラー:", error);
            alert("支払いに失敗しました");

        } finally {

            setPaying(false);

        }
    };

    // ③ エラーが発生した場合
    if (error) {
        return <p>{error}</p>;
    }

    // ④ データ取得前
    if (!request) {
        return <p>読み込み中...</p>;
    }

    // ⑤ 請求内容を表示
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




   

            

            <p>
                請求日時：
                {request.createdAt
                    ? new Date(request.createdAt).toLocaleString("ja-JP")
                    : "日時未取得"}
            </p>

           

            {/* ⑥ 支払いボタン */}
            <button
                className="request-detail-send-button"
                onClick={handlePayment}
                disabled={request.status !== "pending" || paying}
            >
                {paying
                    ? "支払い処理中..."
                    : request.status === "paid"
                    ? "支払い済み"
                    : "支払う"}
            </button>

        </div>
    </div>
);
}export default RequestDetail;

