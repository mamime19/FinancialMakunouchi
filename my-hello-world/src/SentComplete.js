import { useNavigate } from "react-router-dom";
import './SentComplete.css';

function SentComplete() {
    const navigate = useNavigate();

  return (
     
    <div>
      <h2>送金が完了しました</h2>

      <button onClick={() => navigate("/")} type="button" className="home-button">
        ホーム画面に戻る
      </button>
    </div>

    
  );
}

export default SentComplete;