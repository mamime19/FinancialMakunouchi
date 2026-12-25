import React, { useState, useEffect } from "react";
import human1 from "./images/human1.png";
import human2 from "./images/human2.png";
import human3 from "./images/human3.png";
import human4 from "./images/human4.png";
import human5 from "./images/human5.png";
import human6 from "./images/human6.png";
import { useNavigate } from "react-router-dom";
import './Log.css';

const userImages = { human1, human2, human3, human4, human5, human6 };

function Log() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const userId = "1";
    const navigate = useNavigate();

    useEffect(() => {
        async function getRequests() {
            try {
                const response = await fetch(
                    `http://127.0.0.1:3001/requests?userId=${userId}`
                );

                const data = await response.json();

                if (!response.ok) throw new Error(data.message);

                setRequests(data.requests);

            } catch (error) {
                console.error(error);
                setError("請求情報を取得できませんでした");

            } finally {
                setLoading(false);
            }
        }

        getRequests();
    }, []);

    return (
        <div className="log-container">
            <div className="log-card">

                <h2 className="log-title">
                    請求状態確認
                </h2>

                <div className="log-list">

                    {loading ? (
                        <p>読み込み中...</p>

                    ) : error ? (
                        <p>{error}</p>

                    ) : requests.length === 0 ? (
                        <p>過去の請求情報はありません。</p>

                    ) : (
                        requests.map((request) => (
                            <div
                                key={request.id}
                                className="log-request-card"
                            >

                                <h3>
                                    請求金額：
                                    {Number(request.amount).toLocaleString()}円
                                </h3>

                                <p>
                                    メッセージ：{request.comment || "なし"}
                                </p>

                                <p>
                                    請求日時：
                                    {new Date(request.createdAt).toLocaleString("ja-JP")}
                                </p>

                                {request.status === "completed" ? (
                                    <div>
                                        <p className="log-paid">
                                            支払い済み
                                        </p>

                                        {request.payer ? (
                                            <div className="log-paid-user">
                                                <img
                                                    src={userImages[request.payer.image]}
                                                    alt={request.payer.name}
                                                />

                                                <p>
                                                    支払った人：{request.payer.name}
                                                </p>
                                            </div>
                                        ) : (
                                            <p>
                                                支払った人の情報がありません。
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="log-pending">
                                        支払い待ち
                                    </p>
                                )}

                            </div>
                        ))
                    )}

                </div>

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

export default Log;