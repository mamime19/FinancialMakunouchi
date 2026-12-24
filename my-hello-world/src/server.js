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

// ⭐ 請求情報の保存先
const requestPath = path.join(__dirname, "Request.json");

const crypto = require("crypto");

// ⭐ 請求リンクを作成するAPI
app.post("/requests", (req, res) => {
    console.log("★ 請求APIが呼び出されました");
    console.log("★ 受け取ったデータ:", req.body);

    try {
        const { amount, comment, userId } = req.body;
        console.log("請求APIが呼び出されました");
        console.log("受け取ったデータ:", req.body);

        // 金額の確認
        if (!Number.isSafeInteger(amount) || amount <= 0) {
            return res.status(400).json({
                message: "請求金額が正しくありません"
            });
        }

        // ⭐ ユーザー情報はdb.jsonから取得
        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        const user = db.userTable.find(
            user => user.id === userId
        );

        if (!user) {
            return res.status(404).json({
                message: "ユーザーが見つかりません"
            });
        }

        // ⭐ 請求情報はRequest.jsonから取得
        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // 請求IDを生成
        const requestId = crypto.randomUUID();

        // 請求情報を作成
        const requestData = {
            id: requestId,
            amount: amount,
            comment: comment || "",
            userId: userId,
            status: "pending",
            createdAt: new Date().toISOString()
        };

        // // ⭐ Request.jsonに保存
        requestDb.requestTable.push(requestData);

        // ⭐ 保存するデータを確認
        console.log("保存するデータ:", requestData);

        // ⭐ 保存先を確認
        console.log("保存先:", requestPath);

        // ⭐ Request.jsonに書き込む
        fs.writeFileSync(
            requestPath,
            JSON.stringify(requestDb, null, 2),
            "utf8"
            );

// ⭐ 保存完了を確認
console.log("Request.jsonへの保存完了");

        // リンクを生成
        const requestUrl =
            `http://localhost:3000/request/${requestId}`;

        res.status(201).json({
            message: "請求リンクを作成しました",
            requestUrl: requestUrl,
            request: requestData
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "請求リンクの作成に失敗しました"
        });
    }
});

    // ★請求リンクから請求情報を取得するAPI
    app.get("/requests/:id", (req, res) => {
    console.log("★ 請求情報取得APIが呼び出されました");

    try {
        // URLから請求IDを取得
        const requestId = req.params.id;

        console.log("請求ID:", requestId);

        // Request.jsonを読み込む
        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // 請求IDで検索
        const request = requestDb.requestTable.find(
            item => item.id === requestId
        );

        // 請求情報が存在しない場合
        if (!request) {
            return res.status(404).json({
                message: "請求情報が見つかりません"
            });
        }

        // 請求情報を返す
        res.status(200).json({
            message: "請求情報を取得しました",
            request: request
        });

    } catch (error) {
        console.error("請求情報取得エラー:", error);

        res.status(500).json({
            message: "請求情報の取得に失敗しました"
        });
    }
});
    // ⭐ 請求に対する支払いAPI
