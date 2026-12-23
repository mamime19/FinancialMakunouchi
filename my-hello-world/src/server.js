const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

const dbPath = path.join(__dirname, "db.json");
// 取引履歴を保存するJSONファイルのパス
const transactionPath = path.join(
    __dirname,
    "transactions_dummy.json"
);
// 顧客情報を取得するAPI
app.get("/userTable", (req, res) => {
    const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    res.json(db.userTable);
});
// 取引履歴をJSONファイルに保存する関数
function saveTransaction(senderId, receiverId, amount, message) {

    // 既存の取引履歴をJSONファイルから読み込む
    const data = JSON.parse(
        fs.readFileSync(transactionPath, "utf8")
    );

    // 既存の取引IDの最大値に1を加えて新しいIDを生成
    const newId = data.transactions.length > 0
        ? Math.max(...data.transactions.map(t => t.transaction_id)) + 1
        : 1;

    // 新しい取引データを作成
    const transaction = {
        transaction_id: newId,       // 取引ID
        sender_id: Number(senderId), // 送信元ユーザーID
        receiver_id: Number(receiverId), // 送信先ユーザーID
        amount: Number(amount),      // 送金金額
        message: message || "",      // 送金メッセージ
        created_at: new Date().toISOString(), // 取引日時
    };

    // 新しい取引データを配列に追加
    data.transactions.push(transaction);

    // 取引履歴をJSON形式に変換してファイルに保存
    fs.writeFileSync(
        transactionPath,
        JSON.stringify(data, null, 2),
        "utf8"
    );
}
// 送金処理を行うAPI
app.post("/transfer", (req, res) => {

	const { senderId, recipientId, amount, message } = req.body;

    // try {
        const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

		const user = db.userTable.find(
			user => user.id === senderId
		);

        const recipient = db.userTable.find(
            user => user.id === recipientId
        );

        // 口座情報の確認
        if (!user || !recipient || user.id === recipient.id) {
            return res.status(400).json({
                message: "口座情報が正しくありません"
            });
        }

        // 送金金額の確認
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return res.status(400).json({
                message: "送金金額が正しくありません"
            });
        }

        // 残高の確認
        if (amount > user.zandaka) {
            return res.status(400).json({
                message: "残高が不足しています"
            });
        }

        // 自分の残高から減算
        user.zandaka -= amount;

        // 送金先の残高に加算
        recipient.zandaka += amount;

        // db.jsonをまとめて更新
        const tempPath = dbPath + ".tmp";

        fs.writeFileSync(
            tempPath,
            JSON.stringify(db, null, 2),
            "utf8"
        );

        fs.renameSync(tempPath, dbPath);
		saveTransaction(
			user.id,
			recipient.id,
			amount,
			message
		);
        res.json({
            message: "送金が完了しました"
        });

    // } catch (error) {
    //     res.status(500).json({
    //         message: "送金処理に失敗しました"
    //     });
    // }
});

app.listen(3001, "127.0.0.1", () => {
    console.log("APIサーバー起動：http://127.0.0.1:3001");
});