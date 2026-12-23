import { useNavigate } from "react-router-dom";
import './Log.css';

function SentComplete() {
    const navigate = useNavigate();

  return (
     
    <div>
      <h2>取引履歴</h2>

      <button onClick={() => navigate("/")} type="button" className="home-button">
        ホーム画面に戻る
      </button>
    </div>

    
  );
}

export default SentComplete;