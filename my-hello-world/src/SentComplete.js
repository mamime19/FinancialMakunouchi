import { useNavigate } from "react-router-dom";


function SentComplete() {
    const navigate = useNavigate();

  return (
     
    <div>
      <h2>送金が完了しました</h2>

      <button onClick={() => navigate("/Home")} type="button" className="bg-blue-600 text-white px-6 py-3 rounded-lg">
        ホーム画面に戻る
      </button>
    </div>

    
  );
}

export default SentComplete;