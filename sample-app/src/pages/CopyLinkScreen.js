import { useLocation } from "react-router-dom";
import { Button } from "@mui/material";
import CustomButton from "../atoms/CustomButton";
import reset from "./../css/reset.css";
import base from "./../css/base.css";
import module from "./../css/module.css";

const CopyLinkScreen = () => {
    // 請求・支払いの履歴を管理するテーブルで、各データが請求or支払いなのかを管理するフラグ
    const type = "seikyu";

    // 現在の時刻を取得する
    let time = new Date();
    let year = time.getFullYear();
    let month = time.getMonth() + 1;
    let data = time.getDate();
    let day = time.getDay();
    day = ["日", "月", "火", "水", "木", "金", "土"][day];
    let hours = time.getHours();
    let minutes = time.getMinutes();
    let seconds = time.getSeconds();
    let millisecond = time.getMilliseconds();
    const time_now = `${year}-${month}-${data}-${hours}-${minutes}-${seconds}-${millisecond}`;

    // 請求金額・メッセージを取得する
    const { state } = useLocation();
    const { kingaku } = state.kingaku || {};
    const { message } = state.message || {};
    const { kozaBango } = state.kozaBango || {};

    // リンクを作成する
    const link = `http://localhost:3001/payment/?time=${time_now}&kozaBango=${kozaBango}&kingaku=${kingaku}&message=${message}`;
    const isoStr = time.toISOString();

    // 請求情報を登録する
    fetch(`http://localhost:3011/historyTable/?id=${isoStr}&kozaBango=${kozaBango}&kingaku=${kingaku}&message=${message}&type=${type}&selfKozaBango=${kozaBango}&time=${isoStr}`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
            kozaBango: kozaBango,
            id: isoStr,
            selfKozaBango: kozaBango,
            time: isoStr,
            type: type,
            kingaku: kingaku,
            message: message 
        })
    })
    .catch(error => {
        // エラーハンドリング
        console.log("Error Failed to register data", error);
        throw error;
    });

    // 生成したリンクをクリップボードにコピーする
    const copyToClipboard = async () => {
        await global.navigator.clipboard.writeText(link);
    };

    return (
        <div className="full-page">
            <p className="link-title">請求リンクが作成されました</p>

            <div className="link-position">
                <a className="link-font" href={link}>{link}</a>
            </div>

            <div className="link-button-position">
                <Button
                    type="submit"
                    color="success"
                    variant="contained"
                    sx={{
                        bgcolor: 'success',
                        color: 'white',
                        boxShadow: 0,
                        borderColor: 'black',
                        height: '8vh',
                        borderRadius: 3,
                        mt: 3,
                        mb: 2,
                        width: '79%',
                        fontSize: '1rem', // 固定の文字サイズを指定
                    }}
                    onClick={() => copyToClipboard()}
                >
                    <p className="copy-button-text">リンクをコピー</p>
                </Button>

                <CustomButton
                    destination={'/'}
                    button_title={'トップ画面に戻る'}
                />
            </div>
        </div>
    );
};

export default CopyLinkScreen;

