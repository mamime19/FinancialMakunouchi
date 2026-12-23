import { useNavigate, useLocation } from "react-router-dom";


function SentComplete() {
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
     
    <div>
    <h2>請求リンクが作成されました</h2>
    <p>以下のリンクを相手に共有してください。</p>
    <div className="link-area">
                    <input
                        type="text"
                        value={requestUrl}
                        readOnly
                    />

                    {/* ⭐ コピー機能 */}
                    <button
                        onClick={handleCopy}
                        type="button"
                    >
                        コピー
                    </button>
                </div>

    <button onClick={() => navigate("/")} type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
        ホーム画面に戻る
    </button>
    </div>

    
  );
}

export default SentComplete;