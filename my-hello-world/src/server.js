const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());


// ========================================
// ① JSONファイルの保存先
// ========================================

const dbPath = path.join(__dirname, "db.json");

const transactionPath = path.join(
    __dirname,
    "transactions_dummy.json"
);

const requestPath = path.join(
    __dirname,
    "Request.json"
);


// ========================================
// ② 顧客情報を取得するAPI
// ========================================

app.get("/userTable", (req, res) => {

    try {

        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        res.json(db.userTable);

    } catch (error) {

        console.error("顧客情報取得エラー:", error);

        res.status(500).json({
            message: "顧客情報の取得に失敗しました"
        });
    }
});


// ========================================
// ③ 取引履歴を保存する関数
// ========================================

function saveTransaction(senderId, receiverId, amount, message) {

    const data = JSON.parse(
        fs.readFileSync(transactionPath, "utf8")
    );

    // 取引IDを生成
    const newId = data.transactions.length > 0
        ? Math.max(
            ...data.transactions.map(t => t.transaction_id)
        ) + 1
        : 1;

    // 取引データを作成
    const transaction = {
        transaction_id: newId,
        sender_id: Number(senderId),
        receiver_id: Number(receiverId),
        amount: Number(amount),
        message: message || "",
        created_at: new Date().toISOString()
    };

    // 取引履歴に追加
    data.transactions.push(transaction);

    // JSONファイルに保存
    fs.writeFileSync(
        transactionPath,
        JSON.stringify(data, null, 2),
        "utf8"
    );

    console.log("取引履歴を保存しました:", transaction);
}


// ========================================
// ④ 通常の送金処理API
// ========================================

app.post("/transfer", (req, res) => {

    try {

        const {
            senderId,
            recipientId,
            amount,
            message
        } = req.body;

        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        // 送金する人
        const user = db.userTable.find(
            user => String(user.id) === String(senderId)
        );

        // 送金先
        const recipient = db.userTable.find(
            user => String(user.id) === String(recipientId)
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

        // 残高データの確認
        if (
            !Number.isSafeInteger(user.zandaka) ||
            !Number.isSafeInteger(recipient.zandaka) ||
            user.zandaka < 0 ||
            recipient.zandaka < 0
        ) {
            return res.status(400).json({
                message: "残高情報が正しくありません"
            });
        }

        // 残高不足の確認
        if (amount > user.zandaka) {

            return res.status(400).json({
                message: "残高が不足しています"
            });
        }

        // 受取人の残高が安全な整数範囲内か確認
        if (!Number.isSafeInteger(recipient.zandaka + amount)) {
            return res.status(400).json({
                message: "送金後の残高が上限を超えています"
            });
        }

        // 残高を更新
        user.zandaka -= amount;
        recipient.zandaka += amount;

        // db.jsonを保存
        const tempPath = dbPath + ".tmp";

        fs.writeFileSync(
            tempPath,
            JSON.stringify(db, null, 2),
            "utf8"
        );

        fs.renameSync(tempPath, dbPath);

        // 取引履歴を保存
        saveTransaction(
            user.id,
            recipient.id,
            amount,
            message
        );

        res.status(200).json({
            message: "送金が完了しました"
        });

    } catch (error) {

        console.error("送金エラー:", error);

        res.status(500).json({
            message: "送金処理に失敗しました"
        });
    }
});


// ========================================
// ⑤ 請求リンクを作成するAPI
// ========================================

app.post("/requests", (req, res) => {

    try {

        const { amount, comment, userId } = req.body;

        // 請求金額を確認
        if (!Number.isSafeInteger(amount) || amount <= 0) {

            return res.status(400).json({
                message: "請求金額が正しくありません"
            });
        }

        // 顧客情報を読み込む
        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        const user = db.userTable.find(
            user => String(user.id) === String(userId)
        );

        // 請求者の存在確認
        if (!user) {

            return res.status(404).json({
                message: "ユーザーが見つかりません"
            });
        }

        // Request.jsonを読み込む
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
            userId: String(user.id),

            // ★追加：支払者IDの初期値
            payer_id: null,

            status: "pending",
            createdAt: new Date().toISOString()
        };

        // 請求データを追加
        requestDb.requestTable.push(requestData);

        // Request.jsonに保存
        fs.writeFileSync(
            requestPath,
            JSON.stringify(requestDb, null, 2),
            "utf8"
        );

        console.log("請求情報を保存しました:", requestData);
        console.log("保存先:", requestPath);

        // 請求リンクを作成
        const requestUrl =
            `http://localhost:3000/request/${requestId}`;

        // Reactにレスポンスを返す
        res.status(201).json({
            message: "請求リンクを作成しました",
            requestUrl: requestUrl,
            request: requestData
        });

    } catch (error) {

        console.error("請求作成エラー:", error);

        res.status(500).json({
            message: "請求リンクの作成に失敗しました"
        });
    }
});


