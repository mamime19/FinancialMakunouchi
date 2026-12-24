import { useNavigate, useLocation } from "react-router-dom";
import "./RequestComplete.css";

function RequestComplete() {
    const navigate = useNavigate();
    const location = useLocation();
    const requestUrl = location.state?.requestUrl || "";
    const handleCopy = async () => {

        try {
            await navigator.clipboard.writeText(requestUrl);

            alert("請求リンクをコピーしました！");

        } catch (error) {
            alert("コピーに失敗しました。");
        }
    };
  return (
    <div className="request-complete-container">

            <div className="request-complete-card">

                <div className="request-complete-icon">
                    ✓
                </div>

                <h2 className="request-complete-title">
                    請求リンクが
                    <br />
                    <br/>
                    作成されました
                </h2>

                <p className="request-complete-description">
                    以下のリンクを相手に共有してください。
                </p>

                <div className="request-complete-link-area">

                    <input
                        type="text"
                        value={requestUrl}
                        readOnly
                    />

                    <button
                        className="request-complete-copy-button"
                        onClick={handleCopy}
                        type="button"
                        disabled={!requestUrl}
                    >
                        リンクをコピー
                    </button>

                </div>

                <button
                    className="home-button"
                    onClick={() => navigate("/")}
                    type="button"
                >
                    ホーム画面に戻る
                </button>

            </div>

        </div>    
  );
}export default RequestComplete;