app.post("/payments/:id", (req, res) => {
    console.log("★ 請求支払いAPIが呼び出されました");
    

    try {
        // ① 請求IDを取得
        const requestId = req.params.id;

        // ② 支払う人のIDを取得
        const { senderId } = req.body;

        // ③ 支払う人のIDを確認
        if (
            senderId === undefined ||
            senderId === null ||
            !Number.isSafeInteger(Number(senderId)) ||
            Number(senderId) <= 0
        ) {
            return res.status(400).json({
                message: "支払う人のIDが正しくありません"
            });
        }

        const senderIdNumber = Number(senderId);

        // ④ 請求情報を取得
        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        const request = requestDb.requestTable.find(
            item => item.id === requestId
        );

        // 請求情報が存在しない場合
        if (!request) {
            return res.status(404).json({
                message: "請求情報が見つかりません"
            });
        }

        // ⑤ 請求金額を確認
        if (
            !Number.isSafeInteger(request.amount) ||
            request.amount <= 0
        ) {
            return res.status(400).json({
                message: "請求金額が正しくありません"
            });
        }

        // ⑥ 請求者のIDを確認
        const recipientIdNumber = Number(request.userId);

        if (
            !Number.isSafeInteger(recipientIdNumber) ||
            recipientIdNumber <= 0
        ) {
            return res.status(400).json({
                message: "請求者のIDが正しくありません"
            });
        }

        // ⑦ 二重支払いを防止
        if (request.status === "paid") {
            return res.status(400).json({
                message: "この請求は既に支払い済みです"
            });
        }


        console.log("支払う人のID:", senderId);
        console.log("請求者のID:", request.userId);
        console.log("ID比較:", Number(senderId) === Number(request.userId));
        
        // ⑧ 自分自身への支払いを防止
        if (senderIdNumber === recipientIdNumber) {
            return res.status(400).json({
                message: "自分自身への支払いはできません"
            });
        }

        // ⑨ ユーザー情報を取得
        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        const sender = db.userTable.find(
            user => Number(user.id) === senderIdNumber
        );

        const recipient = db.userTable.find(
            user => Number(user.id) === recipientIdNumber
        );

        // ユーザー情報が存在しない場合
        if (!sender || !recipient) {
            return res.status(404).json({
                message: "ユーザー情報が見つかりません"
            });
        }

        // ⑩ 支払う人の残高を確認
        if (
            !Number.isSafeInteger(sender.zandaka) ||
            sender.zandaka < 0
        ) {
            return res.status(400).json({
                message: "支払う人の残高が正しくありません"
            });
        }

        if (request.amount > sender.zandaka) {
            return res.status(400).json({
                message: "残高が不足しています"
            });
        }

        // ⑪ 残高を更新
        sender.zandaka -= request.amount;
        recipient.zandaka += request.amount;

        // ⑫ db.jsonを保存
        const tempPath = dbPath + ".tmp";

        fs.writeFileSync(
            tempPath,
            JSON.stringify(db, null, 2),
            "utf8"
        );

        fs.renameSync(tempPath, dbPath);

        // ⑬ 取引履歴を保存
        saveTransaction(
            sender.id,
            recipient.id,
            request.amount,
            request.comment
        );

        // ⑭ 請求ステータスを更新
        request.status = "completed";
        request.senderId = sender.id; // 支払った人のIDを保存
        request.paidAt = new Date().toISOString();

        fs.writeFileSync(
            requestPath,
            JSON.stringify(requestDb, null, 2),
            "utf8"
        );

        // ⑮ 支払い完了を返す
        console.log("★ 支払いが完了しました");

        res.status(200).json({
            message: "支払いが完了しました",

            payment: {
                requestId: request.id,
                amount: request.amount,
                senderId: sender.id,
                receiverId: recipient.id,
                status: request.status,
                paidAt: request.paidAt
            }
        });

    } catch (error) {
        console.error("支払いエラー:", error);

        res.status(500).json({
            message: "支払い処理に失敗しました"
        });
    }
});

// 過去に発行した請求一覧を取得するAPI
app.get("/requests", (req, res) => {
    try {
        // 請求を発行したユーザーID
        const userId = req.query.userId;

        // Request.jsonを読み込む
        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // db.jsonを読み込む
        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        // 自分が発行した請求情報だけを取得
        const requests = requestDb.requestTable
            .filter(request =>
                String(request.userId) === String(userId)
            )
            .map(request => {

                // 支払い済みの場合、支払った人を取得
                const payer = request.status === "completed"
                    ? db.userTable.find(user =>
                        String(user.id) === String(request.senderId)
                    )
                    : null;

                return {
                    ...request,
                    payer: payer
                        ? {
                            id: payer.id,
                            name: payer.name,
                            image: payer.image
                        }
                        : null
                };
            });

        res.status(200).json({
            requests: requests
        });

    } catch (error) {
        console.error("請求一覧取得エラー:", error);

        res.status(500).json({
            message: "請求情報の取得に失敗しました"
        });
    }
});

app.get("/requests/unpaid/:payerId", (req, res) => {
 try {
        const payerId = Number(req.params.payerId);

        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        const unpaidRequests = requestDb.requestTable.filter(
            item =>
                Number(item.payer_id) === payerId &&
                item.status === "pending"
        );

        res.status(200).json({
            requests: unpaidRequests
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "未払い請求の取得に失敗しました"
        });
    }
})

app.post("/requests/:id/payer", (req, res) => {
 try {
        const requestId = req.params.id;
        const payerId = Number(req.body.payerId);

        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        const request = requestDb.requestTable.find(
            item => item.id === requestId
        );

        if (!request) {
            return res.status(404).json({
                message: "請求情報が見つかりません"
            });
        }

        if (!Number.isSafeInteger(payerId)) {
            return res.status(400).json({
                message: "支払者IDが不正です"
            });
        }

        request.payer_id = payerId;

        fs.writeFileSync(
            requestPath,
            JSON.stringify(requestDb, null, 2),
            "utf8"
        );

        res.status(200).json({
            message: "支払者IDを登録しました"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "支払者IDの登録に失敗しました"
        });
    }
});
      
app.listen(3001, "127.0.0.1", () => {
    console.log("APIサーバー起動：http://127.0.0.1:3001");
});