// ========================================
// ⑥ 自分が作成した請求履歴を取得するAPI
// ========================================

app.get("/requests", (req, res) => {

    try {

        const userId = req.query.userId;

        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        // 自分が発行した請求だけを取得
        const requests = requestDb.requestTable
            .filter(request =>
                String(request.userId) === String(userId)
            )
            .map(request => {

                // 過去のpaidデータにも対応
                const isCompleted =
                    request.status === "completed" ||
                    request.status === "paid";

                // 支払い済みの場合、支払者を検索
                const payer = isCompleted
                    ? db.userTable.find(
                        user =>
                            String(user.id) ===
                            String(
                                request.senderId ??
                                request.payer_id
                            )
                    )
                    : null;

                return {
                    ...request,

                    // Log.jsの表示条件に合わせる
                    status: isCompleted
                        ? "completed"
                        : request.status,

                    payer: payer
                        ? {
                            id: payer.id,
                            name: payer.name,
                            image: payer.image
                        }
                        : null
                };
            });

        res.set("Cache-Control", "no-store");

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


// ========================================
// ⑦ 未払い請求を取得するAPI
// Home.jsのポップアップで使用
// ========================================

app.get("/requests/unpaid/:payerId", (req, res) => {

    try {

        const payerId = Number(req.params.payerId);

        if (!Number.isSafeInteger(payerId) || payerId <= 0) {
            return res.status(400).json({
                message: "ユーザーIDが不正です"
            });
        }

        // Request.jsonを読み込む
        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // 自分宛ての未払い請求だけを抽出
        const unpaidRequests = requestDb.requestTable.filter(
            item =>
                Number(item.payer_id) === payerId &&
                item.status === "pending"
        );

        console.log("未払い確認ユーザーID:", payerId);
        console.log("未払い件数:", unpaidRequests.length);
        console.log("未払い請求:", unpaidRequests);

        res.set("Cache-Control", "no-store");

        res.status(200).json({
            requests: unpaidRequests
        });

    } catch (error) {

        console.error("未払い請求取得エラー:", error);

        res.status(500).json({
            message: "未払い請求の取得に失敗しました"
        });
    }
});


// ========================================
// ⑧ 請求IDから請求情報を取得するAPI
// RequestDetail.jsで使用
// ========================================

app.get("/requests/:id", (req, res) => {

    try {

        const requestId = req.params.id;

        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // 請求IDで検索
        const request = requestDb.requestTable.find(
            item => item.id === requestId
        );

        if (!request) {

            return res.status(404).json({
                message: "請求情報が見つかりません"
            });
        }

        res.set("Cache-Control", "no-store");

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


// ========================================
// ⑨ 支払者IDを登録するAPI
// RequestDetail.jsで使用
// ========================================

app.post("/requests/:id/payer", (req, res) => {

    try {

        const requestId = req.params.id;
        const payerId = Number(req.body.payerId);

        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // 請求情報を取得
        const request = requestDb.requestTable.find(
            item => item.id === requestId
        );

        if (!request) {

            return res.status(404).json({
                message: "請求情報が見つかりません"
            });
        }

        // 支払者IDの確認
        if (!Number.isSafeInteger(payerId) || payerId <= 0) {

            return res.status(400).json({
                message: "支払者IDが不正です"
            });
        }

        // 顧客情報を読み込む
        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        const payer = db.userTable.find(
            user => Number(user.id) === payerId
        );

        // 支払者の存在確認
        if (!payer) {

            return res.status(404).json({
                message: "支払者情報が見つかりません"
            });
        }

        // 自分自身への請求を防止
        if (Number(request.userId) === payerId) {

            return res.status(400).json({
                message: "自分自身への請求はできません"
            });
        }

        // 支払い済みの場合は登録しない
        if (request.status !== "pending") {

            return res.status(400).json({
                message: "この請求は既に終了しています"
            });
        }

        // 別の支払者が登録済みなら上書きしない
        if (
            request.payer_id != null &&
            Number(request.payer_id) !== payerId
        ) {

            return res.status(400).json({
                message: "別の支払者が登録されています"
            });
        }

        // ★支払者IDを登録
        request.payer_id = payerId;

        // ★Request.jsonに保存
        fs.writeFileSync(
            requestPath,
            JSON.stringify(requestDb, null, 2),
            "utf8"
        );

        console.log("登録した請求ID:", requestId);
        console.log("登録した支払者ID:", payerId);
        console.log("保存した請求情報:", request);
        console.log("保存先:", requestPath);
        console.log("Request.jsonへの保存完了");

        res.status(200).json({
            message: "支払者IDを登録しました",
            request: request
        });

    } catch (error) {

        console.error("支払者登録エラー:", error);

        res.status(500).json({
            message: "支払者IDの登録に失敗しました"
        });
    }
});


// ========================================
// ⑩ 請求に対する支払いAPI
// ========================================

app.post("/payments/:id", (req, res) => {

    try {

        // 請求IDを取得
        const requestId = req.params.id;

        // 支払者IDを取得
        const senderIdNumber = Number(req.body.senderId);

        if (
            !Number.isSafeInteger(senderIdNumber) ||
            senderIdNumber <= 0
        ) {

            return res.status(400).json({
                message: "支払者IDが正しくありません"
            });
        }

        // Request.jsonを読み込む
        const requestDb = JSON.parse(
            fs.readFileSync(requestPath, "utf8")
        );

        // 該当する請求情報を取得
        const request = requestDb.requestTable.find(
            item => item.id === requestId
        );

        if (!request) {

            return res.status(404).json({
                message: "請求情報が見つかりません"
            });
        }

        // ★二重払い防止
        if (request.status !== "pending") {

            return res.status(400).json({
                message: "この請求は既に支払い済み、または支払いできない状態です"
            });
        }

        // ★登録済みの支払者との一致確認
        if (
            request.payer_id != null &&
            Number(request.payer_id) !== senderIdNumber
        ) {

            return res.status(400).json({
                message: "登録された支払者と一致しません"
            });
        }

        // 請求金額の確認
        if (
            !Number.isSafeInteger(request.amount) ||
            request.amount <= 0
        ) {

            return res.status(400).json({
                message: "請求金額が正しくありません"
            });
        }

        // 請求者IDの取得
        const recipientIdNumber = Number(request.userId);

        if (
            !Number.isSafeInteger(recipientIdNumber) ||
            recipientIdNumber <= 0
        ) {

            return res.status(400).json({
                message: "請求者IDが正しくありません"
            });
        }

        // 自分自身への支払いを防止
        if (senderIdNumber === recipientIdNumber) {

            return res.status(400).json({
                message: "自分自身への支払いはできません"
            });
        }

        // db.jsonを読み込む
        const db = JSON.parse(
            fs.readFileSync(dbPath, "utf8")
        );

        // 支払者を検索
        const sender = db.userTable.find(
            user => Number(user.id) === senderIdNumber
        );

        // 請求者を検索
        const recipient = db.userTable.find(
            user => Number(user.id) === recipientIdNumber
        );

        if (!sender || !recipient) {

            return res.status(404).json({
                message: "ユーザー情報が見つかりません"
            });
        }

        // 残高データの確認
        if (
            !Number.isSafeInteger(sender.zandaka) ||
            !Number.isSafeInteger(recipient.zandaka) ||
            sender.zandaka < 0 ||
            recipient.zandaka < 0
        ) {

            return res.status(400).json({
                message: "残高情報が正しくありません"
            });
        }

        // 残高不足の確認
        if (request.amount > sender.zandaka) {

            return res.status(400).json({
                message: "残高が不足しています"
            });
        }

        if (
            !Number.isSafeInteger(
                recipient.zandaka + request.amount
            )
        ) {
            return res.status(400).json({
                message: "支払い後の受取残高が上限を超えています"
            });
        }

        // ============================
        // 預金残高を更新
        // ============================

        sender.zandaka -= request.amount;
        recipient.zandaka += request.amount;

        // db.jsonへ保存
        const tempPath = dbPath + ".tmp";

        fs.writeFileSync(
            tempPath,
            JSON.stringify(db, null, 2),
            "utf8"
        );

        fs.renameSync(tempPath, dbPath);

        // ============================
        // 取引履歴を保存
        // ============================

        saveTransaction(
            sender.id,
            recipient.id,
            request.amount,
            request.comment
        );

        // ============================
        // 請求情報を支払い済みに変更
        // ============================

        request.status = "completed";
        request.senderId = sender.id;
        request.payer_id = Number(sender.id);
        request.paidAt = new Date().toISOString();

        // Request.jsonへ保存
        fs.writeFileSync(
            requestPath,
            JSON.stringify(requestDb, null, 2),
            "utf8"
        );

        console.log("支払いが完了しました");
        console.log("請求情報:", request);

        // Reactに支払い結果を返す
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


// ========================================
// ⑪ APIサーバー起動
// ========================================

app.listen(3001, "127.0.0.1", () => {

    console.log(
        "APIサーバー起動：http://127.0.0.1:3001"
    );

    console.log("顧客情報の保存先:", dbPath);
    console.log("請求情報の保存先:", requestPath);
    console.log("取引履歴の保存先:", transactionPath);

});